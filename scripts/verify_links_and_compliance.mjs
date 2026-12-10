#!/usr/bin/env node
/**
 * Link-Integrity & Compliance Gate (scripts/verify_links_and_compliance.mjs)
 *
 * Deterministic, offline by default. Exits non-zero if ANY of these occur:
 *  1. An internal link (<a href>, [data-route], nav, footer, CTA) points to a
 *     route the app does not serve, an #anchor that is not mounted on the
 *     target page, or is empty / "#" / javascript:.
 *  2. A required route (/, /manifesto, /charter, /causes, /causes/ecvi-2027,
 *     /treasury, /impact, /team, /join) is missing from the router or from
 *     _redirects, or renders without a <title> and exactly one <h1>.
 *  3. A raw Telegram invite bypasses /join (any t.me link outside /join), or
 *     a GitHub link points anywhere but https://github.com/CauseFoundryPBC or
 *     a repo marked `published: true` in src/config/siteConfig.ts.
 *  4. A defunct UIUC helpline (877-394-2273, 877-394-CARE, 217-244-2273), a
 *     quarantined "Aegis Scribe" string, or a backdrop-filter property exists
 *     anywhere in src/ or public/ (or the built dist/).
 *
 * How: builds the site with Vite (skip with --no-build when dist/ is fresh),
 * then boots the real production bundle in jsdom once per URL and crawls
 * every link it renders, starting from the required routes.
 *
 * Flags:
 *   --no-build   reuse the existing dist/ (used by the postbuild hook)
 *   --online     also request every outbound https link and fail on 404/410
 *   --report F   write the summary tables as Markdown to file F
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const ARGS = process.argv.slice(2);
const flag = (name) => ARGS.includes(name);
const reportPath = ARGS.includes('--report') ? ARGS[ARGS.indexOf('--report') + 1] : null;

const ORIGIN = 'http://localhost';
const GITHUB_ORG = 'https://github.com/CauseFoundryPBC';
const REQUIRED_ROUTES = ['/', '/manifesto', '/charter', '/causes', '/causes/ecvi-2027', '/treasury', '/impact', '/team', '/join'];
const REQUIRED_JOIN_URLS = [
  '/join?tier=core',
  '/join?tier=beaconpaw',
  '/join?tier=channel',
  '/join?tier=bot',
  '/join?doc=manifesto',
  '/join?doc=charter',
];
const DOC_TARGETS = { manifesto: '/manifesto', charter: '/charter' };

// Banned strings are assembled from parts so this file never matches itself.
const DEFUNCT_HELPLINES = [
  { label: '877-394-2273', re: /\(?877\)?[-. ]?394[-. ]?2273|18773942273|8773942273/ },
  { label: '877-394-CARE', re: /877[-. ]?394[-. ]?care/i },
  { label: '217-244-2273', re: /\(?217\)?[-. ]?244[-. ]?2273|12172442273|2172442273/ },
];
const QUARANTINED = [{ label: 'Aegis Scribe', re: new RegExp(['aegis', 'scribe'].join('[\\s_-]*'), 'i') }];
const CSS_BANS = [{ label: 'backdrop-filter', re: new RegExp(['backdrop', 'filter'].join('-'), 'i') }];
const ENTITY_AND_SMS_BANS = [
  { label: 'DGCL', re: new RegExp(['\\bD', 'G', 'C', 'L\\b'].join(''), 'i') },
  { label: 'Delaware PBC', re: new RegExp(['Dela', 'ware\\s+PBC'].join(''), 'i') },
  { label: 'Delaware Public Benefit', re: new RegExp(['Dela', 'ware\\s+Public\\s+Benefit'].join(''), 'i') },
  { label: 'Class M', re: new RegExp(['\\bCl', 'ass\\s+M\\b'].join(''), 'i') },
  { label: 'tel:741741', re: new RegExp(['t', 'el:\\+?741741\\b'].join(''), 'i') },
  { label: '765 ILCS 1060/2', re: new RegExp(['765\\s+ILCS\\s+1060\\/2'].join(''), 'i') },
  { label: 'Exhibit B', re: new RegExp(['\\bExhi', 'bit\\s+B\\b'].join(''), 'i') },
  { label: 'private-ip', re: new RegExp(['priv', 'ate-ip'].join(''), 'i') },
];

const failures = [];
const fail = (rule, where, detail) => failures.push({ rule, where, detail });

// ---------------------------------------------------------------------------
// 0. Build (or reuse) the production output
// ---------------------------------------------------------------------------
if (!flag('--no-build') || !existsSync(join(DIST, 'index.html'))) {
  const { build } = await import('vite');
  await build({ root: ROOT, logLevel: 'warn', configFile: join(ROOT, 'vite.config.ts') });
}

// ---------------------------------------------------------------------------
// 4. Static compliance scan of src/, public/ and the built dist/
// ---------------------------------------------------------------------------
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const TEXT_EXT = /\.(ts|tsx|js|mjs|css|html|md|txt|json|jsonc|svg|webmanifest)$|_redirects$|_headers$/;
const scanned = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'public')), join(ROOT, 'index.html'), ...walk(DIST)].filter(
  (f) => TEXT_EXT.test(f),
);
for (const file of scanned) {
  const rel = relative(ROOT, file).split('\\').join('/');
  const text = readFileSync(file, 'utf8');
  for (const { label, re } of DEFUNCT_HELPLINES) if (re.test(text)) fail('4 defunct-helpline', rel, label);
  for (const { label, re } of QUARANTINED) if (re.test(text)) fail('4 quarantined-string', rel, label);
  for (const { label, re } of ENTITY_AND_SMS_BANS) if (re.test(text)) fail('4 entity-or-sms-ban', rel, label);
  if (/\.(css|ts|tsx|js|html)$/.test(file)) {
    for (const { label, re } of CSS_BANS) if (re.test(text)) fail('4 css-ban', rel, label);
  }
  if (rel.startsWith('src/') && rel !== 'src/config/telegramCommunity.ts') {
    for (const m of text.matchAll(/https?:\/\/(?:t\.me|telegram\.me)\/[^\s'"`)<]+/g)) {
      fail('3 raw-telegram-invite', rel, `${m[0]} (route invites through /join?tier=… and src/config/telegramCommunity.ts)`);
    }
  }
}

// GitHub allowlist: the org page plus repos explicitly marked published.
const siteConfigSrc = readFileSync(join(ROOT, 'src/config/siteConfig.ts'), 'utf8');
const publishedRepos = new Set();
for (const m of siteConfigSrc.matchAll(/url:\s*'(https:\/\/github\.com\/[^']+)'[^}]*?published:\s*true/gs)) publishedRepos.add(m[1]);
const githubAllowed = (url) => {
  const clean = url.replace(/[?#].*$/, '').replace(/\/+$/, '');
  return clean === GITHUB_ORG || publishedRepos.has(clean);
};

// _redirects must rewrite every required route (and the build must ship it).
const redirectsOf = (file) =>
  existsSync(file)
    ? new Set(
        readFileSync(file, 'utf8')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l && !l.startsWith('#'))
          .map((l) => l.split(/\s+/))
          .filter(([, to, status]) => to === '/index.html' && status === '200')
          .map(([from]) => from),
      )
    : null;
const publicRedirects = redirectsOf(join(ROOT, 'public/_redirects'));
const distRedirects = redirectsOf(join(DIST, '_redirects'));
for (const route of REQUIRED_ROUTES.filter((r) => r !== '/')) {
  if (!publicRedirects?.has(route)) fail('2 redirects', 'public/_redirects', `missing "${route} /index.html 200"`);
  if (!distRedirects?.has(route)) fail('2 redirects', 'dist/_redirects', `missing "${route} /index.html 200"`);
}

// ---------------------------------------------------------------------------
// Render the real production bundle in jsdom
// ---------------------------------------------------------------------------
const distHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
const scriptSrc = distHtml.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
if (!scriptSrc) {
  fail('2 build', 'dist/index.html', 'no module entry script found');
}
const bundle = scriptSrc ? readFileSync(join(DIST, scriptSrc.replace(/^\//, '')), 'utf8') : '';
const shellHtml = distHtml.replace(/<script\b[^>]*><\/script>/g, '').replace(/<link\b[^>]*stylesheet[^>]*>/g, '');

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

/** Boots the app at `url` and returns what it rendered. */
async function renderUrl(url) {
  const runtimeErrors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => {
    if (!/Not implemented: (navigation|HTMLMediaElement|window\.scrollTo|HTMLCanvasElement)/i.test(String(e?.message ?? e))) {
      runtimeErrors.push(String(e?.message ?? e));
    }
  });
  virtualConsole.on('error', (...a) => runtimeErrors.push(a.map(String).join(' ')));

  const dom = new JSDOM(shellHtml, { url: `${ORIGIN}${url}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const { window } = dom;
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  });
  window.IntersectionObserver = NoopObserver;
  window.ResizeObserver = NoopObserver;
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.print = () => {};

  try {
    window.eval(bundle);
  } catch (e) {
    runtimeErrors.push(`bundle threw: ${e?.message ?? e}`);
  }
  await tick(20); // let ?doc= forwarding and microtasks settle

  const doc = window.document;
  const main = doc.querySelector('main');
  const active = doc.querySelector('[data-route][aria-current="page"]')?.getAttribute('data-route') ?? null;
  const links = [];
  for (const a of doc.querySelectorAll('a')) {
    links.push({ href: a.getAttribute('href'), route: a.getAttribute('data-route'), anchor: a.getAttribute('data-anchor'), text: (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60), tag: 'a' });
  }
  for (const el of doc.querySelectorAll('[data-route]:not(a)')) {
    links.push({ href: null, route: el.getAttribute('data-route'), anchor: el.getAttribute('data-anchor'), text: (el.textContent ?? '').trim().slice(0, 60), tag: el.tagName.toLowerCase() });
  }
  const result = {
    url,
    finalPath: window.location.pathname,
    finalSearch: window.location.search,
    title: doc.title.trim(),
    h1s: main ? Array.from(main.querySelectorAll('h1'), (h) => (h.textContent ?? '').replace(/\s+/g, ' ').trim()) : [],
    activeRoute: active,
    ids: new Set(Array.from(doc.querySelectorAll('[id]'), (el) => el.id)),
    links,
    runtimeErrors,
  };
  window.close();
  return result;
}

// ---------------------------------------------------------------------------
// Crawl
// ---------------------------------------------------------------------------
const pages = new Map(); // url -> render result
const queue = [...REQUIRED_ROUTES, ...REQUIRED_JOIN_URLS];
const seen = new Set(queue);
const outbound = new Map(); // url -> Set(page)

function splitHref(href) {
  const u = new URL(href, `${ORIGIN}/`);
  return { path: u.pathname.replace(/\/+$/, '') || '/', search: u.search, hash: u.hash.slice(1) };
}

while (queue.length) {
  const url = queue.shift();
  const page = await renderUrl(url);
  pages.set(url, page);
  for (const err of page.runtimeErrors) fail('1 runtime-error', url, err);

  for (const link of page.links) {
    const raw = link.href ?? link.route;
    const label = `${link.tag} "${link.text}"`;
    if (raw === null || raw === undefined || raw.trim() === '' || raw.trim() === '#') {
      fail('1 empty-link', url, `${label} has href="${raw ?? ''}"`);
      continue;
    }
    if (/^\s*(javascript|data|vbscript):/i.test(raw)) {
      fail('1 script-link', url, `${label} → ${raw}`);
      continue;
    }
    if (/^(mailto|tel|sms):/i.test(raw)) {
      if (/^tel:/i.test(raw) && (!/^tel:\+?\d+$/.test(raw) || /^tel:\+?741741$/i.test(raw))) {
        fail('1 bad-tel', url, `${label} → ${raw}`);
      }
      if (/^sms:/i.test(raw) && !/^sms:\+?\d+(?:\?&?body=[A-Za-z0-9_%+-]+)?$/.test(raw)) {
        fail('1 bad-sms', url, `${label} → ${raw}`);
      }
      continue;
    }
    if (/^https?:\/\//i.test(raw)) {
      if (!raw.startsWith('https://')) fail('1 insecure-link', url, `${label} → ${raw}`);
      const host = new URL(raw).hostname;
      if (host === 't.me' || host === 'telegram.me') {
        if (splitHref(url).path !== '/join') fail('3 raw-telegram-invite', url, `${label} → ${raw} (use /join?tier=…)`);
        if (/\/(\+|joinchat\/)/.test(raw) && splitHref(url).path !== '/join') fail('3 raw-telegram-invite', url, raw);
      }
      if (host === 'github.com' && !githubAllowed(raw)) fail('3 github-link', url, `${label} → ${raw} (must be ${GITHUB_ORG} or a published repo)`);
      if (!outbound.has(raw)) outbound.set(raw, new Set());
      outbound.get(raw).add(url);
      continue;
    }
    if (raw.startsWith('#')) {
      if (!page.ids.has(raw.slice(1))) fail('1 unmounted-anchor', url, `${label} → ${raw}`);
      continue;
    }
    if (!raw.startsWith('/')) {
      fail('1 relative-link', url, `${label} → ${raw}`);
      continue;
    }
    // Internal link: crawl it (without the hash) and check the anchor afterwards.
    const { path, search } = splitHref(raw);
    const target = `${path}${search}`;
    if (link.href && link.route && splitHref(link.route).path !== path) {
      fail('1 route-mismatch', url, `${label} href=${link.href} but data-route=${link.route}`);
    }
    if (!seen.has(target)) {
      seen.add(target);
      queue.push(target);
    }
  }
}

// Validate every crawled page: real route, title, exactly one h1.
for (const [url, page] of pages) {
  const { path, search } = splitHref(url);
  const docParam = new URLSearchParams(search).get('doc');
  const expectedPath = path === '/join' && docParam && DOC_TARGETS[docParam] ? DOC_TARGETS[docParam] : path;
  if (page.finalPath !== expectedPath) {
    fail('1 dead-route', url, `rendered ${page.finalPath} instead of ${expectedPath}`);
  }
  if (page.activeRoute !== expectedPath) {
    fail('1 dead-route', url, `router fell back to "${page.activeRoute}" (no view registered for ${expectedPath})`);
  }
  if (!page.title) fail('2 missing-title', url, 'empty <title>');
  if (page.h1s.length !== 1 || !page.h1s[0]) fail('2 h1', url, `expected exactly one non-empty <h1> in <main>, found ${page.h1s.length}`);
}

// Anchors on other pages (/path#id) must be mounted on the target page.
for (const [url, page] of pages) {
  for (const link of page.links) {
    const raw = link.href ?? link.route;
    if (!raw || !raw.startsWith('/')) continue;
    const { path, search, hash } = splitHref(raw);
    const anchor = hash || link.anchor;
    if (!anchor) continue;
    const target = pages.get(`${path}${search}`);
    if (target && !target.ids.has(anchor)) fail('1 unmounted-anchor', url, `${raw}${link.anchor ? ` (data-anchor=${link.anchor})` : ''} has no #${anchor} on ${path}`);
  }
}

