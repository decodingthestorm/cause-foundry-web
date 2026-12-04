import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { MEDIA_MANIFEST } from '../src/config/mediaManifest';
import { ROUTES, normalizeRoute } from '../src/router';
import { ROOT, VIEWS, readRepoFile } from './helpers';

/** Minimal JSONC reader: strips line and block comments plus trailing commas. */
function parseJsonc(text: string): Record<string, unknown> {
  let out = '';
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    const next = text[i + 1];
    if (inString) {
      out += ch;
      if (ch === '\\') out += text[++i] ?? '';
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
    } else if (ch === '/' && next === '*') {
      i = text.indexOf('*/', i + 2) + 1;
    } else {
      out += ch;
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1')) as Record<string, unknown>;
}

describe('wrangler.jsonc (Workers Static Assets)', () => {
  const cfg = parseJsonc(readRepoFile('wrangler.jsonc'));
  const assets = cfg.assets as Record<string, unknown>;

  it('names the worker and pins a valid compatibility_date', () => {
    expect(cfg.name).toBe('cause-foundry-web');
    expect(String(cfg.compatibility_date)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(String(cfg.compatibility_date)))).toBe(false);
  });

  it('serves the Vite dist/ output with SPA fallback', () => {
    expect(String(assets.directory).replace(/^\.\//, '').replace(/\/$/, '')).toBe('dist');
    expect(assets.not_found_handling).toBe('single-page-application');
  });

  it('is an assets-only deploy (no Worker script that could intercept requests)', () => {
    expect(cfg.main).toBeUndefined();
  });
});

describe('public/_redirects', () => {
  const rules = readRepoFile('public/_redirects')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  /**
   * Mirrors Wrangler 4.171.0's _redirects validator (wrangler-dist/cli.js):
   *   hasWildcardToIndex = from.endsWith("/*") && /\/index(.html)?$/.test(to)
   *   hasRootToIndex     = from.endsWith("/")  && /\/index(.html)?$/.test(to)
   * flagged when the target is relative and (wildcard || (root && html_handling !== "none")).
   */
  function wranglerFlagsInfiniteLoop(from: string, to: string, htmlHandling = 'auto-trailing-slash'): boolean {
    const relative = !/^https?:\/\//.test(to);
    const wildcardToIndex = from.endsWith('/*') && /\/index(.html)?$/.test(to);
    const rootToIndex = from.endsWith('/') && /\/index(.html)?$/.test(to);
    return relative && (wildcardToIndex || (rootToIndex && htmlHandling !== 'none'));
  }

  it('mirrors the Wrangler loop check correctly', () => {
    expect(wranglerFlagsInfiniteLoop('/*', '/index.html')).toBe(true);
    expect(wranglerFlagsInfiniteLoop('/', '/index.html')).toBe(true);
    expect(wranglerFlagsInfiniteLoop('/shelter/*', '/index.html')).toBe(true);
    expect(wranglerFlagsInfiniteLoop('/shelter', '/index.html')).toBe(false);
  });

  it('contains an SPA rewrite (status 200 → /index.html) for every client-side route', () => {
    const rewrites = new Map(
      rules
        .map((r) => r.split(/\s+/))
        .filter(([, to, status]) => to === '/index.html' && status === '200')
        .map(([from]) => [from!, true]),
    );
    for (const { path } of ROUTES.filter((r) => r.path !== '/')) {
      expect(rewrites.has(path), `missing SPA rewrite for ${path}`).toBe(true);
    }
  });

  it('has no rule Wrangler would reject as an infinite loop (code 10021)', () => {
    const cfg = parseJsonc(readRepoFile('wrangler.jsonc'));
    const htmlHandling = String((cfg.assets as Record<string, unknown>).html_handling ?? 'auto-trailing-slash');
    for (const rule of rules) {
      const [from, to] = rule.split(/\s+/);
      expect(rule).not.toMatch(/^\/\*\s/);
      expect(wranglerFlagsInfiniteLoop(from!, to!, htmlHandling), `loop-prone rule: ${rule}`).toBe(false);
      expect(from).not.toBe(to);
    }
  });

  it('has no duplicate source paths (Wrangler ignores duplicates)', () => {
    const froms = rules.map((r) => r.split(/\s+/)[0]);
    expect(new Set(froms).size).toBe(froms.length);
  });

  it('only uses well-formed rules with valid status codes', () => {
    for (const rule of rules) {
      const parts = rule.split(/\s+/);
      expect(parts.length === 2 || parts.length === 3, rule).toBe(true);
      expect(parts[0]).toMatch(/^\//);
      if (parts[2]) expect(['200', '301', '302', '303', '307', '308']).toContain(parts[2]);
    }
  });

  it('stays under the Workers static-redirect limit', () => {
    expect(rules.length).toBeLessThanOrEqual(2000);
  });
});

describe('Vite build contract', () => {
  it('package.json wires the three verification gate scripts', () => {
    const pkg = JSON.parse(readRepoFile('package.json')) as { scripts: Record<string, string>; type: string };
    expect(pkg.type).toBe('module');
    expect(pkg.scripts.build).toBe('vite build');
    expect(pkg.scripts.test).toMatch(/^vitest run\b/);
  });

  it('vite.config.ts outputs to dist/', () => {
    expect(readRepoFile('vite.config.ts')).toMatch(/outDir:\s*'dist'/);
  });

  it('index.html mounts #app and the module entry', () => {
    const html = readRepoFile('index.html');
    expect(html).toContain('<div id="app"></div>');
    expect(html).toContain('<script type="module" src="/src/main.ts"></script>');
    expect(existsSync(join(ROOT, 'src/main.ts'))).toBe(true);
  });
});

describe('SPA deep links resolve to registered views', () => {
  const main = readRepoFile('src/main.ts');

  it.each(ROUTES.map((r) => r.path))('route %s is registered in main.ts and in the test harness', (path) => {
    expect(main).toContain(`registerView('${path}'`);
    expect(VIEWS[path]).toBeTypeOf('function');
  });

  it.each([
    ['/shelter', '/shelter'],
    ['/shelter/', '/shelter'],
    ['/SHELTER', '/shelter'],
    ['#missions', '/missions'],
    ['#/charter', '/charter'],
    ['join', '/join'],
    ['#home', '/'],
    ['', '/'],
    ['/does-not-exist', '/'],
    ['/../../etc/passwd', '/'],
  ])('normalizeRoute(%j) → %s', (input, expected) => {
    expect(normalizeRoute(input)).toBe(expected);
  });
});

describe('Media manifest never links to missing files', () => {
  const exists = (src: string) => existsSync(join(ROOT, 'public', src));

  it('audio overview is either not ready or present in public/', () => {
    const a = MEDIA_MANIFEST.audioOverview;
    expect(a.src.startsWith('/media/')).toBe(true);
    if (a.ready) expect(exists(a.src), a.src).toBe(true);
  });

  it.each(MEDIA_MANIFEST.videoExplainers.map((v) => [v.id, v] as const))('video %s is safe to serve', (_id, v) => {
    expect(v.src.startsWith('/media/')).toBe(true);
    if (v.ready && !v.youtubeEmbedId) expect(exists(v.src), v.src).toBe(true);
    if (v.youtubeEmbedId) expect(v.youtubeEmbedId).toMatch(/^[A-Za-z0-9_-]{11}$/);
  });

  it.each(MEDIA_MANIFEST.briefingReports.map((r) => [r.id, r] as const))('brief %s is safe to serve', (_id, r) => {
    expect(r.pdfSrc.startsWith('/media/')).toBe(true);
    if (r.ready) expect(exists(r.pdfSrc), r.pdfSrc).toBe(true);
  });
});
