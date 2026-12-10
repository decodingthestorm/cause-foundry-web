import { describe, expect, it } from 'vitest';

import { isValidYouTubeId } from '../src/config/mediaManifest';
import { SITE_CONFIG } from '../src/config/siteConfig';
import { escapeHtml } from '../src/utils/escape';
import { ROUTE_PATHS, listFiles, mountView, readRepoFile } from './helpers';

const SOURCE_FILES = listFiles('src', ['.ts']);

describe('escapeHtml', () => {
  it('neutralises every HTML-significant character', () => {
    expect(escapeHtml(`<img src=x onerror="alert('x')">&`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;',
    );
  });

  it('round-trips through the DOM as inert text', () => {
    const payload = '<script>window.__pwned = 1</script><b onclick="x()">b</b>';
    const div = document.createElement('div');
    div.innerHTML = escapeHtml(payload);
    expect(div.children.length).toBe(0);
    expect(div.textContent).toBe(payload);
  });
});

describe('Source-level bans', () => {
  it.each(SOURCE_FILES)('%s uses no eval / new Function / document.write / string timers', (file) => {
    const src = readRepoFile(file);
    expect(src).not.toMatch(/\beval\s*\(/);
    expect(src).not.toMatch(/new\s+Function\s*\(/);
    expect(src).not.toMatch(/document\.write(?:ln)?\s*\(/);
    expect(src).not.toMatch(/set(?:Timeout|Interval)\s*\(\s*['"`]/);
  });

  it.each(SOURCE_FILES)('%s contains no javascript: URLs or dead href="#"', (file) => {
    const src = readRepoFile(file);
    expect(src).not.toMatch(/javascript:/i);
    expect(src).not.toMatch(/href=["']#["']/);
    expect(src).not.toMatch(/href=["']["']/);
  });

  // The single permitted exception: the theme toggle's one 'cf-theme' key ('light' | 'dark') in src/utils/theme.ts.
  const THEME_FILE = 'src/utils/theme.ts';

  it.each(SOURCE_FILES.filter((f) => f !== THEME_FILE))('%s persists nothing to localStorage/sessionStorage/cookies', (file) => {
    const src = readRepoFile(file);
    expect(src).not.toMatch(/\b(localStorage|sessionStorage|document\.cookie)\b/);
  });

  it('the theme toggle stores only the cf-theme key, only "light" | "dark", and never uses sessionStorage or cookies', () => {
    const src = readRepoFile(THEME_FILE);
    expect(src).not.toMatch(/\b(sessionStorage|document\.cookie)\b/);
    const calls = Array.from(src.matchAll(/localStorage\.(\w+)\(([^,)]*)/g), (m) => [m[1], m[2]!.trim()]);
    expect(calls.length).toBeGreaterThan(0);
    for (const [method, key] of calls) {
      expect(['getItem', 'setItem'], `localStorage.${method}`).toContain(method);
      expect(key).toBe('THEME_STORAGE_KEY');
    }
    expect(src).toMatch(/export const THEME_STORAGE_KEY = 'cf-theme';/);
    expect(src).toMatch(/value === 'light' \|\| value === 'dark'/);
  });

  it('the theme toggle writes exactly one key with a light/dark value at runtime', async () => {
    const { applyTheme, THEME_STORAGE_KEY } = await import('../src/utils/theme');
    window.localStorage.clear();
    window.sessionStorage.clear();
    applyTheme('dark', true);
    expect(Object.keys(window.localStorage)).toEqual([THEME_STORAGE_KEY]);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    applyTheme('light', true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(window.sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('site config URLs are all https and contain no placeholders', () => {
    const urls = [
      SITE_CONFIG.xUrl,
      SITE_CONFIG.githubRepoUrl,
      SITE_CONFIG.codebergRepoUrl,
      SITE_CONFIG.githubLedgerBaseUrl,
      SITE_CONFIG.codebergMirrorBaseUrl,
      ...Object.values(SITE_CONFIG.telegramHubs).map((h) => h.url).filter(Boolean),
    ];
    for (const u of urls) {
      expect(u).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//i);
      expect(u).not.toMatch(/example|placeholder|todo|xxx/i);
    }
  });

  it('YouTube embed ids are strictly validated before use', () => {
    expect(isValidYouTubeId('dQw4w9WgXcQ')).toBe(true);
    expect(isValidYouTubeId('')).toBe(false);
    expect(isValidYouTubeId('../../evil')).toBe(false);
    expect(isValidYouTubeId('abc"onload=')).toBe(false);
    expect(isValidYouTubeId('dQw4w9WgXcQ?autoplay=1')).toBe(false);
  });
});

describe.each(ROUTE_PATHS)('Rendered links on %s', (route) => {
  it('have no dead, empty or script hrefs, and in-page anchors resolve', () => {
    const { cleanup } = mountView(route);
    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a'));
    expect(anchors.length).toBeGreaterThan(0);
    for (const a of anchors) {
      const href = a.getAttribute('href');
      expect(href, `anchor "${a.textContent?.trim()}" has no href`).toBeTruthy();
      expect(href).not.toBe('#');
      expect(href!.toLowerCase()).not.toMatch(/^\s*(javascript|data|vbscript):/);
      expect(href).toMatch(
        /^(\/|#[A-Za-z][\w-]*$|https:\/\/|mailto:|tel:\+?\d+$|sms:\+?\d+(?:\?&?body=[A-Za-z0-9_%+-]+)?$)/,
      );
      expect(href).not.toMatch(/^tel:\+?741741$/i);
      if (href!.startsWith('#')) {
        expect(document.getElementById(href!.slice(1)), `missing target for ${href}`).not.toBeNull();
      }
    }
    cleanup();
  });

  it('open external tabs only with rel="noopener noreferrer"', () => {
    const { cleanup } = mountView(route);
    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      const rel = (a.getAttribute('rel') ?? '').split(/\s+/);
      expect(rel).toContain('noopener');
      expect(rel).toContain('noreferrer');
      expect(a.getAttribute('href')).toMatch(/^https:\/\//);
    }
    cleanup();
  });

  it('render no inline event-handler attributes or <script> tags', () => {
    const { cleanup } = mountView(route);
    expect(document.querySelectorAll('#app script').length).toBe(0);
    for (const el of document.querySelectorAll('#app *')) {
      for (const attr of Array.from(el.attributes)) {
        expect(attr.name.startsWith('on'), `${el.tagName} has ${attr.name}`).toBe(false);
      }
    }
    cleanup();
  });

  it('render iframes only from youtube-nocookie with a title and strict referrer policy', () => {
    const { cleanup } = mountView(route);
    for (const frame of document.querySelectorAll('iframe')) {
      expect(frame.getAttribute('src')).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}\?/);
      expect(frame.getAttribute('title')).toBeTruthy();
      expect(frame.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
    }
    cleanup();
  });
});

describe('index.html shell', () => {
  const html = readRepoFile('index.html');

  it('loads only the module entry and first-party/Google Fonts origins over https', () => {
    const srcs = Array.from(html.matchAll(/\b(?:src|href)="([^"]+)"/g), (m) => m[1]!);
    for (const s of srcs) {
      expect(s).toMatch(/^(\/src\/main\.ts|https:\/\/fonts\.(googleapis|gstatic)\.com\b)/);
    }
    expect(html).not.toMatch(/<script(?![^>]*type="module")/);
  });
});