for (const route of REQUIRED_ROUTES) if (!pages.has(route)) fail('2 required-route', route, 'not crawled');

// ---------------------------------------------------------------------------
// Optional: online check of outbound targets
// ---------------------------------------------------------------------------
const onlineStatus = new Map();
if (flag('--online')) {
  await Promise.all(
    [...outbound.keys()].map(async (u) => {
      try {
        const res = await fetch(u, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'cause-foundry-link-check' } });
        onlineStatus.set(u, String(res.status));
        if (res.status === 404 || res.status === 410) fail('3 outbound-404', u, `HTTP ${res.status}`);
      } catch (e) {
        onlineStatus.set(u, `unreachable (${e?.name ?? 'error'})`);
      }
    }),
  );
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const routeRows = [...pages.values()]
  .sort((a, b) => a.url.localeCompare(b.url))
  .map((p) => {
    const internal = p.links.filter((l) => (l.href ?? l.route ?? '').startsWith('/') || (l.href ?? '').startsWith('#')).length;
    const external = p.links.filter((l) => /^https:\/\//.test(l.href ?? '')).length;
    const contact = p.links.filter((l) => /^(mailto|tel|sms):/.test(l.href ?? '')).length;
    const ok = !failures.some((f) => f.where === p.url);
    return { url: p.url, rendered: `${p.finalPath}${p.finalSearch}`, title: p.title, h1: p.h1s[0] ?? '', internal, external, contact, status: ok ? 'PASS' : 'FAIL' };
  });
const outboundRows = [...outbound.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([u, from]) => ({ url: u, pages: [...from].sort().join(', '), online: onlineStatus.get(u) ?? 'not checked (offline mode)' }));

const md = [];
md.push('## Verified routes', '', '| URL | Rendered | <title> | <h1> | Internal | Outbound | tel/mailto | Result |', '|---|---|---|---|---:|---:|---:|---|');
for (const r of routeRows) md.push(`| \`${r.url}\` | \`${r.rendered}\` | ${r.title.replace(/\|/g, '\\|')} | ${r.h1.replace(/\|/g, '\\|')} | ${r.internal} | ${r.external} | ${r.contact} | ${r.status} |`);
md.push('', '## Outbound link targets', '', '| Target | Linked from | Online check |', '|---|---|---|');
for (const o of outboundRows) md.push(`| ${o.url} | ${o.pages} | ${o.online} |`);
md.push('', `Scanned ${scanned.length} files in src/, public/ and dist/ for defunct helplines, quarantined strings and backdrop-filter.`);

console.log(md.join('\n'));
if (reportPath) writeFileSync(resolve(ROOT, reportPath), `${md.join('\n')}\n`);

if (failures.length) {
  console.error(`\n✗ verify:links FAILED with ${failures.length} problem(s):`);
  for (const f of failures) console.error(`  [${f.rule}] ${f.where}: ${f.detail}`);
  process.exit(1);
}
console.log(`\n✓ verify:links passed: ${pages.size} URLs rendered, ${outbound.size} outbound targets, 0 problems.`);
