import { QUARANTINE_LABEL } from './founding';
export type CauseCategory = 'vanguard' | 'wave3' | 'services' | 'medical';

export interface CauseSeam {
  name: string;
  lang: string;
  budget: string;
  desc: string;
}

export interface SharedModule {
  id: string;
  label: string;
  desc: string;
  powersCauses: string[];
}

export interface CauseItem {
  num: string;
  repo: string;
  cat: CauseCategory;
  catLabel: string;
  badge: string;
  badgeVariant: 'live' | 'wave3' | 'services' | 'quarantine';
  quarantined: boolean;
  title: string;
  shortTitle: string;
  summary: string;
  license: string;
  problem: string;
  telemetry: string;
  keyMetrics: string[];
  starterSeam: string;
  sharedModules: string[];
  reuseTargets: string[];
  reuseNote: string;
  realityAnchor: {
    role: string;
    quote: string;
    passFail: string;
  };
  seams: CauseSeam[];
}

export const SHARED_MODULES: SharedModule[] = [
  {
    id: 'oawp_ingest',
    label: 'Shadow-Print & Legacy Adapter',
    desc: 'Zero-rip-out CSV, PDF & Ctrl+P intake bridge for legacy municipal and SMB software.',
    powersCauses: ['04', '06', '08', '09'],
  },
  {
    id: 'cvrptw_relay',
    label: '60-Min Relay Routing Solver',
    desc: 'Time-windowed multi-leg volunteer & cold-chain dispatch optimization.',
    powersCauses: ['04', '06'],
  },
  {
    id: 'coarse_h3_alert',
    label: 'Coarse-H3 Zero-GPS Alerts',
    desc: 'Privacy-preserving neighborhood hex alerts with zero continuous tracking.',
    powersCauses: ['04', '08'],
  },
  {
    id: 'subghz_lora_mac',
    label: 'Sub-GHz LoRa & CRDT Mesh',
    desc: '96h zero-solar emergency radio transport & compact Merkle-CRDT state sync.',
    powersCauses: ['03', '04', '08'],
  },
  {
    id: 'local_encrypted_vault',
    label: 'Encrypted Local Memory Vault',
    desc: 'On-device zero-egress storage with 1-click user inspection and wipe.',
    powersCauses: ['05', '07', '09'],
  },
  {
    id: 'glassbox_guardrails',
    label: 'Glass-Box AI & IPI Shield',
    desc: 'Opposing-family critics, human approval cards, and 100% prompt-injection defense.',
    powersCauses: ['05', '07', '09'],
  },
  {
    id: 'statutory_brief',
    label: 'Plain-English Statutory Engine',
    desc: '7th-grade readability generator for local ordinances, EPA filings & 501(r) appeals.',
    powersCauses: ['04', '07', '08'],
  },
  {
    id: 'deterministic_interlock',
    label: 'Zero-Alloc Safety Interlock',
    desc: 'Hard real-time C++20 boundary checks and SOP-REG-01 quarantined bench verification.',
    powersCauses: ['01', '02'],
  },
];

