import type { JoinTier } from '../config/telegramCommunity';

export type FoundingStatus = 'Flagship Live' | 'Active Vanguard' | 'Wave 3 Scoping' | 'Quarantined Bench R&D';

/** Public label for the two quarantined pilots. Nothing else about them is published (SOP-REG-01). */
export const QUARANTINE_LABEL = '[Private Bench R&D — Quarantined Pre-Filing per SOP-REG-01]';

export interface FoundingCause {
  num: string;
  name: string;
  status: FoundingStatus;
  /** Plain-English summary; empty for quarantined pilots. */
  summary: string;
  tier: JoinTier;
  /** Internal deep-dive route, when one exists. */
  detailHref?: string;
  detailLabel?: string;
}

export const FOUNDING_CAUSES: FoundingCause[] = [
  {
    num: '04',
    name: 'Zero-Kill Shelter Bridge & BeaconPaw',
    status: 'Flagship Live',
    summary:
      'Free adapters that connect county shelters and rescues without new software, 60-minute volunteer relay legs, micro-foster surge dispatch and zero-paywall lost-pet alerts. Metro East shelters are onboarding ahead of the Jan. 1, 2027 Illinois eCVI cutover.',
    tier: 'beaconpaw',
    detailHref: '/causes/ecvi-2027',
    detailLabel: 'Open the eCVI 2027 Readiness Guide',
  },
  {
    num: '03',
    name: 'Off-Grid Solar LoRa Mesh',
    status: 'Active Vanguard',
    summary:
      'A low-power sub-GHz LoRa mesh that keeps EMS crews, shelters and neighborhoods talking through multi-day grid and cell-tower outages.',
    tier: 'core',
  },
  {
    num: '05',
    name: 'Open Ally Sovereign AI',
    status: 'Active Vanguard',
    summary:
      'Local-first AI helpers that run on your own device, explain what they do, and come with a free offline AI literacy kit for public libraries.',
    tier: 'core',
  },
  {
    num: '09',
    name: 'Ethical AI Literacy & <= 4.0x Remediation',
    status: 'Active Vanguard',
    summary:
      'Hands-on AI onboarding and stalled-pilot rescue for small organizations, priced at a verified cost-plus ceiling of <= 4.0x. Its surplus funds the free Track A public goods.',
    tier: 'core',
  },
  {
    num: '06',
    name: 'Harvest',
    status: 'Wave 3 Scoping',
    summary:
      'Reuses the shelter adapters and relay routing to move unsold food to local pantries with cold-chain temperature logs.',
    tier: 'core',
  },
  {
    num: '07',
    name: 'Medical-Debt Shield',
    status: 'Wave 3 Scoping',
    summary:
      'An on-device helper for families navigating hospital charity-care rules and unclaimed benefits, with nothing uploaded to the cloud.',
    tier: 'core',
  },
  {
    num: '08',
    name: 'Rural Clean Water',
    status: 'Wave 3 Scoping',
    summary:
      'Helps small water utilities digitize service-line records and send coarse-area alerts ahead of federal lead-line deadlines.',
    tier: 'core',
  },
  { num: '01', name: QUARANTINE_LABEL, status: 'Quarantined Bench R&D', summary: '', tier: 'core' },
  { num: '02', name: QUARANTINE_LABEL, status: 'Quarantined Bench R&D', summary: '', tier: 'core' },
];

export const STATUS_PILL: Record<FoundingStatus, string> = {
  'Flagship Live': 'pill-live',
  'Active Vanguard': 'pill-services',
  'Wave 3 Scoping': 'pill-wave3',
  'Quarantined Bench R&D': 'pill-quarantine',
};
