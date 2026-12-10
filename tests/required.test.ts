/**
 * The six required tests from CF-WEB-V2-HARDENING-03 (ADR-0002, revision 2).
 * Broader coverage of the same invariants lives in the sibling *.test.ts files.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QUARANTINE_LABEL } from '../src/data/founding';

import {
  BEACONPAW_POLICY,
  CoarseH3ResolutionError,
  assertCoarseH3Resolution,
  assertZeroPaywall,
  buildAlertTelemetry,
  isCoarseH3Resolution,
} from '../src/config/beaconPaw';
import { MEDIA_MANIFEST } from '../src/config/mediaManifest';
import { SITE_CONFIG } from '../src/config/siteConfig';
import { CAUSES } from '../src/data/causes';
import { UPSTREAM_REPOS, displayableUpstream, isUpstreamDisplayable, type UpstreamRepo } from '../src/data/upstream';
import { copyCanonicalEmail } from '../src/utils/clipboard';
import { decodeDidKey } from '../src/utils/didKey';
import { ROOT, ROUTE_PATHS, listFiles, mountView, readRepoFile } from './helpers';

const CANONICAL_EMAIL = 'rightmostencoded@causefoundrypbc.com';

const BANNED_MODEL_SLUGS: RegExp[] = [
  /gemini[- ]4[- ]argon/i,
  /grok[- ]build[- ]0\.1/i,
  /claude[- ]sonnet[- ]4[-.]6/i,
  // grok-4 / "Grok 4" exactly — not later point releases such as "Grok 4.7".
  /\bgrok[- ]4\b(?![.-]?\d)/i,
];

function collectRuntimeErrors(): { errors: unknown[]; stop: () => void } {
  const errors: unknown[] = [];
  const onError = (e: ErrorEvent) => errors.push(e.error ?? e.message);
  const onRejection = (e: PromiseRejectionEvent) => errors.push(e.reason);
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    const msg = args.map(String).join(' ');
    // jsdom cannot navigate to download links; that is an environment limit, not an app error.
    if (/Not implemented: navigation/i.test(msg)) return;
    errors.push(msg);
  });
  return {
    errors,
    stop: () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
      consoleSpy.mockRestore();
    },
  };
}

// ---------------------------------------------------------------------------
describe('1. Route & landmark test', () => {
  it.each(ROUTE_PATHS)('%s renders exactly one <main> landmark and zero dead href="#" links', (route) => {
    const { cleanup } = mountView(route);
    expect(document.querySelectorAll('main').length).toBe(1);
    expect(document.querySelectorAll('[role="main"]:not(main)').length).toBe(0);
    expect(document.querySelectorAll('a[href="#"], a[href=""], a:not([href])').length).toBe(0);
    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      expect(document.getElementById(a.getAttribute('href')!.slice(1)), a.outerHTML).not.toBeNull();
    }
    cleanup();
  });

  it('covers exactly the twelve public routes (founding contract + original six)', () => {
    expect([...ROUTE_PATHS].sort()).toEqual([
      '/',
      '/causes',
      '/causes/ecvi-2027',
      '/charter',
      '/impact',
      '/join',
      '/manifesto',
      '/missions',
      '/observatory',
      '/shelter',
      '/team',
      '/treasury',
    ]);
  });
});

// ---------------------------------------------------------------------------
describe('2. Contact & clipboard test', () => {
  const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');

  afterEach(() => {
    if (originalClipboard) Object.defineProperty(navigator, 'clipboard', originalClipboard);
    else delete (navigator as unknown as Record<string, unknown>).clipboard;
    delete (document as unknown as Record<string, unknown>).execCommand;
  });

  it('the canonical inbox is rightmostencoded@causefoundrypbc.com', () => {
    expect(SITE_CONFIG.businessEmail).toBe(CANONICAL_EMAIL);
  });

  it.each(ROUTE_PATHS)('%s wires the canonical inbox via mailto + Copy Email button', (route) => {
    const { cleanup } = mountView(route);
    const mailtos = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]'));
    expect(mailtos.length).toBeGreaterThan(0);
    for (const a of mailtos) expect(a.getAttribute('href')!.startsWith(`mailto:${CANONICAL_EMAIL}`)).toBe(true);
    const copyBtns = document.querySelectorAll<HTMLButtonElement>('button[data-copy-email]');
    expect(copyBtns.length).toBeGreaterThan(0);
    for (const b of copyBtns) expect(b.getAttribute('aria-label')).toContain(CANONICAL_EMAIL);
    cleanup();
  });

  it('copies via navigator.clipboard when available', async () => {
    document.body.innerHTML = '<div id="toastBox" class="hidden"></div>';
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    await expect(copyCanonicalEmail()).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith(CANONICAL_EMAIL);
    expect(document.getElementById('toastBox')!.textContent).toContain(CANONICAL_EMAIL);
  });

  it('falls back to a hidden textarea + execCommand("copy") when the Clipboard API is missing or rejects', async () => {
    document.body.innerHTML = '<div id="toastBox" class="hidden"></div>';
    for (const clipboard of [undefined, { writeText: vi.fn().mockRejectedValue(new Error('denied')) }]) {
      Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
      let copiedValue = '';
      const execCommand = vi.fn((cmd: string) => {
        copiedValue = (document.activeElement as HTMLTextAreaElement | null)?.value ?? copiedValue;
        const ta = document.querySelector('textarea');
        if (ta) copiedValue = ta.value;
        return cmd === 'copy';
      });
      Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });

      await expect(copyCanonicalEmail()).resolves.toBe(true);
      expect(execCommand).toHaveBeenCalledWith('copy');
      expect(copiedValue).toBe(CANONICAL_EMAIL);
      expect(document.querySelector('textarea')).toBeNull();
      expect(document.getElementById('toastBox')!.textContent).toContain(CANONICAL_EMAIL);
    }
  });

  it('the bootstrapped app copies the inbox when any Copy Email button is clicked', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    vi.resetModules();
    await import('../src/main');
    const btn = document.querySelector<HTMLButtonElement>('button[data-copy-email]');
    expect(btn).not.toBeNull();
    btn!.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(CANONICAL_EMAIL));
  });
});

// ---------------------------------------------------------------------------
describe('3. WebCrypto DID test', () => {
  it('primary_did and recovery_did are valid did:key:z6Mk… from two independent 32-byte getRandomValues calls', () => {
    const spy = vi.spyOn(globalThis.crypto, 'getRandomValues');
    const { cleanup } = mountView('/join');

    expect(spy).toHaveBeenCalledTimes(2);
    const [a] = spy.mock.calls[0]!;
    const [b] = spy.mock.calls[1]!;
    expect(a).toBeInstanceOf(Uint8Array);
    expect(b).toBeInstanceOf(Uint8Array);
    expect((a as Uint8Array).length).toBe(32);
    expect((b as Uint8Array).length).toBe(32);
    expect((a as Uint8Array).buffer).not.toBe((b as Uint8Array).buffer);

    const primaryDid = document.getElementById('cardPrimaryDid')!.textContent!;
    const recoveryDid = document.getElementById('cardRecoveryDid')!.textContent!;
    const W3C_DID_KEY_ED25519 = /^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{44}$/;
    expect(primaryDid).toMatch(W3C_DID_KEY_ED25519);
    expect(recoveryDid).toMatch(W3C_DID_KEY_ED25519);

    const p = Array.from(decodeDidKey(primaryDid));
    const r = Array.from(decodeDidKey(recoveryDid));
    expect(p).toEqual(Array.from(a as Uint8Array));
    expect(r).toEqual(Array.from(b as Uint8Array));
    expect(r).not.toEqual([...p].reverse());
    expect(r).not.toEqual(p);
    // Never a slice of the primary key either.
    const pHex = Buffer.from(p).toString('hex');
    expect(pHex.includes(Buffer.from(r.slice(0, 16)).toString('hex'))).toBe(false);
    cleanup();
  });
});

// ---------------------------------------------------------------------------
describe('4. BeaconPaw & Harbor compliance test', () => {
  it('BeaconPaw policy: $0.00 paywall invariant', () => {
    expect(BEACONPAW_POLICY.alertPriceUsd).toBe(0);
    expect(() => assertZeroPaywall(0)).not.toThrow();
    for (const price of [0.01, 1, 4.99, -1, Number.NaN]) expect(() => assertZeroPaywall(price)).toThrow();
    expect(() => buildAlertTelemetry({ priceUsd: 2.99 })).toThrow();
  });

  it('BeaconPaw policy: coarse H3 resolution 6–7 guard', () => {
    expect(BEACONPAW_POLICY.h3MinResolution).toBe(6);
    expect(BEACONPAW_POLICY.h3MaxResolution).toBe(7);
    expect(isCoarseH3Resolution(6)).toBe(true);
    expect(isCoarseH3Resolution(7)).toBe(true);
    for (const res of [0, 5, 8, 9, 15, 6.5, Number.NaN]) {
      expect(isCoarseH3Resolution(res)).toBe(false);
      expect(() => assertCoarseH3Resolution(res)).toThrow(CoarseH3ResolutionError);
    }
    expect(() => buildAlertTelemetry({ resolution: 9 })).toThrow(CoarseH3ResolutionError);
    expect(BEACONPAW_POLICY.backgroundGps).toBe(false);
  });

  it('Shelter view renders the $0.00 lock, res 6–7, no GPS and masked phone, before and after an alert', () => {
    const { cleanup } = mountView('/shelter');
    const telemetry = () => document.getElementById('hexTelemetry')!.textContent!;
    for (const check of [telemetry]) {
      expect(check()).toMatch(/Paywall: \$0\.00 LOCKED/);
      expect(check()).toMatch(/res 6–7/);
      expect(check()).toMatch(/Background GPS: DISABLED/);
      expect(check()).toMatch(/Owner Phone: MASKED/);
    }
    document.querySelector<HTMLButtonElement>('.hex-cell[data-idx="7"]')!.click();
    expect(telemetry()).toMatch(/^Broadcast: H3-17 /);
    expect(telemetry()).toMatch(/Paywall: \$0\.00 LOCKED/);
    expect(telemetry()).toMatch(/H3 Resolution: res [67]\b/);
    expect(telemetry()).not.toMatch(/\$(?!0\.00)\d/);
    cleanup();
  });

  it('Harbor carries the Illinois HB 1806 / CA AB 489 non-therapy disclosure and the verified live lifelines (CONF-01)', () => {
    const { cleanup } = mountView('/shelter');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toMatch(/Illinois WOPR Act \(HB 1806\)/);
    expect(text).toMatch(/California AB 489/);
    expect(text).toMatch(/Harbor is an AI peer storm navigator & human-helpline bridge—NEVER therapy, licensed counseling, or clinical diagnosis\./);

    const lifeline = document.querySelector<HTMLAnchorElement>('a[href="tel:988"]');
    expect(lifeline?.textContent).toMatch(/988 Lifeline/);
    expect(text).toMatch(/Peer support — not clinical therapy\./);
    // CONF-01: the closed UIUC C.A.R.E. line is gone; the live Illinois CARES crisis line replaces it.
    const cares = document.querySelector<HTMLAnchorElement>('a[href="tel:18003459049"]');
    expect(cares).not.toBeNull();
    expect(cares!.textContent).toMatch(/Illinois CARES/);
    expect(cares!.textContent).toContain('1-800-345-9049');
    for (const [tel, num] of [
      ['tel:911', '911'],
      ['tel:8663597953', '866-359-7953'],
      ['tel:6303251600', '630-325-1600'],
      ['tel:6072187457', '607-218-7457'],
      ['tel:5088397966', '508-839-7966'],
      ['tel:8559335683', '855-933-5683'],
      ['tel:8559335683', '855-352-5683'],
      ['sms:741741?&body=HOME', '741741'],
    ] as const) {
      const a = document.querySelector<HTMLAnchorElement>(`a[href="${tel}"]`);
      expect(a, tel).not.toBeNull();
      expect(a!.textContent).toContain(num);
    }
    expect(document.querySelector('a[href="https://988lifeline.org/chat/"]')).not.toBeNull();
    expect(document.querySelector('a[href*="tel:741741"]')).toBeNull();
    expect(document.querySelector('a[href*="8773942273"], a[href*="2172442273"]')).toBeNull();
    expect(text).not.toMatch(/C\.A\.R\.E\./);
    cleanup();
  });
});

// ---------------------------------------------------------------------------
describe('5. Media Hub & Charter test', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'] });
  });

  it('every manifest entry whose file is missing is marked not-ready (so it never renders a broken link)', () => {
    const missing = (src: string) => !existsSync(join(ROOT, 'public', src));
    const items = [
      { src: MEDIA_MANIFEST.audioOverview.src, ready: MEDIA_MANIFEST.audioOverview.ready },
      ...MEDIA_MANIFEST.videoExplainers.map((v) => ({ src: v.src, ready: v.ready && !v.youtubeEmbedId })),
      ...MEDIA_MANIFEST.briefingReports.map((r) => ({ src: r.pdfSrc, ready: r.ready })),
    ];
    for (const { src, ready } of items) if (missing(src)) expect(ready, src).toBe(false);
  });

  it('the Media Hub degrades gracefully: play, chapters, videos and briefs all work with no errors and no /media links', async () => {
    const { errors, stop } = collectRuntimeErrors();
    const { cleanup } = mountView('/');
    const hub = document.getElementById('media-hub')!;
    expect(hub).not.toBeNull();

    // No rendered link may point at a missing local media file.
    for (const el of document.querySelectorAll('[href^="/media/"], [src^="/media/"]')) {
      const ref = el.getAttribute('href') ?? el.getAttribute('src')!;
      expect(existsSync(join(ROOT, 'public', ref)), `broken media link ${ref}`).toBe(true);
    }

    // Click every control in the hub (play, speed, chapters, tabs, previews, .md downloads).
    const buttons = Array.from(hub.querySelectorAll<HTMLButtonElement>('button'));
    expect(buttons.length).toBeGreaterThan(5);
    for (const btn of buttons) {
      btn.click();
      await vi.advanceTimersByTimeAsync(600);
      document.getElementById('mediaModalCloseBtn')?.click();
    }

    // Video modal shows the scene-by-scene preview instead of a broken <video>.
    document.getElementById('openVideoModalBtn')?.click();
    const modal = document.getElementById('mediaModalBackdrop')!;
    expect(modal.textContent).toMatch(/SCENE-BY-SCENE PREVIEW/);
    expect(modal.querySelector('video, iframe')).toBeNull();

    // Briefs offer a Markdown preview download instead of a missing PDF.
    expect(hub.querySelectorAll('a[download][href$=".pdf"]').length).toBe(0);
    expect(hub.querySelectorAll('[data-download-brief]').length).toBe(MEDIA_MANIFEST.briefingReports.length);

    cleanup();
    await vi.advanceTimersByTimeAsync(2000);
    stop();
    expect(errors).toEqual([]);
  });

  it('the .md brief download works even without URL.createObjectURL', async () => {
    const original = URL.createObjectURL;
    // Simulate an engine without Blob URLs.
    Object.defineProperty(URL, 'createObjectURL', { value: undefined, configurable: true, writable: true });
    const clicked: string[] = [];
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this.href);
    });
    try {
      const { cleanup } = mountView('/');
      document.querySelector<HTMLButtonElement>('[data-download-brief]')!.click();
      expect(clicked[0]).toMatch(/^data:text\/markdown;charset=utf-8,/);
      cleanup();
    } finally {
      clickSpy.mockRestore();
      Object.defineProperty(URL, 'createObjectURL', { value: original, configurable: true, writable: true });
    }
  });

  it('SOP-REG-01 badges appear on Pilots #01 and #02 in data, Missions and the Charter', () => {
    for (const num of ['01', '02']) {
      const c = CAUSES.find((x) => x.num === num)!;
      expect(c.badge).toBe('PRIVATE BENCH R&D — SOP-REG-01 QUARANTINED');
    }
    const { cleanup } = mountView('/missions');
    const missionsText = document.body.textContent ?? '';
    expect(missionsText.match(/SOP-REG-01/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    const cardTitles = Array.from(document.querySelectorAll('#missionsGrid h3')).map((h) => h.textContent?.trim());
    expect(cardTitles.filter((t) => t === QUARANTINE_LABEL)).toHaveLength(2);
    cleanup();

    const charter = mountView('/charter');
    for (const num of ['01', '02']) {
      const heading = Array.from(document.querySelectorAll('h3')).find((h) =>
        (h.textContent ?? '').startsWith(`Pilot #${num} `),
      );
      expect(heading, `Charter card for Pilot #${num}`).toBeDefined();
      const card = heading!.closest('article')!;
      expect(card.querySelector('.pill-quarantine')?.textContent).toBe('PRIVATE BENCH R&D — SOP-REG-01 QUARANTINED');
    }
    charter.cleanup();
  });

  it.each(listFiles('src', ['.ts', '.css']))('%s contains zero banned model slugs', (file) => {
    const src = readRepoFile(file);
    for (const re of BANNED_MODEL_SLUGS) expect(src, `${file} matches ${re}`).not.toMatch(re);
  });

  it('the banned-slug matcher catches each slug but not newer releases', () => {
    const hits = (s: string) => BANNED_MODEL_SLUGS.some((re) => re.test(s));
    for (const bad of ['gemini-4-argon', 'grok-build-0.1', 'claude-sonnet-4-6', 'grok-4', 'Grok 4', 'model: "grok-4"']) {
      expect(hits(bad), bad).toBe(true);
    }
    for (const ok of ['Grok 4.7', 'grok-4.7', 'Gemini 4 Neon', 'Claude Fable 5.2']) expect(hits(ok), ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
describe('Observatory: Private-Until-Consented upstream display', () => {
  const base: UpstreamRepo = {
    repo: 'someone/thing',
    spdx: 'MIT',
    sub: 'x',
    ownerKind: 'individual',
    consented: false,
    causeNoindex: false,
  };

  it('hides individual maintainers until they consent, and honours .cause-noindex', () => {
    expect(isUpstreamDisplayable(base)).toBe(false);
    expect(isUpstreamDisplayable({ ...base, consented: true })).toBe(true);
    expect(isUpstreamDisplayable({ ...base, consented: true, causeNoindex: true })).toBe(false);
    expect(isUpstreamDisplayable({ ...base, ownerKind: 'organization', causeNoindex: true })).toBe(false);
    expect(displayableUpstream([base, { ...base, repo: 'org/x', ownerKind: 'organization' }]).map((r) => r.repo)).toEqual(['org/x']);
  });

  it('display rows expose only repo, SPDX and subsystem (no personal or bounty fields)', () => {
    for (const row of displayableUpstream(UPSTREAM_REPOS)) {
      expect(Object.keys(row).sort()).toEqual(['repo', 'spdx', 'sub']);
    }
  });

  it('the rendered Observatory never shows unconsented maintainer or "unclaimed bounty" profiles', () => {
    const { cleanup } = mountView('/observatory');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).not.toMatch(/unclaimed bount/i);
    expect(text).toMatch(/Private-Until-Consented/);
    expect(text).toMatch(/\.cause-noindex/);

    const rows = Array.from(document.querySelectorAll('#upstreamBody tr'));
    const expected = displayableUpstream(UPSTREAM_REPOS);
    expect(rows.length).toBe(expected.length);
    for (const tr of rows) {
      const rowText = tr.textContent ?? '';
      expect(rowText).not.toMatch(/@[A-Za-z0-9_-]+|\$\s?\d|bounty|unclaimed/i);
      expect(tr.querySelector('img, a[href*="github.com/"]')).toBeNull();
    }
    // Every rendered repo is displayable under the consent policy.
    const shown = rows.map((tr) => tr.querySelector('td')!.textContent!.trim());
    for (const repo of shown) {
      const entry = UPSTREAM_REPOS.find((r) => r.repo === repo)!;
      expect(isUpstreamDisplayable(entry), repo).toBe(true);
    }

    // Opting out removes the row immediately.
    const first = document.querySelector<HTMLButtonElement>('.optout-sim-btn')!;
    const repo = first.dataset.optRepo!;
    first.click();
    expect(document.getElementById('upstreamBody')!.textContent).not.toContain(repo);
    cleanup();
  });
});

// ---------------------------------------------------------------------------
describe('6. Cloudflare artifact check', () => {
  it('public/_redirects contains a 200 SPA rewrite to /index.html for every client route', () => {
    const rules = readRepoFile('public/_redirects')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
      .map((l) => l.split(/\s+/));
    for (const route of ROUTE_PATHS.filter((r) => r !== '/')) {
      expect(rules.some(([from, to, status]) => from === route && to === '/index.html' && status === '200'), route).toBe(true);
    }
  });

  it('wrangler.jsonc serves dist/ with single-page-application handling', () => {
    const raw = readRepoFile('wrangler.jsonc');
    expect(raw).toMatch(/"directory"\s*:\s*"\.\/dist\/?"/);
    expect(raw).toMatch(/"not_found_handling"\s*:\s*"single-page-application"/);
  });
});
