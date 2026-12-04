/**
 * Central immutable configuration for Cause Foundry, PBC.
 * Canonical contacts, mirrors, and constitutional locks live here — zero placeholders.
 */
export const SITE_CONFIG = {
  orgName: 'Cause Foundry, PBC',
  legalStatus: 'Delaware Public Benefit Corporation (in formation, DGCL §§ 361–368)',
  motto: 'Be a problem solver, not a problem creator.',
  businessEmail: 'rightmostencoded@causefoundrypbc.com',
  xHandle: '@CauseFoundryPBC',
  xUrl: 'https://x.com/CauseFoundryPBC',
  githubLedgerBaseUrl:
    'https://raw.githubusercontent.com/cause-foundry/cause-foundry/cause-ledger',
  codebergMirrorBaseUrl:
    'https://codeberg.org/cause-foundry/cause-foundry/raw/branch/cause-ledger',
  githubRepoUrl: 'https://github.com/cause-foundry/cause-foundry',
  codebergRepoUrl: 'https://codeberg.org/cause-foundry/cause-foundry',
  telegramHubs: {
    broadcast: {
      handle: '@CauseFoundryPBC',
      name: '@CauseFoundryPBC Broadcast Channel',
      subtitle: 'Official milestones, verified merges & public audits',
      status: 'Launching — Request Invite via Email',
      url: '',
    },
    missionsForum: {
      handle: 'Cause Foundry Missions & Builders',
      name: 'Cause Foundry Missions & Builders',
      subtitle: 'Ordered 9-Cause Forum (#01–#09), seam coordination & Citizen Lab',
      status: 'Launching — Request Invite via Email',
      url: '',
    },
    beaconpawSanctuary: {
      handle: 'BeaconPaw Sanctuary & Geo-Sleuths',
      name: 'BeaconPaw Sanctuary & Geo-Sleuths',
      subtitle: 'Live Google Maps terrain recon, Copper Shield buffers & Harbor peer support',
      status: 'Launching — Request Invite via Email',
      url: '',
    },
  },
} as const;