export const CAUSES: CauseItem[] = [
  {
    num: '04',
    repo: 'cause-open-shelter-exchange',
    cat: 'vanguard',
    catLabel: 'Active Vanguard',
    badge: 'ACTIVE VANGUARD • ZERO FDA',
    badgeVariant: 'live',
    quarantined: false,
    title: 'Open Shelter Exchange & BeaconPaw',
    shortTitle: 'Shelter Bridge',
    summary:
      'Ends avoidable euthanasia via zero-disruption county adapters, 60-minute volunteer rescue relays, micro-foster surge dispatch, and zero-paywall coarse-H3 Pet Amber Alerts.',
    license: 'AGPL-3.0-only + 35 U.S.C. § 102(a)(1) Prior Art • $0 Forever',
    problem:
      'In 2025, 597,000 dogs and cats lost their lives across 13,712 U.S. shelters trapped on disconnected legacy software—even though 10M+ families consider adopting each year (17 waiting homes per life lost) and 94% of transferred pets get adopted.',
    telemetry:
      'Target Benchmarks: >=99.5% messy CSV/PDF ingestion (<500ms sync), CVRPTW 60-min relay solver (<=14h leg cap + auto-eCVI), coarse-H3 alert with zero background GPS and $0.00 paywall.',
    keyMetrics: ['597,000 lives/yr gap', '17:1 waiting homes', '94% transfer adoption'],
    starterSeam: 'transport_relay',
    sharedModules: ['oawp_ingest', 'cvrptw_relay', 'coarse_h3_alert', 'subghz_lora_mac', 'statutory_brief'],
    reuseTargets: ['06', '08', '07', '03'],
    reuseNote:
      'Pilot #04’s Shadow-Print adapter, 60-min relay solver, and coarse-H3 cell alerts power Pilot #06 (Harvest Relay), Pilot #08 (Water Sentinel), and Pilot #07 (Shield Advocate), while receiving Silent Whistle LoRa pings from Pilot #03.',
    realityAnchor: {
      role: 'County Shelter Director (Friday 4:42 PM)',
      quote:
        'I cannot migrate off Chameleon or spend 40 minutes retyping kennel sheets when three strays just walked in. Let me hit Ctrl+P once and route transfers.',
      passFail:
        'PASS: Staff prints normally; urgent kennel syncs in <3s with PII scrubbed. FAIL: Any login wall or manual CSV re-upload.',
    },
    seams: [
      { name: 'oawp_adapters', lang: 'Python', budget: '<=450 LOC', desc: 'Zero-rip-out ingestion for county CSVs & Shadow-Print PDFs' },
      { name: 'lifestyle_match', lang: 'Python / TS', budget: '<=380 LOC', desc: 'Compatibility matching across shelters & waiting families' },
      { name: 'transport_relay', lang: 'Python / Rust', budget: '<=500 LOC', desc: 'CVRPTW 60-minute volunteer leg solver + auto-eCVI prep' },
      { name: 'micro_foster', lang: 'TypeScript', budget: '<=320 LOC', desc: '7–14 day storm & kennel-surge foster dispatch' },
      { name: 'beaconpaw_h3', lang: 'TS / Rust', budget: '<=400 LOC', desc: 'Zero-GPS coarse-H3 Pet Amber Alert & masked relay' },
      { name: 'ordinance_radar', lang: 'Python', budget: '<=300 LOC', desc: 'ZIP-code foster-limit & rescue-pull civic brief generator' },
    ],
  },
  {
    num: '03',
    repo: 'cause-open-mesh-disaster-comms',
    cat: 'vanguard',
    catLabel: 'Active Vanguard',
    badge: 'BENCH VERIFIED • TOURNAMENT #1',
    badgeVariant: 'live',
    quarantined: false,
    title: 'Off-Grid EMS Disaster Mesh Comms',
    shortTitle: 'Solar LoRa Mesh',
    summary:
      'Dual-use sub-GHz LoRa emergency mesh keeping EMS crews, shelters, and neighborhoods connected through 96-hour zero-solar grid blackouts when cell towers fail.',
    license: 'AGPL-3.0-only + CERN-OHL-S-2.0 Open Hardware + § 102 Prior Art',
    problem:
      'Hurricanes, wildfires, and grid collapses knock out cellular towers precisely when Class-1 SOS routing and regional shelter coordination matter most.',
    telemetry:
      'Verified Bench Telemetry: 1.22 MB CRDT RAM, 4.53 ms partition-heal sync, 100.00% Class-1 SOS delivery at 30% RF loss, 2.22% sub-GHz duty cycle, 96h zero-solar survival, <=4.0x BOM ($34 -> $115 target).',
    keyMetrics: ['1.22 MB CRDT RAM', '4.53 ms heal sync', '96h zero-solar survival'],
    starterSeam: 'lora_mac',
    sharedModules: ['subghz_lora_mac'],
    reuseTargets: ['04', '08'],
    reuseNote:
      'Dual-use hardware: its sub-GHz LoRa MAC and CRDT sync directly power Pilot #04’s Silent Whistle collar beacon and Pilot #08’s rural water-sensor telemetry.',
    realityAnchor: {
      role: 'Battalion EMS Chief (Hurricane Blackout)',
      quote:
        'If a node loses power or gets rain-soaked during a 72-hour grid outage, my paramedics cannot babysit pairing menus—SOS traffic must punch through automatically.',
      passFail:
        'PASS: 100% Class-1 SOS delivery at 30% packet loss and >=72h zero-solar battery life. FAIL: Duty cycle >10% or manual re-pair needed.',
    },
    seams: [
      { name: 'crdt_state', lang: 'Rust / C++20', budget: '<=420 LOC', desc: 'Compact Merkle-CRDT off-grid state sync (<12 MB RAM)' },
      { name: 'lora_mac', lang: 'C++20', budget: '<=450 LOC', desc: 'Adaptive sub-GHz scheduler (<=10% duty, 100% Class-1 SOS)' },
      { name: 'power_governor', lang: 'C / KiCad', budget: '<=300 LOC', desc: '96-hour zero-solar hurricane sleep & watchdog controller' },
    ],
  },
  {
    num: '05',
    repo: 'cause-open-ally-commons',
    cat: 'vanguard',
    catLabel: 'Active Vanguard',
    badge: 'ACTIVE META-ENGINE • ZERO FDA',
    badgeVariant: 'live',
    quarantined: false,
    title: 'Open Ally Commons & Team Genesis',
    shortTitle: 'Open Ally AI',
    summary:
      'Local-first personal organizer, anti-sycophancy habit coach, Glass-Box Nutrition Label, and offline 45-minute public library AI literacy caravan kit.',
    license: 'AGPL-3.0-only + 35 U.S.C. § 102(a)(1) Prior Art • Zero Cloud Spying',
    problem:
      'Everyday families face opaque black-box chatbots harvesting private confessions, manipulative retention hooks, and intimidating blank prompt screens.',
    telemetry:
      'Golden Gates: <180s plain-English intake, <50ms encrypted local vault retrieval, >=99.5% crisis boundary, <2% sycophancy score, 100% Indirect Prompt Injection block rate.',
    keyMetrics: ['<2% sycophancy', '100% IPI block', '0 bytes cloud egress'],
    starterSeam: 'memory_vault',
    sharedModules: ['local_encrypted_vault', 'glassbox_guardrails'],
    reuseTargets: ['07', '09'],
    reuseNote:
      'Pilot #05’s encrypted local vault and Glass-Box guardrails power Pilot #07 (Medical Debt & Benefits) and Pilot #09 (Ethical AI Onboarding).',
    realityAnchor: {
      role: 'Public Library Literacy Coordinator',
      quote:
        'Patrons want to know what the AI remembers about them and see one big button to erase it—without creating another tech-company account.',
      passFail:
        'PASS: <180s plain-English setup + 1-click full memory wipe. FAIL: Any silent telemetry egress or flattering sycophancy on bad math.',
    },
    seams: [
      { name: 'intake_compiler', lang: 'TypeScript', budget: '<=380 LOC', desc: '<180s plain-English personal team configuration builder' },
      { name: 'memory_vault', lang: 'Rust / SQLite', budget: '<=420 LOC', desc: 'Encrypted local context graph with 1-click inspection & wipe' },
      { name: 'coach_kernel', lang: 'Python', budget: '<=450 LOC', desc: 'Anti-sycophancy evaluator (<2%) & >=99.5% crisis boundary' },
      { name: 'glassbox_mcp', lang: 'TypeScript', budget: '<=400 LOC', desc: 'Dry-run approval cards & 100% IPI injection shield' },
      { name: 'caravan_kit', lang: 'Markdown / HTML', budget: '<=300 LOC', desc: 'Offline 45-minute public library workshop curriculum' },
    ],
  },
  {
    num: '06',
    repo: 'cause-open-harvest-relay',
    cat: 'wave3',
    catLabel: 'Wave 3 Reuse',
    badge: 'WAVE 3 • COMPOUND SEAM REUSE',
    badgeVariant: 'wave3',
    quarantined: false,
    title: 'Open Harvest Relay (Zero-Waste Food Exchange)',
    shortTitle: 'Harvest Relay',
    summary:
      'Forks Pilot #04’s ingestion adapter and 60-minute relay solver with cold-chain temperature logging to route $380B in unsold U.S. food to local pantries.',
    license: 'AGPL-3.0-only + 35 U.S.C. § 102(a)(1) Prior Art • $0 for Pantries',
    problem:
      'Under 13% of donatable U.S. surplus food reaches food banks because grocers lack automated cold-chain audit logs and pantries lack real-time freezer-capacity routing.',
    telemetry:
      'Compound Seam Reuse: Reuses Pilot #04 OAWP ingestion & CVRPTW relay solver, adding signed cold-chain temp verification and pantry freezer balancing.',
    keyMetrics: ['$380B unsold gap', '<13% rescued today', 'Forks #04 seams'],
    starterSeam: 'cold_chain_log',
    sharedModules: ['oawp_ingest', 'cvrptw_relay'],
    reuseTargets: ['04', '09'],
    reuseNote:
      'Built directly atop Pilot #04’s hardened ingestion and relay solver, cutting civic deployment engineering time by 3x.',
    realityAnchor: {
      role: 'Regional Food Bank Logistics Lead',
      quote:
        'A pallet of fresh produce spoils in four hours if we do not know which community fridge actually has open cooler space.',
      passFail:
        'PASS: Signed thermal handoff receipt + freezer capacity match in <60s. FAIL: Manual phone-tree dispatch.',
    },
    seams: [
      { name: 'pos_surplus_adapter', lang: 'Python', budget: '<=360 LOC', desc: 'Forks OAWP ingestion for grocer surplus manifests' },
      { name: 'cold_chain_log', lang: 'Rust / Python', budget: '<=340 LOC', desc: 'Signed thermal compliance handoff verification' },
      { name: 'pantry_balancer', lang: 'Python', budget: '<=400 LOC', desc: 'Matches perishable loads to live pantry freezer space' },
    ],
  },
  {
    num: '07',
    repo: 'cause-open-shield-advocate',
    cat: 'wave3',
    catLabel: 'Wave 3 Reuse',
    badge: 'WAVE 3 • LOCAL PRIVACY VAULT',
    badgeVariant: 'wave3',
    quarantined: false,
    title: 'Open Shield Advocate (Medical Debt & Benefits)',
    shortTitle: 'Shield Advocate',
    summary:
      'Forks Pilot #05’s local encrypted vault and Pilot #04’s statutory engine to help families navigate IRS 501(r) hospital charity-care laws and unclaimed benefits with zero cloud upload.',
    license: 'AGPL-3.0-only + 35 U.S.C. § 102(a)(1) Prior Art • 100% On-Device',
    problem:
      'Families in crisis drown in itemized billing codes and miss legally mandated IRS 501(r) hospital charity-care forgiveness because applications are labyrinthine.',
    telemetry:
      '100% local OCR & appeal compilation with zero network egress (--network none verified) and plain-English 7th-grade readability gate.',
    keyMetrics: ['0 bytes cloud upload', 'IRS 501(r) checks', 'Forks #05 + #04'],
    starterSeam: 'appeal_compiler',
    sharedModules: ['local_encrypted_vault', 'glassbox_guardrails', 'statutory_brief'],
    reuseTargets: ['05', '04'],
    reuseNote:
      'Unites Pilot #05’s local encrypted vault with Pilot #04’s plain-English statutory engine so sensitive bills never leave the kitchen table.',
    realityAnchor: {
      role: 'Rural Veteran & Caregiver Advocate',
      quote:
        'Seniors will not upload their medical bills to a mystery cloud website—and they need an appeal letter their local hospital billing desk cannot ignore.',
      passFail:
        'PASS: Offline OCR + verifiable IRS 501(r) citation letter with 0 network packets. FAIL: Any external API call with raw bill text.',
    },
    seams: [
      { name: 'local_bill_ocr', lang: 'Python / WASM', budget: '<=420 LOC', desc: '100% on-device itemized bill parsing (zero cloud upload)' },
      { name: 'appeal_compiler', lang: 'Python', budget: '<=380 LOC', desc: 'Plain-English hospital charity-care & benefits letter generator' },
    ],
  },
  {
    num: '08',
    repo: 'cause-open-water-sentinel',
    cat: 'wave3',
    catLabel: 'Wave 3 Reuse',
    badge: 'WAVE 3 • PRE-NOV 2027 EPA LCRI',
    badgeVariant: 'wave3',
    quarantined: false,
    title: 'Open Water Sentinel (Rural Lead-Line Radar)',
    shortTitle: 'Water Sentinel',
    summary:
      'Forks Pilot #04’s coarse-H3 alert grid and Pilot #03’s rural telemetry to help small water utilities digitize tap cards ahead of the Nov 1, 2027 EPA LCRI deadline.',
    license: 'AGPL-3.0-only + 35 U.S.C. § 102(a)(1) Prior Art • $0 for Rural Utilities',
    problem:
      'Thousands of small rural water utilities lack engineering staff to digitize handwritten paper tap cards and keep residents informed of lead service-line replacements.',
    telemetry:
      'Automated tap-card OCR ingestion, EPA LCRI compliance inventory export, and zero-surveillance H3 resident water quality alerts.',
    keyMetrics: ['Nov 2027 EPA LCRI', 'Tap-card OCR', 'Forks #04 + #03'],
    starterSeam: 'tapcard_ocr',
    sharedModules: ['oawp_ingest', 'coarse_h3_alert', 'subghz_lora_mac', 'statutory_brief'],
    reuseTargets: ['04', '03'],
    reuseNote:
      'Reuses Pilot #04’s H3 alert grid and Shadow-Print ingestion alongside Pilot #03’s off-grid rural sensor transport.',
    realityAnchor: {
      role: 'Rural Water District Operator (Population 2,400)',
      quote:
        'We have 40 years of cursive index cards in a filing cabinet and no budget for a $50,000 GIS contractor before the EPA deadline.',
      passFail:
        'PASS: Batch tap-card scan to validated EPA LCRI CSV in <10 minutes. FAIL: Per-seat SaaS licensing fees.',
    },
    seams: [
      { name: 'tapcard_ocr', lang: 'Python', budget: '<=400 LOC', desc: 'Digitizes decades-old handwritten municipal water tap cards' },
      { name: 'lcri_exporter', lang: 'Python', budget: '<=320 LOC', desc: 'Validates & exports EPA LCRI baseline inventory tables' },
      { name: 'h3_water_alert', lang: 'TypeScript', budget: '<=300 LOC', desc: 'Forks BeaconPaw H3 cells for resident boil/lead notices' },
    ],
  },
  {
    num: '09',
    repo: 'cause-sovereign-ai-onboarding',
    cat: 'services',
    catLabel: 'Ethical Services',
    badge: 'PILOT #09 • <=4.0x CAP & WIOA',
    badgeVariant: 'services',
    quarantined: false,
    title: 'Sovereign AI Onboarding & Remediation Engine',
    shortTitle: 'AI Onboarding',
    summary:
      'Productized ethical AI workflow onboarding, stalled-pilot rescue, and WIOA/NIST MEP grant-backed upskilling capped at <=4.0x cost-plus—funding free Track A public goods.',
    license: 'AGPL-3.0-only Core ($0 K-12 & Libraries) • Track B <=4.0x Cost-Plus Cap',
    problem:
      'Main Street trades, clinics, schools, and manufacturers bleed revenue to missed calls and fragmented legacy tools while getting burned by opaque AI agencies and vendor lock-in.',
    telemetry:
      'Commercial Invariants: <=4.0x verified cost-plus price cap (EthicalCapViolationError), Day-14 1-click /handover export, WIOA 50%–90% reimbursement eligibility, strict non-clinical SOP-REG-01 firewall.',
    keyMetrics: ['<=4.0x cost-plus cap', '50–90% WIOA match', 'Day-14 100% handover'],
    starterSeam: 'handover_exporter',
    sharedModules: ['oawp_ingest', 'local_encrypted_vault', 'glassbox_guardrails'],
    reuseTargets: ['05', '04', '06', '07', '08'],
    reuseNote:
      'Pilot #09 is the PBC’s self-sustaining economic engine: commercial onboarding revenue (under the <=4.0x moral price cap) feeds the 80/15/5 treasury flywheel that funds free Track A civic causes.',
    realityAnchor: {
      role: 'Independent HVAC Shop Owner & K-12 District Tech Lead',
      quote:
        'Do not trap me in a mystery monthly retainer or surveil my technicians. Fix our missed-call bleed, show me the exact cost receipt, and hand us the keys.',
      passFail:
        'PASS: 1-click /handover bundle works standalone + transparent <=4.0x cost receipt. FAIL: Proprietary cloud lock-in or covert staff monitoring.',
    },
    seams: [
      { name: 'xray_cashleak_audit', lang: 'TypeScript / Python', budget: '<=400 LOC', desc: '15-minute missed-call & legacy workflow bottleneck diagnostic' },
      { name: 'mcp_approval_wall', lang: 'TypeScript', budget: '<=420 LOC', desc: 'Deterministic human-in-the-loop gate for external writes' },
      { name: 'handover_exporter', lang: 'Python', budget: '<=360 LOC', desc: 'Day-14 1-click portable code, SQLite-Vec & Markdown SOP export' },
    ],
  },
  {
    num: '01',
    repo: 'cause-endogenous-biophotonics-pod',
    cat: 'medical',
    catLabel: 'Private Bench R&D',
    badge: 'PRIVATE BENCH R&D — SOP-REG-01 QUARANTINED',
    badgeVariant: 'quarantine',
    quarantined: true,
    title: 'Endogenous Biophotonics Simulation Pod',
    shortTitle: 'Biophotonics Pod',
    summary:
      'Strictly pre-clinical Monte Carlo optical + LIPUS thermal safety simulation benchmark for open scientific bench modeling. Zero clinical or human-use claims.',
    license: 'Tier B Benefit Trust (<=4.0x Cap) • SOP-REG-01 Quarantined Bench R&D',
    problem:
      'Non-invasive optical/acoustic thermal safety models are routinely locked inside closed proprietary vaults, preventing independent physics replication.',
    telemetry:
      'Pre-Clinical Bench Only: 0.0 us optical/LIPUS overlap, 34.27 °C normothermic model, Delta_T = 0.0053 °C, hard 42.0 °C thermal safety cutoff. Zero clinical or human-use claims.',
    keyMetrics: ['0.0 us pulse overlap', 'Delta_T = 0.0053 °C', 'SOP-REG-01 Locked'],
    starterSeam: 'thermal_solver',
    sharedModules: ['deterministic_interlock'],
    reuseTargets: ['02'],
    reuseNote:
      'Quarantined strictly inside Layer 4 under SOP-REG-01. Shares deterministic thermal/interlock bench verification patterns with Pilot #02.',
    realityAnchor: {
      role: 'Independent Biomedical Safety Reviewer (Non-Clinical Bench)',
      quote:
        'Keep the mathematical boundary honest: zero human claims until an ISO 13485 QMS spinout clears formal regulatory review.',
      passFail:
        'PASS: Hard 42.0 °C cutoff + 0.0 us overlap proven in offline Monte Carlo suite. FAIL: Any clinical or therapeutic marketing claim.',
    },
    seams: [
      { name: 'mc_optical_sim', lang: 'C++20 / Python', budget: '<=450 LOC', desc: 'Deterministic Monte Carlo photon transport simulator' },
      { name: 'thermal_solver', lang: 'C++20', budget: '<=400 LOC', desc: 'Hard 42.0 °C cutoff verification & zero-overlap guard' },
    ],
  },
  {
    num: '02',
    repo: 'cause-asclepius-rx160-medical-core',
    cat: 'medical',
    catLabel: 'Private Bench R&D',
    badge: 'PRIVATE BENCH R&D — SOP-REG-01 QUARANTINED',
    badgeVariant: 'quarantine',
    quarantined: true,
    title: 'ASCLEPIUS RX-160 Bioacoustic Safety Kernel',
    shortTitle: 'RX-160 Safety Kernel',
    summary:
      'Deterministic C++20 zero-allocation real-time safety kernel with sub-millisecond dry-lift shutoff and 20 Hz notch filtering. Strictly pre-clinical bench R&D; zero human-use claims.',
    license: 'Tier B Benefit Trust (<=4.0x Cap) • SOP-REG-01 Quarantined Bench R&D',
    problem:
      'Real-time acoustic testbeds demand provable zero-heap-allocation determinism and sub-millisecond hardware interlocks prior to any formal QMS spinout.',
    telemetry:
      'Pre-Clinical Bench Only: 0 runtime heap allocs across 100k frames, -89.38 dB 20 Hz ocular notch, 3.562 ms accel clamp, instant dry-lift ultrasonic cut. Zero clinical or human-use claims.',
    keyMetrics: ['0 heap allocs (100k)', '-89.38 dB notch', 'SOP-REG-01 Locked'],
    starterSeam: 'safety_interlock',
    sharedModules: ['deterministic_interlock'],
    reuseTargets: ['01'],
    reuseNote:
      'Quarantined strictly inside Layer 4 under SOP-REG-01 until ISO 13485 spinout clearance; permanently bound by the <=4.0x cost-plus ceiling.',
    realityAnchor: {
      role: 'Real-Time Embedded Systems Auditor',
      quote:
        'If an audio or control thread calls malloc() in the safety loop, it fails. Prove zero allocations over 100,000 frames.',
      passFail:
        'PASS: 0 runtime heap allocations & deterministic dry-lift shutoff on bench harness. FAIL: Any clinical claim or dynamic allocation.',
    },
    seams: [
      { name: 'zero_alloc_dsp', lang: 'C++20', budget: '<=450 LOC', desc: 'Zero heap allocation real-time DSP pipeline (100k frames)' },
      { name: 'safety_interlock', lang: 'C++20', budget: '<=380 LOC', desc: 'Instant dry-lift shutoff & -89.38 dB 20 Hz ocular notch' },
    ],
  },
];

export function getCauseByNum(num: string): CauseItem {
  return CAUSES.find((c) => c.num === num) ?? CAUSES[0]!;
}

/** Public title for a cause. Quarantined pilots show only the SOP-REG-01 label. */
export function publicCauseTitle(c: CauseItem): string {
  return c.quarantined ? QUARANTINE_LABEL : c.title;
}

/** Public short title. Quarantined pilots show only the SOP-REG-01 label. */
export function publicCauseShortTitle(c: CauseItem): string {
  return c.quarantined ? QUARANTINE_LABEL : c.shortTitle;
}
