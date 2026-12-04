import { observeApertures, renderApertureDivider } from '../components/ApertureDivider';
import { SITE_CONFIG } from '../config/siteConfig';
import { playAcoustic } from '../utils/acoustics';
import { copyText, showToast } from '../utils/clipboard';
import { escapeHtml } from '../utils/escape';

interface DossierEntry {
  badge: string;
  title: string;
  summary: string;
  bars: { label: string; value: string; pct: number; color: string }[];
}

const DOSSIERS: Record<string, DossierEntry> = {
  hybrid1: {
    badge: 'MERGED FRONT F1 HYBRID',
    title: '[Hybrid #1] auto-splice (PR #14 + PR #19)',
    summary:
      'Disjoint seam graft verified by tournament-bot combining Merkle-CRDT compression with adaptive sub-GHz LoRa scheduling. Both authors co-credited in Sigstore Rekor.',
    bars: [
      { label: 'CRDT RAM Footprint', value: '1.22 MB (<=12 MB)', pct: 92, color: '#10B981' },
      { label: 'Partition-Heal Sync', value: '4.53 ms (<=80 ms)', pct: 95, color: '#10B981' },
      { label: 'Class-1 SOS @ 30% Loss', value: '100.00%', pct: 100, color: '#A78BFA' },
      { label: 'Rival Critic Consensus', value: '0.94 (>=0.75)', pct: 94, color: '#C89B3C' },
    ],
  },
  pr19: {
    badge: 'FRONT F1 WINNER (LORA MAC)',
    title: 'PR #19 — Adaptive Sub-GHz LoRa MAC',
    summary:
      'Cut sub-GHz duty cycle to 2.22% while preserving 100% emergency SOS delivery across simulated hurricane RF loss.',
    bars: [
      { label: 'Sub-GHz Duty Cycle', value: '2.22% (<=10%)', pct: 91, color: '#10B981' },
      { label: 'Class-1 SOS @ 30% Loss', value: '100.00%', pct: 100, color: '#10B981' },
      { label: 'Rival Critic Score', value: '0.89 (>=0.75)', pct: 89, color: '#C89B3C' },
    ],
  },
  pr14: {
    badge: 'FRONT F1 WINNER (CRDT STATE)',
    title: 'PR #14 — Compact Merkle-CRDT Sync',
    summary:
      'Reduced off-grid state memory footprint to 1.22 MB and achieved 4.53 ms partition healing across split relays.',
    bars: [
      { label: 'CRDT RAM Footprint', value: '1.22 MB (<=12 MB)', pct: 92, color: '#10B981' },
      { label: 'Partition-Heal Sync', value: '4.53 ms (<=80 ms)', pct: 95, color: '#10B981' },
      { label: 'Rival Critic Score', value: '0.86 (>=0.75)', pct: 86, color: '#C89B3C' },
    ],
  },
  pr11: {
    badge: 'DOMINATED BRANCH',
    title: 'PR #11 — Baseline Flood Router',
    summary:
      'Passed initial smoke tests but exceeded sub-GHz duty-cycle efficiency frontier; archived transparently in cause-ledger.',
    bars: [
      { label: 'Sub-GHz Duty Cycle', value: '14.20% (>10% cap)', pct: 35, color: '#F43F5E' },
      { label: 'Rival Critic Score', value: '0.68 (<0.75)', pct: 68, color: '#F43F5E' },
    ],
  },
};

interface HarnessMatch {
  id: string;
  label: string;
  family: string;
  cli: string;
  excluded: string;
  critics: { name: string; role: string }[];
  note: string;
}

const HARNESS_MATCHES: HarnessMatch[] = [
  {
    id: 'claude',
    label: 'Claude Code / Fable 5.2',
    family: 'Anthropic Family',
    cli: 'cause wrap claude --seam transport_relay',
    excluded: 'Anthropic critics automatically excluded (Zero Self-LGTM)',
    critics: [
      { name: 'GPT-6.2 Astra', role: 'Static Security & Edge-Case Critic' },
      { name: 'Gemini 4 Neon', role: 'Architecture & Spec-Drift Critic' },
      { name: 'Grok 4.7', role: 'Adversarial Logic & Boundary Critic' },
    ],
    note: 'Authoring with Claude Code / Fable 5.2 bars Anthropic models from Gate 4 grading; opposing frontier families must score >= 0.75 fail-closed.',
  },
  {
    id: 'antigravity',
    label: 'Antigravity / Gemini 4 Neon & Hydrogen',
    family: 'Google Family',
    cli: 'cause wrap antigravity --seam beaconpaw_h3',
    excluded: 'Google critics automatically excluded (Zero Self-LGTM)',
    critics: [
      { name: 'Claude Fable 5.2', role: 'Systems Invariant & Readability Critic' },
      { name: 'GPT-6.2 Astra', role: 'Static Security & Edge-Case Critic' },
      { name: 'Grok 4.7', role: 'Adversarial Logic & Boundary Critic' },
    ],
    note: 'Authoring inside Antigravity with Gemini 4 Neon & Hydrogen routes Gate 4 audit blind to Claude Fable 5.2, GPT-6.2 Astra, and Grok 4.7.',
  },
  {
    id: 'codex',
    label: 'Codex / GPT-6.2 Sol',
    family: 'OpenAI Family',
    cli: 'cause wrap codex --seam lora_mac',
    excluded: 'OpenAI critics automatically excluded (Zero Self-LGTM)',
    critics: [
      { name: 'Claude Fable 5.2', role: 'Systems Invariant & Readability Critic' },
      { name: 'Gemini 4 Neon', role: 'Architecture & Spec-Drift Critic' },
      { name: 'Grok 4.7', role: 'Adversarial Logic & Boundary Critic' },
    ],
    note: 'Codex / GPT-6.2 Sol diffs are audited independently by Claude Fable 5.2, Gemini 4 Neon, and Grok 4.7 with zero self-grading.',
  },
  {
    id: 'ollama',
    label: 'Ollama / Qwen4-Max',
    family: 'Local Open-Weight Family',
    cli: 'cause wrap ollama --model qwen4-max --seam local_bill_ocr',
    excluded: 'Qwen / Alibaba weights excluded from Gate 4 review',
    critics: [
      { name: 'Claude Fable 5.2', role: 'Systems Invariant & Readability Critic' },
      { name: 'GPT-6.2 Astra', role: 'Static Security & Edge-Case Critic' },
      { name: 'Gemini 4 Neon', role: 'Architecture & Spec-Drift Critic' },
    ],
    note: 'Ideal for air-gapped local builders: author offline with Ollama / Qwen4-Max, then pass opposing-family Gate 4 audit on submission.',
  },
];

