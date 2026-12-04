/**
 * ============================================================================
 * HOMEPAGE MEDIA & EXPLAINER MANIFEST — 30-SECOND EDITABLE DROP-IN FILE
 * ============================================================================
 * How to publish your finished audio, video, or PDF files:
 *   1. Drop the file into `public/media/` (e.g. `public/media/cause-foundry-overview.mp3`).
 *   2. Set `ready: true` on that entry (or set `youtubeEmbedId` for YouTube videos).
 *   3. Run `pnpm build` and deploy `dist/`.
 *
 * While `ready: false`, the Media Hub gracefully serves an interactive
 * transcript preview, scene-by-scene storyboard, and downloadable Markdown brief
 * so visitors never hit broken players or 404 links.
 * ============================================================================
 */

export interface AudioChapter {
  timeSec: number;
  label: string;
  title: string;
  transcript: string;
}

export interface VideoScene {
  time: string;
  visual: string;
  narration: string;
}

export interface VideoExplainerItem {
  id: string;
  tabLabel: string;
  title: string;
  tag: string;
  duration: string;
  summary: string;
  src: string;
  youtubeEmbedId: string;
  ready: boolean;
  scenes: VideoScene[];
}

export interface BriefingReportItem {
  id: string;
  title: string;
  audience: string;
  pages: string;
  summary: string;
  pdfSrc: string;
  ready: boolean;
  previewSections: { heading: string; body: string }[];
}

export interface MediaManifest {
  audioOverview: {
    title: string;
    subtitle: string;
    src: string;
    ready: boolean;
    durationSeconds: number;
    chapters: AudioChapter[];
  };
  videoExplainers: VideoExplainerItem[];
  briefingReports: BriefingReportItem[];
}

