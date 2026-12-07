/**
 * Single typed source of truth for every Telegram entrance.
 *
 * Every page, flyer and QR code links to /join?tier=… (or /join?doc=…), never
 * to a raw t.me invite. Rotating an invite during /lockdown means changing one
 * environment variable (or one line below) and redeploying; nothing printed
 * has to change.
 *
 * Environment overrides (set in Cloudflare build settings or .env.local):
 *   VITE_TG_CORE_URL        Missions & Builders Workshop invite
 *   VITE_TG_BEACONPAW_URL   BeaconPaw Sanctuary & Geo-Sleuths invite
 *   VITE_TG_CHANNEL_URL     @CauseFoundryPBC broadcast channel
 *   VITE_TG_BOT_URL         @CauseFoundryAi private workspace
 *   NEXT_PUBLIC_BOT_UID     numeric Telegram user id of @CauseFoundryAi
 *                           (VITE_BOT_UID is accepted too)
 */

export type JoinTier = 'core' | 'beaconpaw' | 'channel' | 'bot';
export type JoinDoc = 'manifesto' | 'charter';

export interface TelegramDoor {
  tier: JoinTier;
  /** Door title on the Choose Your Entrance gateway. */
  doorTitle: string;
  /** Official Telegram name or handle, exactly as it appears in Telegram. */
  telegramName: string;
  handle?: string;
  kind: 'group' | 'channel' | 'bot';
  /** Plain-English description of who the door is for. */
  description: string;
  /** Destination URL. Empty means "invite being issued": the gateway offers email instead. */
  url: string;
}

type EnvShape = Record<string, string | boolean | undefined>;

function readEnv(): EnvShape {
  try {
    return (import.meta as unknown as { env?: EnvShape }).env ?? {};
  } catch {
    return {};
  }
}

const ENV = readEnv();

function envString(...keys: string[]): string {
  for (const key of keys) {
    const value = ENV[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

/** Only https://t.me/… destinations are ever followed by the redirector. */
export function isSafeTelegramUrl(url: string): boolean {
  return /^https:\/\/t\.me\/[A-Za-z0-9_+/-]{3,}$/.test(url);
}

function safeUrl(url: string): string {
  return isSafeTelegramUrl(url) ? url : '';
}

/** Verified production identity of the official Concierge & Copper Shield bot. */
export const OFFICIAL_BOT_HANDLE = '@CauseFoundryAi';
export const OFFICIAL_BOT_UID = '9063592480';

const BOT_UID_OVERRIDE = /^\d+$/.test(envString('NEXT_PUBLIC_BOT_UID', 'VITE_BOT_UID'))
  ? envString('NEXT_PUBLIC_BOT_UID', 'VITE_BOT_UID')
  : '';

export interface TelegramCommunityConfig {
  safetyStrip: string;
  safetyBadge: string;
  redirectDelaySeconds: number;
  bot: { handle: string; numericId: string };
  doors: TelegramDoor[];
  docs: Record<JoinDoc, string>;
}

export const TELEGRAM_COMMUNITY: TelegramCommunityConfig = {
  safetyStrip: 'Admins NEVER DM First · Zero Crypto · Zero Paywalls',
  safetyBadge: 'Zero Crypto · Admins Never DM First',
  /** Seconds before an automatic redirect to Telegram (user can pause). */
  redirectDelaySeconds: 4,
  bot: {
    handle: OFFICIAL_BOT_HANDLE,
    /**
     * Numeric Telegram user id of the official bot. Impersonators can copy a
     * display name and photo but never this number. NEXT_PUBLIC_BOT_UID /
     * VITE_BOT_UID override it (digits only) if the bot is ever re-issued.
     */
    numericId: BOT_UID_OVERRIDE || OFFICIAL_BOT_UID,
  },
  doors: [
    {
      tier: 'core',
      doorTitle: 'Missions & Builders Workshop',
      telegramName: 'Cause Foundry — Missions & Builders',
      kind: 'group',
      description:
        'The working forum for all 9 Founding Causes: open specs, seam coordination, code review and the Citizen Lab. Start here if you build, test or audit.',
      url: safeUrl(envString('VITE_TG_CORE_URL')),
    },
    {
      tier: 'beaconpaw',
      doorTitle: 'BeaconPaw Pet Rescue & Geo-Sleuths',
      telegramName: 'BeaconPaw Sanctuary & Geo-Sleuths',
      kind: 'group',
      description:
        'For shelters, rescues, fosters and lost-pet volunteers in Metro East Illinois: Zero-Kill Shelter Bridge updates, eCVI readiness help and coarse-area lost-pet alerts.',
      url: safeUrl(envString('VITE_TG_BEACONPAW_URL')),
    },
    {
      tier: 'channel',
      doorTitle: '@CauseFoundryPBC Weekly Dispatches',
      telegramName: '@CauseFoundryPBC',
      handle: '@CauseFoundryPBC',
      kind: 'channel',
      description:
        'Read-only broadcast: verified merges, treasury reports and public audits, about once a week. Nobody can message you from it.',
      url: safeUrl(envString('VITE_TG_CHANNEL_URL') || 'https://t.me/CauseFoundryPBC'),
    },
    {
      tier: 'bot',
      doorTitle: '@CauseFoundryAi Private Workspace',
      telegramName: '@CauseFoundryAi',
      handle: '@CauseFoundryAi',
      kind: 'bot',
      description:
        'Your private concierge: onboarding, data export and verification checks. The bot only ever replies to you; it never asks for money, phone numbers or login codes.',
      url: safeUrl(envString('VITE_TG_BOT_URL') || 'https://t.me/CauseFoundryAi'),
    },
  ],
  /** ?doc=… shortcuts for printed flyers. */
  docs: {
    manifesto: '/manifesto',
    charter: '/charter',
  },
};

export const JOIN_TIERS: readonly JoinTier[] = TELEGRAM_COMMUNITY.doors.map((d) => d.tier);
export const JOIN_DOCS: readonly JoinDoc[] = Object.keys(TELEGRAM_COMMUNITY.docs) as JoinDoc[];

export function getDoor(tier: JoinTier): TelegramDoor {
  return TELEGRAM_COMMUNITY.doors.find((d) => d.tier === tier)!;
}

export function isJoinTier(value: string | null | undefined): value is JoinTier {
  return !!value && (JOIN_TIERS as readonly string[]).includes(value);
}

export function isJoinDoc(value: string | null | undefined): value is JoinDoc {
  return !!value && (JOIN_DOCS as readonly string[]).includes(value);
}

export type JoinIntent =
  | { kind: 'gateway'; reason: 'none' | 'unknown' }
  | { kind: 'doc'; doc: JoinDoc; href: string }
  | { kind: 'tier'; door: TelegramDoor };

/** Pure parser for the /join query string, shared by the view and the link gate. */
export function resolveJoinIntent(search: string): JoinIntent {
  const params = new URLSearchParams(search);
  const doc = params.get('doc');
  if (isJoinDoc(doc)) return { kind: 'doc', doc, href: TELEGRAM_COMMUNITY.docs[doc] };
  const tier = params.get('tier');
  if (isJoinTier(tier)) return { kind: 'tier', door: getDoor(tier) };
  return { kind: 'gateway', reason: params.has('tier') || params.has('doc') ? 'unknown' : 'none' };
}

/** Canonical internal href for a tier, used everywhere instead of raw invites. */
export function joinHref(tier: JoinTier): string {
  return `/join?tier=${tier}`;
}