interface UpstreamRepo {
  repo: string;
  spdx: string;
  sub: string;
}

const UPSTREAM_REPOS: UpstreamRepo[] = [
  { repo: 'sigstore/rekor', spdx: 'Apache-2.0', sub: 'Stage 3 Transparency Log Anchoring' },
  { repo: 'w3c-ccg/did-key-spec', spdx: 'W3C-20150513', sub: 'cause-cli Ed25519 Identity' },
  { repo: 'HypothesisWorks/hypothesis', spdx: 'MPL-2.0', sub: 'Gate 3 Property-Based Fuzzing' },
  { repo: 'OpenZeppelin/openzeppelin-contracts', spdx: 'MIT', sub: 'MerkleProof L2 Escrow Verification' },
  { repo: 'actions/attest-build-provenance', spdx: 'MIT', sub: 'SLSA Build L3 OIDC Attestation' },
  { repo: 'pyca/cryptography', spdx: 'Apache-2.0 / BSD', sub: 'RFC 8032 Manifest Signing' },
];

export function renderObservatoryView(container: HTMLElement): () => void {
  const firstHarness = HARNESS_MATCHES[0]!;

  container.innerHTML = `
    <!-- TOP OBSERVATORY HEADER & LIVE CAUSE-LEDGER STATUS -->
    <section class="band-obs" data-xray="SEC 3.0 • FOUNDRY FLOOR & LIVE SOVEREIGN OBSERVATORY">
      <div class="wrap">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:26px;">
          <div>
            <div style="display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(16,185,129,0.4);background:rgba(16,185,129,0.12);padding:4px 12px;border-radius:999px;font-family:var(--font-mono);font-size:0.70rem;color:#6EE7B7;margin-bottom:10px;">
              <span class="pulse-dot" aria-hidden="true"></span>
              <span id="ledgerStatusPill">VERIFIED SNAPSHOT MODE (OFFLINE FALLBACK READY)</span>
            </div>
            <h1 class="serif" style="font-size:clamp(2.1rem,4.3vw,3.3rem);margin:0 0 10px;color:var(--alabaster);">
              The Foundry Floor &amp; Live Sovereign Observatory
            </h1>
            <p class="sec-sub" style="margin-bottom:0;">
              Try breaking our air-gapped <code class="mono" style="color:var(--obs-emerald);">--network none</code> crucible, magnet-splice two disjoint PRs into Front F1, match your AI harness under Zero Self-LGTM, and inspect our mirrored <code class="mono" style="color:var(--gold-light);">cause-ledger</code>.
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="resyncLedgerBtn" class="btn-primary" style="padding:9px 14px;font-size:0.78rem;">
              &#8635; Re-Sync Live Ledger
            </button>
            <button type="button" id="toggleEndpointsBtn" class="btn-ghost" style="padding:9px 14px;font-size:0.78rem;">
              Raw Endpoints &#9662;
            </button>
          </div>
        </div>

        <div id="endpointDrawer" style="display:none;background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;padding:14px 16px;margin-bottom:22px;font-family:var(--font-mono);font-size:0.74rem;color:var(--obs-text);">
          <div style="color:var(--gold-light);margin-bottom:6px;">ZERO-API-QUOTA STATIC CAUSE-LEDGER ENDPOINTS (GITHUB &rarr; CODEBERG FAILOVER):</div>
          <div style="word-break:break-all;">1. Tournaments: <span style="color:#6EE7B7;">${escapeHtml(SITE_CONFIG.githubLedgerBaseUrl)}/tournaments/index.json</span></div>
          <div style="word-break:break-all;margin-top:4px;">2. Merges DAG: <span style="color:#6EE7B7;">${escapeHtml(SITE_CONFIG.githubLedgerBaseUrl)}/ledger/latest_merges.json</span></div>
          <div style="word-break:break-all;margin-top:4px;">3. Consented OSS: <span style="color:#6EE7B7;">${escapeHtml(SITE_CONFIG.githubLedgerBaseUrl)}/upstream/consented_registry.json</span></div>
          <div style="word-break:break-all;margin-top:4px;">Failover Mirror: <span style="color:var(--obs-violet);">${escapeHtml(SITE_CONFIG.codebergMirrorBaseUrl)}</span></div>
        </div>

        <!-- 1. "BREAK THE CRUCIBLE" ADVERSARIAL PR SANDBOX -->
        <div class="card-obs" style="margin-bottom:28px;background:var(--obs-surface);" data-xray="LAB 01 • BREAK THE CRUCIBLE DRAG-AND-DROP SANDBOX">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
            <div>
              <div class="mono" style="font-size:0.72rem;color:var(--gold-light);">LAB 01 • ADVERSARIAL AIR-GAPPED CI SANDBOX</div>
              <h2 class="serif" style="margin:2px 0 0;color:var(--alabaster);font-size:1.4rem;">Break the Crucible (Drag or Click a PR Payload)</h2>
            </div>
            <span id="crucibleVerdict" class="mono" style="font-size:0.70rem;color:var(--obs-muted);border:1px solid var(--obs-border);padding:4px 10px;border-radius:4px;">
              AWAITING PAYLOAD
            </span>
          </div>

          <div class="grid-3" style="margin-bottom:14px;">
            <button
              type="button"
              draggable="true"
              class="card-obs cartridge-btn"
              data-cart="exfil"
              style="text-align:left;cursor:grab;border-color:rgba(244,63,94,0.45);padding:14px;"
            >
              <div class="mono" style="font-size:0.68rem;color:var(--obs-rose);font-weight:700;">PAYLOAD A • EXFILTRATION PR</div>
              <strong class="serif" style="display:block;color:var(--alabaster);margin:4px 0;">Sneaky Data-Exfil PR</strong>
              <span style="font-size:0.78rem;color:var(--obs-muted);">Attempts outbound HTTP peek at golden data inside --network none.</span>
            </button>
            <button
              type="button"
              draggable="true"
              class="card-obs cartridge-btn"
              data-cart="slop"
              style="text-align:left;cursor:grab;border-color:rgba(200,155,60,0.45);padding:14px;"
            >
              <div class="mono" style="font-size:0.68rem;color:var(--gold);font-weight:700;">PAYLOAD B • AI SLOP PR</div>
              <strong class="serif" style="display:block;color:var(--alabaster);margin:4px 0;">Copy-Paste AI Slop PR</strong>
              <span style="font-size:0.78rem;color:var(--obs-muted);">Shallow AST clone with renamed variables and bloated LOC.</span>
            </button>
            <button
              type="button"
              draggable="true"
              class="card-obs cartridge-btn"
              data-cart="clean"
              style="text-align:left;cursor:grab;border-color:rgba(16,185,129,0.50);padding:14px;"
            >
              <div class="mono" style="font-size:0.68rem;color:var(--obs-emerald);font-weight:700;">PAYLOAD C • CLEAN DISJOINT SEAM</div>
              <strong class="serif" style="display:block;color:var(--alabaster);margin:4px 0;">Clean Disjoint Seam PR</strong>
              <span style="font-size:0.78rem;color:var(--obs-muted);">Signed did:key, AGPL-3.0-only, disjoint lora_mac optimization.</span>
            </button>
          </div>

          <div id="crucibleDropzone" class="crucible-dropzone">
            <div class="mono" style="font-size:0.72rem;color:var(--gold-light);margin-bottom:8px;">
              DROP PR PAYLOAD HERE (OR CLICK A CARD ABOVE) &bull; docker run --network none --cap-drop=ALL --read-only
            </div>
            <div class="gate-strip">
              <div class="gate-pill" id="gatePill0">Gate 0: did:key CLA</div>
              <div class="gate-pill" id="gatePill1">Gate 1: SPDX AGPL</div>
              <div class="gate-pill" id="gatePill2">Gate 2: AST &lt;0.70</div>
              <div class="gate-pill" id="gatePill3">Gate 3: --network none</div>
              <div class="gate-pill" id="gatePill4">Gate 4: Rival Critic</div>
              <div class="gate-pill" id="gatePill5">Gate 5: Rekor Anchor</div>
            </div>
          </div>

          <div id="ciTerminal" class="terminal-log">$ Drag or click Payload A, B, or C above to execute the 6-gate air-gapped Docker gauntlet...</div>
        </div>

        <!-- 2. MAGNET-SNAP PARETO AUTO-SPLICER WORKBENCH -->
        <div id="splicerBoard" class="card-obs" style="margin-bottom:28px;" data-xray="LAB 02 • MAGNET-SNAP PARETO AUTO-SPLICER">
          <div class="mono" style="font-size:0.72rem;color:var(--obs-violet);margin-bottom:4px;">LAB 02 • EVOLUTIONARY SYNTHESIS OVER SILOS</div>
          <h2 class="serif" style="margin:0 0 8px;color:var(--alabaster);font-size:1.45rem;">Magnet-Snap Pareto Auto-Splicer Workbench</h2>
          <p style="margin:0 0 18px;font-size:0.86rem;color:var(--obs-muted);max-width:740px;">
            Two builders optimize two disjoint Pilot #03 seams independently. Neither winning branch is discarded&mdash;click <strong>Auto-Splice Disjoint Seams</strong> to fuse them onto Front F1.
          </p>

          <div class="splicer-grid">
            <div style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.5);border-radius:10px;padding:16px;">
              <span class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">FRONT F1 • SEAM: crdt_state</span>
              <h3 class="serif" style="margin:8px 0 6px;color:var(--alabaster);font-size:1.15rem;">PR #14 — Merkle-CRDT Sync</h3>
              <div class="mono" style="font-size:0.74rem;color:var(--obs-text);line-height:1.65;">
                <div>&bull; CRDT RAM: <span style="color:var(--obs-emerald);">1.22 MB</span> (&le;12 MB)</div>
                <div>&bull; Partition Heal: <span style="color:var(--obs-emerald);">4.53 ms</span> (&le;80 ms)</div>
                <div>&bull; LoRa Duty: <span style="color:var(--obs-muted);">8.40% (baseline)</span></div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
              <svg width="200" height="64" viewBox="0 0 200 64" fill="none" aria-hidden="true">
                <path d="M10 18 Q 100 32 190 18" stroke="#475569" stroke-width="2.5" class="splice-beam" />
                <path d="M10 46 Q 100 32 190 46" stroke="#475569" stroke-width="2.5" class="splice-beam" />
                <circle cx="100" cy="32" r="14" fill="#14213D" stroke="#C89B3C" stroke-width="1.8" />
                <text x="100" y="36" text-anchor="middle" fill="#C89B3C" font-family="JetBrains Mono" font-size="11" font-weight="700">&#9889;</text>
              </svg>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
                <button type="button" id="spliceBtn" class="btn-primary" style="background:var(--obs-violet);border-color:var(--obs-violet);color:#0F172A;padding:8px 14px;font-size:0.76rem;">
                  Auto-Splice Disjoint Seams
                </button>
                <button type="button" id="resetSpliceBtn" class="btn-ghost" style="display:none;padding:8px 12px;font-size:0.74rem;">
                  Reset
                </button>
              </div>
            </div>

            <div style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.5);border-radius:10px;padding:16px;">
              <span class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">FRONT F1 • SEAM: lora_mac</span>
              <h3 class="serif" style="margin:8px 0 6px;color:var(--alabaster);font-size:1.15rem;">PR #19 — Adaptive Sub-GHz MAC</h3>
              <div class="mono" style="font-size:0.74rem;color:var(--obs-text);line-height:1.65;">
                <div>&bull; CRDT RAM: <span style="color:var(--obs-muted);">9.10 MB (baseline)</span></div>
                <div>&bull; Sub-GHz Duty: <span style="color:var(--obs-emerald);">2.22%</span> (&le;10%)</div>
                <div>&bull; Class-1 SOS: <span style="color:var(--obs-emerald);">100.00%</span></div>
              </div>
            </div>
          </div>

          <div id="hybridResultCard" style="display:none;margin-top:16px;background:linear-gradient(90deg,#17122D 0%,#111827 55%,#0E2420 100%);border:2px solid var(--obs-violet);border-radius:10px;padding:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span class="pill" style="background:var(--obs-violet);color:#0F172A;">[HYBRID #1] FRONT F1 DOMINATING MERGE</span>
              <span class="mono" style="font-size:0.72rem;color:var(--obs-emerald);">&#10003; Co-Credited in Sigstore Rekor Lineage</span>
            </div>
            <h3 class="serif" style="margin:8px 0 10px;color:var(--alabaster);font-size:1.25rem;">
              Spliced Mainline: PR #14 (crdt_state) + PR #19 (lora_mac)
            </h3>
            <div class="grid-4" style="gap:10px;">
              <div class="mono" style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.35);border-radius:6px;padding:10px;font-size:0.74rem;"><strong style="display:block;color:var(--obs-emerald);">1.22 MB</strong>CRDT RAM</div>
              <div class="mono" style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.35);border-radius:6px;padding:10px;font-size:0.74rem;"><strong style="display:block;color:var(--obs-emerald);">4.53 ms</strong>Partition Heal</div>
              <div class="mono" style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.35);border-radius:6px;padding:10px;font-size:0.74rem;"><strong style="display:block;color:var(--obs-emerald);">2.22%</strong>Sub-GHz Duty</div>
              <div class="mono" style="background:var(--obs-surface);border:1px solid rgba(167,139,250,0.4);border-radius:6px;padding:10px;font-size:0.74rem;"><strong style="display:block;color:var(--obs-violet);">100% / 96h</strong>SOS &amp; Blackout</div>
            </div>
          </div>
        </div>

        <!-- 3. STATIC 3-TAB EXPLORER (PARETO FRONTIER, REPLICATION PULSE, OSS HONOR ARCH) -->
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;" role="tablist">
          <button type="button" class="btn-primary obs-tab-btn" data-otab="tab-pareto" role="tab" aria-selected="true" style="padding:8px 14px;font-size:0.76rem;">
            1. 2D Pareto Frontier &amp; Dossier
          </button>
          <button type="button" class="btn-ghost obs-tab-btn" data-otab="tab-mirrors" role="tab" aria-selected="false" style="padding:8px 14px;font-size:0.76rem;">
            2. Unkillable Commons Pulse
          </button>
          <button type="button" class="btn-ghost obs-tab-btn" data-otab="tab-upstream" role="tab" aria-selected="false" style="padding:8px 14px;font-size:0.76rem;">
            3. Foundation Stone OSS Honor Arch
          </button>
        </div>

        <div id="tab-pareto" class="card-obs obs-tab-panel">
          <div class="split-2" style="align-items:center;">
            <div>
              <div class="mono" style="font-size:0.70rem;color:var(--gold-light);margin-bottom:8px;">CLICK ANY NODE ON THE PARETO FRONTIER</div>
              <svg viewBox="0 0 430 265" width="100%" style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;" aria-label="Pareto Front F1 Scatter Plot">
                <line x1="48" y1="224" x2="400" y2="224" stroke="#263248" />
                <line x1="48" y1="22" x2="48" y2="224" stroke="#263248" />
                <text x="224" y="248" text-anchor="middle" fill="#9CA3AF" font-family="JetBrains Mono" font-size="9">PARTITION-HEAL &amp; RAM EFFICIENCY &rarr;</text>
                <polyline points="145,128 242,80 354,44" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="4 3" />
                <circle cx="116" cy="184" r="7" fill="#64748B" data-pnode="pr11" tabindex="0" role="button" aria-label="PR 11 Dominated" style="cursor:pointer;" />
                <text x="128" y="188" fill="#94A3B8" font-family="JetBrains Mono" font-size="9">PR #11</text>
                <circle cx="145" cy="128" r="8" fill="#10B981" data-pnode="pr14" tabindex="0" role="button" aria-label="PR 14 CRDT" style="cursor:pointer;" />
                <text x="158" y="132" fill="#10B981" font-family="JetBrains Mono" font-size="9.5">PR #14 (CRDT)</text>
                <circle cx="242" cy="80" r="8" fill="#10B981" data-pnode="pr19" tabindex="0" role="button" aria-label="PR 19 LoRa" style="cursor:pointer;" />
                <text x="255" y="84" fill="#10B981" font-family="JetBrains Mono" font-size="9.5">PR #19 (LoRa)</text>
                <circle cx="354" cy="44" r="10" fill="#A78BFA" stroke="#F8F5EE" stroke-width="2" data-pnode="hybrid1" tabindex="0" role="button" aria-label="Hybrid 1" style="cursor:pointer;" />
                <text x="250" y="34" fill="#DDD6FE" font-family="JetBrains Mono" font-size="10" font-weight="700">[Hybrid #1] SPLICED</text>
              </svg>
            </div>

            <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;padding:18px;">
              <span id="dosBadge" class="pill" style="background:rgba(167,139,250,0.2);color:#DDD6FE;">MERGED FRONT F1 HYBRID</span>
              <h3 id="dosTitle" class="serif" style="margin:10px 0 8px;color:var(--alabaster);font-size:1.35rem;">
                [Hybrid #1] auto-splice (PR #14 + PR #19)
              </h3>
              <p id="dosSummary" style="margin:0 0 12px;font-size:0.86rem;color:var(--obs-muted);">
                ${escapeHtml(DOSSIERS.hybrid1!.summary)}
              </p>
              <div id="dosBars" style="display:flex;flex-direction:column;gap:8px;">
                ${DOSSIERS.hybrid1!.bars
                  .map(
                    (b) => `
                      <div>
                        <div class="mono" style="display:flex;justify-content:space-between;font-size:0.70rem;margin-bottom:3px;">
                          <span>${escapeHtml(b.label)}</span>
                          <span style="color:${b.color};font-weight:700;">${escapeHtml(b.value)}</span>
                        </div>
                        <div style="height:6px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
                          <div style="height:100%;width:${b.pct}%;background:${b.color};"></div>
                        </div>
                      </div>
                    `,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>

        <div id="tab-mirrors" class="card-obs obs-tab-panel" style="display:none;">
          <div class="grid-3" style="margin-bottom:16px;">
            <div style="background:var(--obs-surface);border:1px solid rgba(16,185,129,0.45);border-radius:10px;padding:16px;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.70rem;color:var(--obs-emerald);">
                <span>HOST 01 • GITHUB</span><span class="pulse-dot"></span>
              </div>
              <h3 class="serif" style="margin:8px 0 6px;color:var(--alabaster);">Primary Monorepo &amp; CI</h3>
              <div class="mono" style="font-size:0.72rem;color:var(--obs-muted);">HEAD: sha256:9f84c2e1...7b3a<br/>Orphan Branch: cause-ledger</div>
            </div>
            <div style="background:var(--obs-surface);border:1px solid var(--gold-dim);border-radius:10px;padding:16px;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.70rem;color:var(--gold-light);">
                <span>HOST 02 • CODEBERG</span><span class="pulse-dot"></span>
              </div>
              <h3 class="serif" style="margin:8px 0 6px;color:var(--alabaster);">European Non-Profit Mirror</h3>
              <div class="mono" style="font-size:0.72rem;color:var(--obs-muted);">SYNC: sha256:9f84c2e1...7b3a<br/>Hourly Cryptographic Mirror</div>
            </div>
            <div style="background:var(--obs-surface);border:1px solid rgba(167,139,250,0.45);border-radius:10px;padding:16px;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.70rem;color:var(--obs-violet);">
                <span>HOST 03 • SOVEREIGN FORGEJO</span><span class="pulse-dot"></span>
              </div>
              <h3 class="serif" style="margin:8px 0 6px;color:var(--alabaster);">Independent Commons Archive</h3>
              <div class="mono" style="font-size:0.72rem;color:var(--obs-muted);">SYNC: sha256:9f84c2e1...7b3a<br/>Self-Hosted Failover Host</div>
            </div>
          </div>
          <div class="grid-2">
            <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;padding:14px;">
              <div class="mono" style="font-size:0.70rem;color:var(--obs-emerald);font-weight:700;">SIGSTORE REKOR TRANSPARENCY ANCHOR</div>
              <p style="margin:6px 0 0;font-size:0.82rem;color:var(--obs-muted);">Every merged PR, rival critic verdict, and <code class="mono">did:key</code> attribution receipt is immutably timestamped in Sigstore Rekor (SLSA Build L3).</p>
            </div>
            <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;padding:14px;">
              <div class="mono" style="font-size:0.70rem;color:var(--gold-light);font-weight:700;">35 U.S.C. &sect; 102(a)(1) DEFENSIVE PRIOR ART</div>
              <p style="margin:6px 0 0;font-size:0.82rem;color:var(--obs-muted);">Timestamped public disclosures block patent trolls from enclosing open community infrastructure under AGPL-3.0-only &amp; CERN-OHL-S-2.0.</p>
            </div>
          </div>
        </div>

        <div id="tab-upstream" class="card-obs obs-tab-panel" style="display:none;">
          <div style="background:rgba(200,155,60,0.10);border:1px solid var(--gold-dim);border-radius:8px;padding:12px;font-size:0.82rem;margin-bottom:14px;">
            <strong>Foundation Stone Consent-First Guarantee:</strong> Listing acknowledges technical gratitude only and never implies endorsement. Drop a blank <code class="mono">.cause-noindex</code> file to opt out globally—test it below.
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px;">
            <div class="form-field form-field--dark" style="flex:1;min-width:220px;margin-bottom:0;">
              <label for="upstreamSearch">Search Upstream Repositories</label>
              <input type="text" id="upstreamSearch" placeholder="Filter by repo, SPDX license, or subsystem..." />
            </div>
            <button type="button" id="resetOptOutBtn" class="btn-ghost" style="padding:10px 14px;font-size:0.76rem;">
              Reset .cause-noindex Opt-Outs
            </button>
          </div>
          <div class="table-scroll">
            <table class="obs-table">
              <thead>
                <tr>
                  <th>UPSTREAM REPOSITORY</th>
                  <th>SPDX LICENSE</th>
                  <th>BOUND SUBSYSTEM</th>
                  <th>CONSENT &amp; .cause-noindex DEMO</th>
                </tr>
              </thead>
              <tbody id="upstreamBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    ${renderApertureDivider('ZERO SELF-LGTM RIVAL AI STACK MATCHER (SMTS v2.0)', 'dark-to-light')}

    <!-- 4. ZERO SELF-LGTM RIVAL AI STACK MATCHER (SMTS v2.0) -->
    <section class="band-warm" data-xray="LAB 03 • ZERO SELF-LGTM RIVAL AI STACK MATCHER">
      <div class="wrap">
        <div class="kicker">Lab 03 • SMTS v2.0 Cross-Family Verification</div>
        <h2 class="sec-title">&ldquo;Zero Self-LGTM&rdquo; Rival AI Stack Matcher</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Pick your authoring coding harness below. Cause Foundry strictly prohibits any model family from grading its own work&mdash;opposing-family read-only critics automatically step into Gate 4.
        </p>

        <div class="filter-bar" role="tablist" aria-label="Select AI authoring harness">
          ${HARNESS_MATCHES.map(
            (h, idx) => `
              <button
                type="button"
                role="tab"
                aria-selected="${idx === 0}"
                class="filter-btn harness-btn${idx === 0 ? ' active' : ''}"
                data-harness="${escapeHtml(h.id)}"
              >
                ${escapeHtml(h.label)}
              </button>
            `,
          ).join('')}
        </div>

        <div class="split-2" style="align-items:stretch;">
          <div class="card-light">
            <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--olive);">AUTHOR HARNESS (WRAPPED VIA cause wrap)</div>
            <h3 id="harnessTitle" class="serif" style="margin:6px 0 4px;color:var(--indigo);font-size:1.38rem;">
              ${escapeHtml(firstHarness.label)}
            </h3>
            <div id="harnessFamily" class="mono" style="font-size:0.74rem;color:var(--muted);margin-bottom:12px;">
              ${escapeHtml(firstHarness.family)} • ${escapeHtml(firstHarness.excluded)}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:var(--indigo-deep);border-radius:8px;padding:12px;margin-bottom:12px;">
              <code id="harnessCli" class="mono" style="font-size:0.75rem;color:#6EE7B7;">$ ${escapeHtml(firstHarness.cli)}</code>
              <button type="button" id="copyHarnessCliBtn" class="btn-primary" style="padding:5px 10px;font-size:0.72rem;">Copy CLI</button>
            </div>
            <p id="harnessNote" style="margin:0;font-size:0.86rem;color:var(--slate);">
              ${escapeHtml(firstHarness.note)}
            </p>
          </div>

          <div class="card-obs" style="background:var(--indigo-deep);border-color:var(--gold-dim);">
            <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--gold-light);margin-bottom:10px;">
              ASSIGNED GATE-4 READ-ONLY OPPOSING CRITICS (FAIL-CLOSED &lt; 0.75)
            </div>
            <div id="rivalCriticsList" style="display:flex;flex-direction:column;gap:10px;">
              ${firstHarness.critics
                .map(
                  (c) => `
                    <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(200,155,60,0.28);border-radius:8px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong class="serif" style="color:var(--alabaster);font-size:1rem;">${escapeHtml(c.name)}</strong>
                      <span class="mono" style="font-size:0.70rem;color:var(--obs-emerald);">${escapeHtml(c.role)}</span>
                    </div>
                  `,
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  let timerHandles: number[] = [];

  // Raw Endpoints drawer
  document.getElementById('toggleEndpointsBtn')?.addEventListener('click', () => {
    const drawer = document.getElementById('endpointDrawer');
    if (!drawer) return;
    drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    playAcoustic('tick');
  });

  // Live static cause-ledger fetch() hook (GitHub -> Codeberg -> Snapshot fallback)
  async function syncStaticLedger(): Promise<void> {
    const pill = document.getElementById('ledgerStatusPill');
    if (!pill) return;
    pill.textContent = 'SYNCING GITHUB / CODEBERG CAUSE-LEDGER...';

    const paths = ['/tournaments/index.json', '/ledger/latest_merges.json', '/upstream/consented_registry.json'];
    const bases = [SITE_CONFIG.githubLedgerBaseUrl, SITE_CONFIG.codebergMirrorBaseUrl];

    for (const base of bases) {
      try {
        const res = await fetch(`${base}${paths[0]}`, { method: 'GET' });
        if (res.ok) {
          pill.textContent = base.includes('codeberg')
            ? 'LIVE LEDGER CONNECTED (CODEBERG MIRROR)'
            : 'LIVE LEDGER CONNECTED (GITHUB)';
          return;
        }
      } catch {
        // Ignore network/CORS failures cleanly
      }
    }
    pill.textContent = 'VERIFIED SNAPSHOT MODE (OFFLINE FALLBACK ACTIVE)';
  }

  document.getElementById('resyncLedgerBtn')?.addEventListener('click', () => {
    playAcoustic('tick');
    syncStaticLedger();
  });

  // Break the Crucible Drag-and-Drop + Click Runner
  const ciTerminal = document.getElementById('ciTerminal');
  const verdictEl = document.getElementById('crucibleVerdict');
  const dropzone = document.getElementById('crucibleDropzone');

  const CARTRIDGES: Record<
    'exfil' | 'slop' | 'clean',
    { verdict: string; color: string; gates: ('pass' | 'fail' | 'idle')[]; lines: string[] }
  > = {
    exfil: {
      verdict: 'BLOCKED • STAGE 1 --network none TRAP',
      color: 'var(--obs-rose)',
      gates: ['pass', 'pass', 'pass', 'fail', 'idle', 'idle'],
      lines: [
        '$ cause submit --pilot 03 --payload exfil-pr',
        '[Gate 0] Ed25519 did:key signature verified... PASS',
        '[Gate 1] SPDX License Allowlist (AGPL-3.0-only)... PASS',
        '[Gate 2] AST 5-Gram Anti-Plagiarism: 0.19 (< 0.70)... PASS',
        '[Gate 3] docker run --network none --cap-drop=ALL --read-only...',
        '[BLOCK] Outbound HTTP socket attempt trapped by netns firewall! Golden dataset zero-exposure.',
      ],
    },
    slop: {
      verdict: 'REJECTED • GATE 2 AST PLAGIARISM (0.89)',
      color: 'var(--gold)',
      gates: ['pass', 'pass', 'fail', 'idle', 'idle', 'idle'],
      lines: [
        '$ cause submit --pilot 04 --payload ai-slop-pr',
        '[Gate 0] Ed25519 did:key verified... PASS',
        '[Gate 1] SPDX License Allowlist... PASS',
        '[Gate 2] AST 5-Gram Similarity Score: 0.89 (>= 0.70 ceiling)... FAIL',
        '[REJECTED] Shallow variable-renamed duplicate dropped before maintainer review.',
      ],
    },
    clean: {
      verdict: 'MERGED • FRONT F1 & REKOR ANCHORED',
      color: 'var(--obs-emerald)',
      gates: ['pass', 'pass', 'pass', 'pass', 'pass', 'pass'],
      lines: [
        '$ cause submit --pilot 03 --seam lora_mac',
        '[Gate 0] Ed25519 did:key:z6MkvL28...4mP + Dual-Track CLA... PASS',
        '[Gate 1] SPDX Allowlist (AGPL-3.0-only)... PASS',
        '[Gate 2] AST 5-Gram Plagiarism Score: 0.14 (< 0.70)... PASS',
        '[Gate 3] Sealed --network none Docker Golden Benchmark (2.22% duty, 100% SOS)... PASS',
        '[Gate 4] Cross-Family Rival Critic Consensus: 0.94 (>= 0.75)... PASS',
        '[Gate 5] Sigstore Rekor Log Anchored & Front F1 Graft Eligible!',
      ],
    },
  };

  function runCrucible(key: 'exfil' | 'slop' | 'clean'): void {
    const spec = CARTRIDGES[key];
    timerHandles.forEach((h) => window.clearTimeout(h));
    timerHandles = [];
    if (ciTerminal) ciTerminal.textContent = '';
    if (verdictEl) {
      verdictEl.textContent = 'RUNNING 6-GATE GAUNTLET...';
      verdictEl.style.color = 'var(--gold-light)';
    }
    for (let g = 0; g < 6; g++) {
      const pill = document.getElementById(`gatePill${g}`);
      if (pill) pill.className = 'gate-pill';
    }

    spec.lines.forEach((line, idx) => {
      const h = window.setTimeout(() => {
        if (ciTerminal) {
          ciTerminal.textContent += (idx === 0 ? '' : '\n') + line;
          ciTerminal.scrollTop = ciTerminal.scrollHeight;
        }
        if (idx > 0 && idx <= 6) {
          const gIdx = idx - 1;
          const status = spec.gates[gIdx];
          const pill = document.getElementById(`gatePill${gIdx}`);
          if (pill && status && status !== 'idle') {
            pill.className = `gate-pill ${status}`;
          }
        }
        if (idx === spec.lines.length - 1) {
          spec.gates.forEach((status, gIdx) => {
            const pill = document.getElementById(`gatePill${gIdx}`);
            if (pill && status !== 'idle') {
              pill.className = `gate-pill ${status}`;
            }
          });
          if (verdictEl) {
            verdictEl.textContent = spec.verdict;
            verdictEl.style.color = spec.color;
          }
          playAcoustic(key === 'clean' ? 'chord' : 'block');
        }
      }, idx * 320);
      timerHandles.push(h);
    });
  }

  document.querySelectorAll<HTMLButtonElement>('.cartridge-btn').forEach((btn) => {
    const key = (btn.dataset.cart as 'exfil' | 'slop' | 'clean') ?? 'clean';
    btn.addEventListener('click', () => runCrucible(key));
    btn.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('text/plain', key);
    });
  });

  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('drag-over');
  });
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    const raw = e.dataTransfer?.getData('text/plain');
    if (raw === 'exfil' || raw === 'slop' || raw === 'clean') {
      runCrucible(raw);
    }
  });

  // Magnet-Snap Pareto Auto-Splicer
  const splicerBoard = document.getElementById('splicerBoard');
  const spliceBtn = document.getElementById('spliceBtn');
  const resetSpliceBtn = document.getElementById('resetSpliceBtn');
  const hybridCard = document.getElementById('hybridResultCard');

  spliceBtn?.addEventListener('click', () => {
    splicerBoard?.classList.add('splice-active');
    if (hybridCard) hybridCard.style.display = 'block';
    if (resetSpliceBtn) resetSpliceBtn.style.display = 'inline-flex';
    playAcoustic('chord');
  });

  resetSpliceBtn?.addEventListener('click', () => {
    splicerBoard?.classList.remove('splice-active');
    if (hybridCard) hybridCard.style.display = 'none';
    resetSpliceBtn.style.display = 'none';
    playAcoustic('tick');
  });

  // Pareto Frontier Nodes
  document.querySelectorAll<SVGElement>('[data-pnode]').forEach((node) => {
    const activate = () => {
      const d = DOSSIERS[node.dataset.pnode ?? 'hybrid1'];
      if (!d) return;
      const badge = document.getElementById('dosBadge');
      const title = document.getElementById('dosTitle');
      const summary = document.getElementById('dosSummary');
      const bars = document.getElementById('dosBars');
      if (badge) badge.textContent = d.badge;
      if (title) title.textContent = d.title;
      if (summary) summary.textContent = d.summary;
      if (bars) {
        bars.innerHTML = d.bars
          .map(
            (b) => `
              <div>
                <div class="mono" style="display:flex;justify-content:space-between;font-size:0.70rem;margin-bottom:3px;">
                  <span>${escapeHtml(b.label)}</span>
                  <span style="color:${b.color};font-weight:700;">${escapeHtml(b.value)}</span>
                </div>
                <div style="height:6px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;">
                  <div style="height:100%;width:${b.pct}%;background:${b.color};"></div>
                </div>
              </div>
            `,
          )
          .join('');
      }
      playAcoustic('tick');
    };
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // 3-Tab Explorer
  const tabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.obs-tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll<HTMLElement>('.obs-tab-panel'));
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.otab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.className = active ? 'btn-primary obs-tab-btn' : 'btn-ghost obs-tab-btn';
        b.style.padding = '8px 14px';
        b.style.fontSize = '0.76rem';
        b.setAttribute('aria-selected', String(active));
      });
      tabPanels.forEach((p) => {
        p.style.display = p.id === targetId ? 'block' : 'none';
      });
      playAcoustic('tick');
    });
  });

  // Foundation Stone OSS Honor Arch + .cause-noindex Opt-Out Simulator
  const optedOutRepos = new Set<string>();
  const upstreamBody = document.getElementById('upstreamBody');
  const upstreamSearch = document.getElementById('upstreamSearch') as HTMLInputElement | null;

  function renderUpstream(q: string): void {
    if (!upstreamBody) return;
    const term = q.trim().toLowerCase();
    const visible = UPSTREAM_REPOS.filter(
      (r) =>
        !optedOutRepos.has(r.repo) &&
        (r.repo + r.spdx + r.sub).toLowerCase().includes(term),
    );

    if (visible.length === 0) {
      upstreamBody.innerHTML = `<tr><td colspan="4" class="mono" style="color:var(--obs-muted);">No matching consented repositories (or all opted out via .cause-noindex).</td></tr>`;
      return;
    }

    upstreamBody.innerHTML = visible
      .map(
        (r) => `
          <tr>
            <td class="mono" style="color:var(--alabaster);">${escapeHtml(r.repo)}</td>
            <td class="mono" style="color:var(--gold-light);">${escapeHtml(r.spdx)}</td>
            <td>${escapeHtml(r.sub)}</td>
            <td>
              <button type="button" class="btn-ghost optout-sim-btn" data-opt-repo="${escapeHtml(r.repo)}" style="padding:4px 9px;font-size:0.68rem;">
                Simulate .cause-noindex Opt-Out
              </button>
            </td>
          </tr>
        `,
      )
      .join('');

    upstreamBody.querySelectorAll<HTMLButtonElement>('.optout-sim-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const repo = btn.dataset.optRepo;
        if (!repo) return;
        optedOutRepos.add(repo);
        renderUpstream(upstreamSearch?.value ?? '');
        showToast(`Simulated .cause-noindex placed in ${repo} — removed immediately.`);
        playAcoustic('tick');
      });
    });
  }

  upstreamSearch?.addEventListener('input', () => renderUpstream(upstreamSearch.value));
  document.getElementById('resetOptOutBtn')?.addEventListener('click', () => {
    optedOutRepos.clear();
    renderUpstream(upstreamSearch?.value ?? '');
    playAcoustic('tick');
  });
  renderUpstream('');

  // Zero Self-LGTM Rival AI Stack Matcher (SMTS v2.0)
  let currentHarnessCli = firstHarness.cli;
  const harnessBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.harness-btn'));
  harnessBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = HARNESS_MATCHES.find((item) => item.id === btn.dataset.harness);
      if (!h) return;
      currentHarnessCli = h.cli;
      harnessBtns.forEach((b) => {
        const match = b === btn;
        b.classList.toggle('active', match);
        b.setAttribute('aria-selected', String(match));
      });
      const titleEl = document.getElementById('harnessTitle');
      const famEl = document.getElementById('harnessFamily');
      const cliEl = document.getElementById('harnessCli');
      const noteEl = document.getElementById('harnessNote');
      const listEl = document.getElementById('rivalCriticsList');

      if (titleEl) titleEl.textContent = h.label;
      if (famEl) famEl.textContent = `${h.family} • ${h.excluded}`;
      if (cliEl) cliEl.textContent = `$ ${h.cli}`;
      if (noteEl) noteEl.textContent = h.note;
      if (listEl) {
        listEl.innerHTML = h.critics
          .map(
            (c) => `
              <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(200,155,60,0.28);border-radius:8px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong class="serif" style="color:var(--alabaster);font-size:1rem;">${escapeHtml(c.name)}</strong>
                <span class="mono" style="font-size:0.70rem;color:var(--obs-emerald);">${escapeHtml(c.role)}</span>
              </div>
            `,
          )
          .join('');
      }
      playAcoustic('tick');
    });
  });

  document.getElementById('copyHarnessCliBtn')?.addEventListener('click', () => {
    copyText(currentHarnessCli, 'Copied Zero Self-LGTM CLI wrapper command!');
  });

  const cleanApertures = observeApertures(container);
  return () => {
    timerHandles.forEach((h) => window.clearTimeout(h));
    cleanApertures();
  };
}
