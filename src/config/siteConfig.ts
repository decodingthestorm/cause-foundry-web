/**
 * Central immutable configuration for Cause Foundry, Inc.
 * Canonical contacts, mirrors, and constitutional locks live here — zero placeholders.
 */
export const SITE_CONFIG = {
  orgName: 'Cause Foundry, Inc.',
  legalStatus: 'An Illinois Benefit Corporation (in formation) under the Illinois Benefit Corporation Act (805 ILCS 40)',
  motto: 'Be a problem solver, not a problem creator.',
  secondaryMotto: 'Pointing at the darkness does not give anyone light to walk by.',
  /** Entity & footer lock: rendered verbatim in the global footer. */
  footerLock:
    '© 2026 Cause Foundry, Inc. — An Illinois Benefit Corporation (in formation). Open-source public-interest infrastructure governed under the Illinois Benefit Corporation Act (805 ILCS 40), headquartered in Saint Libory (Metro East), Illinois.',
  statute: '805 ILCS 40',
  headquarters: 'Saint Libory (Metro East), Illinois',
  businessEmail: 'rightmostencoded@causefoundrypbc.com',
  contactEmail: 'contact@causefoundrypbc.com',
  xHandle: '@CauseFoundryPBC',
  xUrl: 'https://x.com/CauseFoundryPBC',
  /** Official GitHub home. Only this URL and repos in githubRepos may be linked. */
  githubOrgUrl: 'https://github.com/CauseFoundryPBC',
  githubRepoUrl: 'https://github.com/CauseFoundryPBC',
  githubLedgerBaseUrl:
    'https://raw.githubusercontent.com/CauseFoundryPBC/cause-foundry/cause-ledger',
  codebergMirrorBaseUrl:
    'https://codeberg.org/CauseFoundryPBC/cause-foundry/raw/branch/cause-ledger',
  codebergRepoUrl: 'https://codeberg.org/CauseFoundryPBC/cause-foundry',
  /**
   * Public repositories under the official GitHub account. Set `published: true`
   * once a repo is publicly reachable; until then the site links to the org page
   * and shows the repo path as plain text.
   */
  githubRepos: {
    telegramHubBot: {
      path: 'CauseFoundryPBC/telegram-hub-bot',
      url: 'https://github.com/CauseFoundryPBC/telegram-hub-bot',
      license: 'AGPL-3.0-only',
      published: false,
    },
  },
  covenants: {
    license: 'AGPL-3.0-only',
    treasurySplit: { causeDelivery: 80, openInfra: 15, resilience: 5 },
    treasuryLabel: '80% Direct Cause Delivery / 15% Open Infra & Tooling / 5% Resilience & Legal Compliance',
    costPlusCap: '<= 4.0x',
    costPlusCapMultiple: 4,
  },
  /** Kept for the legacy Join view; live invite routing lives in telegramCommunity.ts. */
  telegramHubs: {
    broadcast: {
      handle: '@CauseFoundryPBC',
      name: '@CauseFoundryPBC Weekly Dispatches',
      subtitle: 'Official milestones, verified merges & public audits',
      status: 'Enter via /join?tier=channel',
      url: '',
    },
    missionsForum: {
      handle: 'Cause Foundry — Missions & Builders',
      name: 'Cause Foundry — Missions & Builders',
      subtitle: 'Ordered 9-Cause Forum (#01–#09), seam coordination & Citizen Lab',
      status: 'Enter via /join?tier=core',
      url: '',
    },
    beaconpawSanctuary: {
      handle: 'BeaconPaw Sanctuary & Geo-Sleuths',
      name: 'BeaconPaw Sanctuary & Geo-Sleuths',
      subtitle: 'Live Google Maps terrain recon, Copper Shield buffers & Harbor peer support',
      status: 'Enter via /join?tier=beaconpaw',
      url: '',
    },
  },
} as const;

/** Returns the public URL for a configured repo, or the org page while it is unpublished. */
export function githubRepoHref(repo: { url: string; published: boolean }): string {
  return repo.published ? repo.url : SITE_CONFIG.githubOrgUrl;
}
