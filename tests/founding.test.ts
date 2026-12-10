import { describe, expect, it } from 'vitest';

import { SITE_CONFIG } from '../src/config/siteConfig';
import {
  OFFICIAL_BOT_HANDLE,
  OFFICIAL_BOT_UID,
  TELEGRAM_COMMUNITY,
  isSafeTelegramUrl,
  resolveJoinIntent,
} from '../src/config/telegramCommunity';
import { MANIFESTO_SECTIONS } from '../src/data/manifesto';
import { splitTreasury } from '../src/views/TreasuryView';
import { mountView } from './helpers';

describe('/team: official anti-scam registry', () => {
  it('shows the verified production bot handle and numeric UID', () => {
    expect(OFFICIAL_BOT_HANDLE).toBe('@CauseFoundryAi');
    expect(OFFICIAL_BOT_UID).toBe('9063592480');
    expect(TELEGRAM_COMMUNITY.bot.handle).toBe('@CauseFoundryAi');
    expect(TELEGRAM_COMMUNITY.bot.numericId).toBe('9063592480');
    const { cleanup } = mountView('/team');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('@CauseFoundryAi');
    expect(document.getElementById('botUid')!.textContent).toBe('9063592480');
    expect(text).not.toMatch(/@CauseFoundryBot\b/);
    cleanup();
  });

  it('carries the shield banner, names, emails and the 3-bullet impersonator callout', () => {
    const { cleanup } = mountView('/team');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('Admins NEVER DM You First');
    for (const s of ['Micheal McMillen', 'Marlena McMillen', '@CauseFoundryPBC', 'contact@causefoundrypbc.com', 'rightmostencoded@causefoundrypbc.com']) {
      expect(text).toContain(s);
    }
    expect(text).toContain('Spot Impersonators & 6-Digit Code Scams');
    expect(document.querySelectorAll('#spotTitle ~ ul li').length).toBe(3);
    expect(document.getElementById('lifelines')).not.toBeNull();
    cleanup();
  });

  it('links the bot source to the org page until telegram-hub-bot is published', () => {
    const repo = SITE_CONFIG.githubRepos.telegramHubBot;
    const { cleanup } = mountView('/team');
    const hrefs = Array.from(document.querySelectorAll('a[href^="https://github.com/"]'), (a) => a.getAttribute('href'));
    if (!repo.published) expect(hrefs).not.toContain(repo.url);
    for (const h of hrefs) expect([SITE_CONFIG.githubOrgUrl, ...(repo.published ? [repo.url] : [])]).toContain(h);
    cleanup();
  });
});

describe('/join resolver', () => {
  it.each(['core', 'beaconpaw', 'channel', 'bot'])('?tier=%s resolves to its door', (tier) => {
    const intent = resolveJoinIntent(`?tier=${tier}`);
    expect(intent.kind).toBe('tier');
  });

  it('?doc= resolves to the in-site documents and unknown values fall back to the gateway', () => {
    expect(resolveJoinIntent('?doc=manifesto')).toEqual({ kind: 'doc', doc: 'manifesto', href: '/manifesto' });
    expect(resolveJoinIntent('?doc=charter')).toEqual({ kind: 'doc', doc: 'charter', href: '/charter' });
    expect(resolveJoinIntent('')).toEqual({ kind: 'gateway', reason: 'none' });
    expect(resolveJoinIntent('?tier=evil')).toEqual({ kind: 'gateway', reason: 'unknown' });
  });

  it('only ever follows https://t.me destinations', () => {
    expect(isSafeTelegramUrl('https://t.me/CauseFoundryAi')).toBe(true);
    for (const bad of ['http://t.me/x', 'https://evil.example/t.me/x', 'javascript:alert(1)', 'https://t.me/']) {
      expect(isSafeTelegramUrl(bad), bad).toBe(false);
    }
    for (const d of TELEGRAM_COMMUNITY.doors) if (d.url) expect(isSafeTelegramUrl(d.url)).toBe(true);
  });

  it('the gateway shows all 4 doors, the safety badge and the email fallback', () => {
    const { cleanup } = mountView('/join');
    for (const tier of ['core', 'beaconpaw', 'channel', 'bot']) expect(document.getElementById(`door-${tier}`)).not.toBeNull();
    const text = document.body.textContent ?? '';
    expect(text).toContain('Zero Crypto · Admins Never DM First');
    expect(text).toContain('Admins NEVER DM First · Zero Crypto · Zero Paywalls');
    expect(document.querySelectorAll('#joinDoors a[href^="mailto:rightmostencoded@causefoundrypbc.com"]').length).toBe(4);
    cleanup();
  });
});

describe('/manifesto and /treasury', () => {
  it('renders all five sections, the pull-quote and the legal note', () => {
    expect(MANIFESTO_SECTIONS.map((s) => s.numeral)).toEqual(['I', 'II', 'III', 'IV', 'V']);
    const { cleanup } = mountView('/manifesto');
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('By their fruits, you shall know them.');
    expect(text).toContain('THE FOUNDING CHARTER OF CAUSE FOUNDRY, PBC');
    expect(text).toMatch(/805 ILCS 40\).*805 ILCS 5\/Art\. 2A/);
    for (const s of MANIFESTO_SECTIONS) expect(document.querySelector(`a[href="#${s.id}"]`)).not.toBeNull();
    expect(document.getElementById('printManifestoBtn')).not.toBeNull();
    cleanup();
  });

  it('splits deterministically 80/15/5 to the cent and always sums to the input', () => {
    expect(splitTreasury(100)).toEqual({ causeDelivery: 80, openInfra: 15, resilience: 5 });
    expect(splitTreasury(10_000)).toEqual({ causeDelivery: 8000, openInfra: 1500, resilience: 500 });
    for (const amt of [0.01, 0.07, 33.33, 1234.56, 99999.99]) {
      const s = splitTreasury(amt);
      expect(Math.round((s.causeDelivery + s.openInfra + s.resilience) * 100)).toBe(Math.round(amt * 100));
    }
  });
});
