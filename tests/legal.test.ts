import { describe, expect, it } from 'vitest';

import { MEDIA_MANIFEST } from '../src/config/mediaManifest';
import { SITE_CONFIG } from '../src/config/siteConfig';
import { CAUSES } from '../src/data/causes';
import { ROUTE_PATHS, mountView, readRepoFile, shippedTextFiles } from './helpers';

const PLACEHOLDER_EMAILS = [/hello@causefoundry\.org/i, /@example\.(com|org)/i, /your-?email@/i];
const RETIRED_MODEL_SLUGS = [
  /gemini[- ]4[- ]argon/i,
  /grok[- ]build[- ]0\.1/i,
  /claude[- ]sonnet[- ]4[-.]6/i,
  /\bgrok[- ]4\b(?![.-]?\d)/i,
];

/** Positive clinical / therapeutic claims that SOP-REG-01 forbids for Pilots #01–#02. */
const CLINICAL_CLAIM =
  /\b(treats?|treatment of|cures?|heals?|diagnos(?:e|es|is)|prevents? disease|therapy for|clinically (?:proven|validated|tested)|FDA[- ](?:approved|cleared)|medical device for|patients? (?:benefit|improve))\b/i;

/** Wording that would frame Harbor as therapy (Illinois HB 1806 / WOPR Act). */
const THERAPY_TERMS = /\b(psycho)?therap(?:y|ies|ist|ists|eutic)\b|\b(?:licensed )?counsel(?:l)?ing\b|\bmental health treatment\b/gi;
const NEGATION = /\b(never|not|no|zero|non|without|any|nor)\b|non-/i;

function visibleTextOfAllViews(): string {
  return ROUTE_PATHS.map((route) => {
    const { cleanup } = mountView(route);
    const text = document.body.textContent ?? '';
    cleanup();
    return text;
  }).join('\n');
}

describe('Zero placeholders & retired model slugs', () => {
  const files = shippedTextFiles();

  it.each(files)('%s contains no placeholder emails', (file) => {
    const src = readRepoFile(file);
    for (const re of PLACEHOLDER_EMAILS) expect(src, `${file} matches ${re}`).not.toMatch(re);
  });

  it.each(files)('%s contains no retired model slugs', (file) => {
    const src = readRepoFile(file);
    for (const re of RETIRED_MODEL_SLUGS) expect(src, `${file} matches ${re}`).not.toMatch(re);
  });

  it('canonical business email is a real, non-placeholder address on the PBC domain', () => {
    expect(SITE_CONFIG.businessEmail).toMatch(/^[a-z0-9._%+-]+@causefoundrypbc\.com$/);
  });

  it('every mailto: rendered on every route targets the canonical inbox only', () => {
    for (const route of ROUTE_PATHS) {
      const { cleanup } = mountView(route);
      const mailtos = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]'));
      for (const a of mailtos) {
        const addr = decodeURIComponent(a.getAttribute('href')!.slice('mailto:'.length).split('?')[0]!);
        expect(addr, `${route} mailto`).toBe(SITE_CONFIG.businessEmail);
      }
      cleanup();
    }
  });
});

describe('SOP-REG-01: Pilots #01 and #02 stay quarantined pre-clinical bench R&D', () => {
  const quarantined = CAUSES.filter((c) => c.num === '01' || c.num === '02');

  it('both pilots exist and are the only quarantined causes', () => {
    expect(quarantined.map((c) => c.num).sort()).toEqual(['01', '02']);
    expect(CAUSES.filter((c) => c.quarantined).map((c) => c.num).sort()).toEqual(['01', '02']);
  });

  it.each(quarantined.map((c) => [c.num, c] as const))('Pilot #%s carries quarantine labelling', (_num, c) => {
    expect(c.quarantined).toBe(true);
    expect(c.cat).toBe('medical');
    expect(c.badgeVariant).toBe('quarantine');
    expect(c.badge).toContain('SOP-REG-01 QUARANTINED');
    expect(c.license).toContain('SOP-REG-01');
    expect(`${c.summary} ${c.telemetry}`).toMatch(/zero (?:clinical|human-use)/i);
  });

  it.each(quarantined.map((c) => [c.num, c] as const))('Pilot #%s makes no clinical or therapeutic claims', (_num, c) => {
    const claimFields = [
      c.title,
      c.shortTitle,
      c.summary,
      c.problem,
      c.telemetry,
      ...c.keyMetrics,
      c.reuseNote,
      c.realityAnchor.quote,
      ...c.seams.map((s) => s.desc),
    ];
    for (const field of claimFields) expect(field).not.toMatch(CLINICAL_CLAIM);
  });

  it('media scripts and briefs describe #01/#02 only as quarantined pre-clinical bench work', () => {
    const corpus = JSON.stringify(MEDIA_MANIFEST);
    const mentions = corpus.match(/[^.]*Pilots? #0?1[^.]*\./g) ?? [];
    for (const sentence of mentions) {
      expect(sentence).toMatch(/SOP-REG-01|pre-clinical|quarantin/i);
      expect(sentence).not.toMatch(CLINICAL_CLAIM);
    }
  });

  it('the rendered Missions view never shows a quarantined cause without its quarantine badge', () => {
    const { cleanup } = mountView('/missions');
    const text = document.body.textContent ?? '';
    expect(text).toContain('SOP-REG-01');
    expect(text).not.toMatch(CLINICAL_CLAIM);
    cleanup();
  });
});

describe('Harbor is never framed as therapy (Illinois HB 1806 / WOPR Act)', () => {
  it('the Harbor panel shows the explicit NEVER-therapy disclosure and 988 Lifeline', () => {
    const { cleanup } = mountView('/shelter');
    const text = document.body.textContent ?? '';
    expect(text).toMatch(/Harbor is an AI peer[^.]*NEVER therapy, licensed counseling, or clinical diagnosis/i);
    expect(text).toMatch(/HB 1806/);
    const lifeline = document.querySelector<HTMLAnchorElement>('a[href="tel:988"]');
    expect(lifeline).not.toBeNull();
    expect(lifeline!.textContent).toMatch(/988/);
    cleanup();
  });

  it('every therapy/counseling mention anywhere on the site is negated', () => {
    const text = visibleTextOfAllViews().replace(/\s+/g, ' ');
    const offenders: string[] = [];
    for (const m of text.matchAll(THERAPY_TERMS)) {
      const before = text.slice(Math.max(0, m.index! - 60), m.index!);
      if (!NEGATION.test(before)) offenders.push(`…${before}${m[0]}…`);
    }
    expect(offenders).toEqual([]);
  });

  it('Harbor is never described with positive therapy wording in source', () => {
    const corpus = [
      readRepoFile('src/components/CopperShieldHarbor.ts'),
      readRepoFile('src/config/siteConfig.ts'),
      readRepoFile('src/views/ShelterView.ts'),
      readRepoFile('src/views/JoinView.ts'),
    ].join('\n');
    expect(corpus).not.toMatch(/Harbor(?: is| provides| offers)? (?:an? )?(?:AI )?(?:therapist|therapy|psychotherapy|counsel(?:l)?or)/i);
    expect(corpus).not.toMatch(/Harbor Therapy|AI therapist/i);
  });
});