export const MEDIA_MANIFEST: MediaManifest = {
  audioOverview: {
    title: 'Cause Foundry in 5 Minutes — Listen While You Drive',
    subtitle:
      'A plain-English audio tour covering broken bridges, the Zero-Kill Shelter Bridge & Copper Shield, Dual-Use Solar LoRa, and Constitutional Math.',
    src: '/media/cause-foundry-overview.mp3',
    ready: false,
    durationSeconds: 330,
    chapters: [
      {
        timeSec: 0,
        label: '0:00',
        title: 'Why We Exist',
        transcript:
          'We do not have a shortage of love, talent, or computing power—we have broken bridges. Every day, life-saving public tools die in incompatible software silos, predatory paywalls, or catch-and-kill patent vaults. Cause Foundry, PBC exists under one standard: Be a problem solver, not a problem creator.',
      },
      {
        timeSec: 90,
        label: '1:30',
        title: 'Zero-Kill Shelter Bridge & Copper Shield',
        transcript:
          'In 2025, 597,000 dogs and cats lost their lives in U.S. shelters even though 10M+ families look for a pet each year—17 waiting homes for every life lost. Pilot #04 connects 13,712 shelters with zero software rip-outs using Shadow-Print bridges, 60-minute volunteer relays, and BeaconPaw coarse-H3 Pet Amber Alerts with zero credit-card paywalls and our Copper Shield Pet-Parent safety guide.',
      },
      {
        timeSec: 180,
        label: '3:00',
        title: 'Dual-Use Solar LoRa & 9 Causes',
        transcript:
          'Write a hardened open module once, and it compounds across nine missions. Pilot #03’s sub-GHz LoRa emergency mesh (1.22 MB CRDT RAM, 4.53 ms partition-heal, 96-hour zero-solar survival) also powers Silent Whistle pet beacons in Pilot #04 and rural water sensors in Pilot #08. Pilot #09 delivers ethical AI onboarding capped at <=4.0x cost-plus to fund the entire free Track A commons.',
      },
      {
        timeSec: 270,
        label: '4:30',
        title: 'Constitutional Math',
        transcript:
          'Promises fade when boards change, so we compiled our rules into Delaware Public Benefit law (DGCL §§ 361–368): 2.50% Class M Mission Protection veto shares, bankruptcy-remote DST/FBO custody, an 80/15/5 treasury split, zero speculative tokens, and strict SOP-REG-01 quarantine on pre-clinical bench R&D Pilots #01 and #02.',
      },
    ],
  },
  videoExplainers: [
    {
      id: 'vision-90s',
      tabLabel: '90-Sec Vision',
      title: 'Watch the 90-Second Vision',
      tag: 'NOTEBOOKLM VIDEO EXPLAINER',
      duration: '1:30',
      summary:
        'How a Delaware Public Benefit Corporation turns isolated AI builders, frontline Reality Anchors, and open-source seams into free, unkillable civic infrastructure.',
      src: '/media/vision-90s.mp4',
      youtubeEmbedId: '',
      ready: false,
      scenes: [
        {
          time: '0:00 – 0:22',
          visual: 'Sunlit Drafting Paper splits into 13,712 disconnected shelter and clinic silos.',
          narration:
            'AI made writing code 10x faster, yet communities still face broken bridges, fax machines, and paywalled alerts.',
        },
        {
          time: '0:22 – 0:55',
          visual: 'Four-layer flywheel: Still Point Commons -> Pilot #09 Services -> 9-Cause Compound Reuse.',
          narration:
            'Ethical AI onboarding capped at <=4.0x cost-plus funds free AGPL-3.0-only public infrastructure via an 80/15/5 split.',
        },
        {
          time: '0:55 – 1:30',
          visual: 'Air-gapped Docker CI, Pareto Front F1 splice, and Reality Anchor sign-off.',
          narration:
            'Zero tokens, zero surveillance, and verified proof over pitch decks—open for anyone to inspect or join in 60 seconds.',
        },
      ],
    },
    {
      id: 'ninety-mile-bridge',
      tabLabel: 'The 90-Mile Bridge',
      title: 'The 90-Mile Bridge (Pilot #04)',
      tag: 'ZERO-KILL SHELTER STORY',
      duration: '2:15',
      summary:
        'Friday at 4:42 PM in a crowded county kennel—and how Shadow-Print ingestion, 60-minute relay legs, and BeaconPaw turn a 72-hour clock into a 94% transfer adoption.',
      src: '/media/ninety-mile-bridge.mp4',
      youtubeEmbedId: '',
      ready: false,
      scenes: [
        {
          time: '0:00 – 0:45',
          visual: 'Kennel #19 countdown vs. waiting kitchen table 90 miles up the interstate.',
          narration:
            'Two hearts, ninety miles apart—separated only by disconnected CSV exports and manual eCVI red tape.',
        },
        {
          time: '0:45 – 1:35',
          visual: 'Ctrl+P Shadow-Print Bridge + 3-leg volunteer highway relay.',
          narration:
            'Shelters change zero software. One Ctrl+P print triggers automated matching and 60-minute Saturday driver legs.',
        },
        {
          time: '1:35 – 2:15',
          visual: 'Coarse-H3 BeaconPaw hex expansion without GPS tracking.',
          narration:
            'Free forever for every shelter, rescue, and pet parent—zero paywalls in the dark.',
        },
      ],
    },
    {
      id: 'still-point-intro',
      tabLabel: 'Still Point Commons',
      title: 'Still Point Commons — Mike & Marlena Intro',
      tag: 'FOUNDERS HEARTH & TELEGRAM HUBS',
      duration: '2:45',
      summary:
        'Meet Mike and Marlena: why Still Point Commons pairs honest citizen-science inquiry (celebrating clean null results) with grounded engineering.',
      src: '/media/still-point-intro.mp4',
      youtubeEmbedId: '',
      ready: false,
      scenes: [
        {
          time: '0:00 – 0:50',
          visual: 'Two microphones at home—warm hearth lighting, open notebooks on table.',
          narration:
            'We did not wait for a billionaire or institution. We put open tools and honest questions on the table first.',
        },
        {
          time: '0:50 – 1:50',
          visual: '2-Hub Telegram topology: Tier 1 Public Broadcast & Tier 2 Citizen Lab Supergroup.',
          narration:
            'Every experiment preregisters with SHA-256 hashes; null results earn the same respect as positive replications.',
        },
        {
          time: '1:50 – 2:45',
          visual: 'Invitation to Stand on the Bridge as a Reality Anchor, builder, or neighbor.',
          narration:
            'Bring your lived experience, your code, or your sharpest skepticism—no DMs for money or crypto, ever.',
        },
      ],
    },
  ],
  briefingReports: [
    {
      id: 'big-picture-brief',
      title: 'The Big Picture Brief',
      audience: 'Builders, Civic Partners & Philanthropists',
      pages: '2-Page Executive Summary',
      summary:
        'How the 4-layer architecture connects Still Point Commons, Pilot #09 ethical services, 6 zero-FDA civic causes, and SOP-REG-01 quarantined R&D.',
      pdfSrc: '/media/big-picture-brief.pdf',
      ready: false,
      previewSections: [
        {
          heading: '1. Constitutional Standard',
          body: 'Cause Foundry, PBC (Delaware PBC in formation, DGCL §§ 361–368) operates under one motto: "Be a problem solver, not a problem creator." Zero speculative tokens, zero coin-voting DAOs, zero surveillance.',
        },
        {
          heading: '2. Self-Sustaining 4-Layer Flywheel',
          body: 'Layer 1 (Still Point Commons + 2-Hub Telegram) builds frontline trust -> Layer 2 (Pilot #09 Ethical AI Onboarding capped at <=4.0x cost-plus & WIOA/NIST MEP/USDA grants) funds -> Layer 3 (Zero-FDA Vanguards #03–#05 & Wave 3 #06–#08 under AGPL-3.0-only) -> Layer 4 (Quarantined Pre-Clinical Bench #01–#02 under SOP-REG-01).',
        },
        {
          heading: '3. Economic Lock (80 / 15 / 5 & 2.50% Class M)',
          body: 'Every Cause escrow splits 80% to verified builders & consented upstream OSS maintainers, 15% to sealed verification compute, and 5% to lean PBC stewardship inside bankruptcy-remote DST/FBO custody.',
        },
      ],
    },
    {
      id: 'shelter-director-1pager',
      title: 'Shelter Director 1-Pager',
      audience: 'County Shelters, Rescues & Animal Control',
      pages: '1-Page Zero-Rip-Out Guide',
      summary:
        'Keep Chameleon, PetPoint, or Excel. Press Ctrl+P on kennel cards to sync urgent transfers and 60-minute volunteer relay legs at $0.00 forever.',
      pdfSrc: '/media/shelter-director-1pager.pdf',
      ready: false,
      previewSections: [
        {
          heading: 'Zero Software Migration Required',
          body: 'Municipal shelters never rip out legacy systems on Day 1. Open Shelter Exchange (OAWP) ingests CSVs or Shadow-Print Ctrl+P kennel printouts in under 3 seconds with automatic PII scrubbing.',
        },
        {
          heading: '60-Minute Relay Legs & Auto-eCVI Prep',
          body: 'Our CVRPTW solver turns intimidating 240-mile interstate rescues into safe 60-minute Saturday volunteer segments with pre-filled eCVI paperwork and 7-to-14-day micro-foster storm surge calls.',
        },
        {
          heading: 'Permanent $0 Covenant',
          body: 'Licensed under AGPL-3.0-only + 35 U.S.C. § 102(a)(1) defensive prior art. Shelters, rescues, and adopters never pay subscription tolls.',
        },
      ],
    },
    {
      id: 'copper-shield-pet-guide',
      title: 'The Copper Shield Pet-Parent Guide',
      audience: 'Pet Parents, Fosters & Neighborhood Responders',
      pages: 'Field Action & Safety Checklist',
      summary:
        'Plain-English lost-pet mobilization protocol: do-not-chase calming rules, BeaconPaw coarse-H3 zero-GPS alerts, and offline microchip passport backup.',
      pdfSrc: '/media/copper-shield-pet-parent-guide.pdf',
      ready: false,
      previewSections: [
        {
          heading: 'First 15 Minutes: Quiet Containment Over Chasing',
          body: 'Chasing a frightened dog pushes them toward highways. Drop a quiet sighting pin inside BeaconPaw’s coarse-H3 cell, set out familiar-scent items, and notify nearby intake desks in <500ms.',
        },
        {
          heading: 'Zero Paywalls & Zero Background GPS',
          body: 'No grieving family ever hits a credit-card paywall to alert neighbors within 1 -> 3 -> 5 -> 10 miles. Phone numbers route through masked relays and home addresses stay private.',
        },
        {
          heading: 'Offline Sovereign Pet Passport',
          body: 'Keep signed rabies/DHPP vaccine hashes and ISO 15-digit microchip numbers portable on your own device—never trapped if a commercial registry shuts down.',
        },
      ],
    },
  ],
};

/** YouTube video IDs are exactly 11 chars of [A-Za-z0-9_-]; anything else is never embedded. */
export function isValidYouTubeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id);
}
