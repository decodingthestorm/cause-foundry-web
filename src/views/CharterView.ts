import { observeApertures, renderApertureDivider } from '../components/ApertureDivider';
import { renderEmailPair } from '../components/CopyEmailButton';
import { QUARANTINE_LABEL } from '../data/founding';
import { playAcoustic } from '../utils/acoustics';
import { renderCharterFoundation } from './CharterFoundation';
import { escapeHtml } from '../utils/escape';

const SKEPTIC_COUNCIL: Record<string, { role: string; question: string; answer: string }> = {
  counsel: {
    role: 'Illinois Corporate Counsel',
    question:
      'Why won’t a future board quietly gut the 80/15/5 split or close the source?',
    answer:
      'Cause Foundry, Inc. is organized under the Illinois Benefit Corporation Act (805 ILCS 40). Its three mission guardrails (AGPL-3.0-only core, zero data hostage-taking, and the <= 4.0x cost-plus cap) sit in the articles and can only be changed by a 2/3 supermajority, and directors must weigh the stated public benefits in every decision.',
  },
  fda: {
    role: 'FDA & Product Liability Counsel',
    question:
      'Doesn’t publishing AGPL-3.0 medical DSP code trigger FDA “intended use” clinical liability immediately?',
    answer:
      'No. Pilots #01 and #02 are listed only as [Private Bench R&D — Quarantined Pre-Filing per SOP-REG-01] with zero human clinical claims until bench safety validation and filings clear. Healthcare onboarding under Pilot #09 stays strictly non-clinical admin & prior-auth paperwork.',
  },
  pri: {
    role: 'Foundation PRI Underwriter',
    question:
      'Why should a foundation back an escrow before live merges, and what stops fixed-headcount cash burnout?',
    answer:
      'Philanthropic Cause escrows ($50k–$150k) stay in segregated fiat FBO / 501(c)(3) restricted custody with a hard 180-day refund failsafe. M19 (+$12k/mo) and M31 (+$12k/mo) hiring gates are legally frozen unless trailing 3-month Net Op Revenue averages >=$40k and >=$65k.',
  },
  ems: {
    role: 'Hospital / Shelter / EMS Reality Anchor',
    question:
      'Our shelter or EMS crew has zero time for GitHub, crypto jargon, or hospital IT procurement.',
    answer:
      'Frontline Reality Anchors never touch GitHub, crypto, or patient PHI. You spend 15 minutes describing a real shift bottleneck and 15 minutes grading plain-English demos (<=30 min/month total).',
  },
  oss: {
    role: 'Principal Open-Source Maintainer',
    question:
      'Why should builders contribute here instead of getting drowned in AI-generated PR slop?',
    answer:
      'AST 5-gram plagiarism gates (<0.70), air-gapped --network none Docker benchmarks, and cross-family rival AI critics (Zero Self-LGTM >=0.75) reject low-effort AI slop before maintainers ever see a diff.',
  },
};

type RunwayScenario = 'base' | 'unmitigated' | 'covenants';

interface RunwaySeries {
  label: string;
  trough: string;
  crossover: string;
  summary: string;
  stroke: string;
  cashByQuarter: number[]; // M0, M6, M12, M17, M24, M28, M36, M41, M48
}

const QUARTER_MONTHS = [0, 6, 12, 17, 24, 28, 36, 41, 48];

const RUNWAY_SCENARIOS: Record<RunwayScenario, RunwaySeries> = {
  base: {
    label: 'Base Plan (Default)',
    trough: '$128,434 Min Cash (M17) on $650k Seed',
    crossover: 'M28 Operating Break-Even • M41 Full Crossover',
    summary:
      'On the $650,000 Operating Seed, cash troughs cleanly at $128,434 in Month 17, crosses operating break-even at Month 28, and reaches full crossover by Month 41.',
    stroke: '#10B981',
    cashByQuarter: [650000, 420000, 215000, 128434, 240000, 385000, 690000, 910000, 1240000],
  },
  unmitigated: {
    label: 'Timeline Beta — Unmitigated (0.58x Velocity)',
    trough: '-$236,260 Cash Deficit Risk',
    crossover: 'Insolvent Without Revenue-Gated Hiring Covenants',
    summary:
      'Demonstrates how unchecked fixed hiring during 0.58x commercial velocity drives cash down to -$236,260 unless hiring step-ups are legally gated.',
    stroke: '#F43F5E',
    cashByQuarter: [650000, 340000, 75000, -110000, -236260, -195000, -90000, -15000, 65000],
  },
  covenants: {
    label: 'Timeline Beta — Revenue-Gated Covenants Active',
    trough: '+$64,200 Safe Solvency Floor',
    crossover: 'M19 (+$12k/mo) & M31 (+$12k/mo) Gates Frozen Until Earned',
    summary:
      'Binding charter & PRI note covenants freeze M19 (+$12k/mo @ >=$40k/mo Net Op Rev) and M31 (+$12k/mo @ >=$65k/mo) step-ups until earned—staying cash-positive through Month 48 even at 0.58x velocity.',
    stroke: '#C89B3C',
    cashByQuarter: [650000, 395000, 178000, 64200, 118000, 196000, 345000, 470000, 655000],
  },
};

function mapCashToY(cash: number): number {
  // Range: -300,000 (y=215) to +1,300,000 (y=25)
  const clamped = Math.max(-300000, Math.min(1300000, cash));
  return 215 - ((clamped + 300000) / 1600000) * 190;
}

function buildPolylinePoints(cashArr: number[]): string {
  return cashArr
    .map((cash, idx) => {
      const m = QUARTER_MONTHS[idx] ?? 0;
      const x = 44 + (m / 48) * 432;
      const y = mapCashToY(cash);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function interpolateCashAtMonth(series: RunwaySeries, month: number): number {
  for (let i = 0; i < QUARTER_MONTHS.length - 1; i++) {
    const m0 = QUARTER_MONTHS[i]!;
    const m1 = QUARTER_MONTHS[i + 1]!;
    if (month >= m0 && month <= m1) {
      const t = (month - m0) / (m1 - m0);
      const c0 = series.cashByQuarter[i]!;
      const c1 = series.cashByQuarter[i + 1]!;
      return Math.round(c0 + (c1 - c0) * t);
    }
  }
  return series.cashByQuarter[series.cashByQuarter.length - 1] ?? 0;
}

export function renderCharterView(container: HTMLElement): () => void {
  const zeroLineY = mapCashToY(0).toFixed(1);

  container.innerHTML = `
    ${renderCharterFoundation()}

    <!-- 1b. Why Illinois (Not Delaware) Transparency Card -->
    <section class="band-light" id="why-illinois" aria-labelledby="whyIllinoisTitle" data-xray="SEC 4.1B • WHY ILLINOIS (805 ILCS 40 + ART. 2A)">
      <div class="wrap">
        <div class="card-light" style="border-left:4px solid var(--gold);">
          <div class="kicker">Governance Transparency &bull; 805 ILCS 40 + 805 ILCS 5/Art. 2A</div>
          <h2 id="whyIllinoisTitle" class="serif" style="margin:4px 0 12px;color:var(--indigo);font-size:1.55rem;">
            Why Illinois (Not Delaware)
          </h2>
          <ul style="margin:0;padding-left:20px;line-height:1.72;color:var(--slate);font-size:0.95rem;">
            <li>
              <strong>Zero VC sellout trap:</strong> Our charter already forbids venture-capital takeovers, speculative tokens, and paywalls—we have zero reason for venture-finance incorporation theater.
            </li>
            <li>
              <strong>Lean 1-state stewardship:</strong> Remaining domestic in Illinois keeps 5-year state corporate fees near ~$450 instead of $1,900&ndash;$3,800+ in double-state foreign qualification overhead, keeping resources in direct cause delivery.
            </li>
            <li>
              <strong>Stronger public accountability:</strong> Locked under <code class="mono">805 ILCS 40/2.10</code> (two-thirds supermajority anti-sellout lock), <code class="mono">805 ILCS 5/2A.05</code> &amp; <code class="mono">5/6.55</code> (Close Corporation transfer restrictions), and an open <strong>Annual Benefit Report</strong> published publicly on <code class="mono">causefoundrypbc.com</code> within 120 days of fiscal year-end (<code class="mono">805 ILCS 40/5.01</code>) instead of a private out-of-state biennial report.
            </li>
            <li>
              <strong>Clear name note:</strong> Our legal corporate name is <strong>Cause Foundry, Inc.</strong> under Illinois corporate naming law, with <code class="mono">@CauseFoundryPBC</code> and <code class="mono">causefoundrypbc.com</code> as our public handles and domain.
            </li>
          </ul>
        </div>
      </div>
    </section>

    ${renderApertureDivider('80 / 15 / 5 TREASURY & <=4.0x MORAL PRICE CAP', 'light-to-dark')}

    <!-- 2. Interactive 80/15/5 Treasury & <=4.0x Price-Cap Simulator -->
    <section class="band-obs" data-xray="SEC 4.2 • 80/15/5 TREASURY & <=4.0x CAP SIMULATOR">
      <div class="wrap">
        <div class="kicker">Radical Economic Transparency • Deterministic Split</div>
        <h2 class="sec-title">Simulate the 80/15/5 Treasury &amp; &le;4.0&times; Price Ceiling</h2>
        <div class="gold-rule"></div>

        <div class="card-obs" style="margin-bottom:22px;border-color:var(--gold-dim);">
          <div class="split-2" style="align-items:center;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;">
                <span class="mono" style="font-size:0.76rem;color:var(--gold-light);">CAUSE TREASURY INFLOW</span>
                <span id="inflowDisplay" class="serif" style="font-size:2rem;font-weight:700;color:var(--gold);">$150,000</span>
              </div>
              <input type="range" id="inflowSlider" min="10000" max="2000000" step="5000" value="150000" style="width:100%;accent-color:var(--gold);" aria-label="Cause treasury inflow" />
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
                <button type="button" class="btn-ghost treasury-preset" data-val="50000" style="padding:6px 11px;font-size:0.74rem;">$50k Pilot</button>
                <button type="button" class="btn-primary treasury-preset" data-val="150000" style="padding:6px 11px;font-size:0.74rem;">$150k Vanguard</button>
                <button type="button" class="btn-ghost treasury-preset" data-val="650000" style="padding:6px 11px;font-size:0.74rem;">$650k Seed</button>
                <button type="button" class="btn-ghost treasury-preset" data-val="1500000" style="padding:6px 11px;font-size:0.74rem;">$1.5M Royalty</button>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.86rem;">
                  <span><strong>80%</strong> Direct Cause Delivery</span>
                  <strong id="split80" class="mono" style="color:var(--obs-emerald);">$120,000</strong>
                </div>
                <div style="height:7px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;"><div style="width:80%;height:100%;background:var(--obs-emerald);"></div></div>
              </div>
              <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.86rem;">
                  <span><strong>15%</strong> Open Infra &amp; Tooling</span>
                  <strong id="split15" class="mono" style="color:var(--gold-light);">$22,500</strong>
                </div>
                <div style="height:7px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;"><div style="width:15%;height:100%;background:var(--gold);"></div></div>
              </div>
              <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.86rem;">
                  <span><strong>5%</strong> Resilience &amp; Legal Compliance</span>
                  <strong id="split5" class="mono" style="color:var(--obs-violet);">$7,500</strong>
                </div>
                <div style="height:7px;border-radius:99px;background:rgba(255,255,255,0.08);overflow:hidden;"><div style="width:5%;height:100%;background:var(--obs-violet);"></div></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Hardware BOM vs <=4.0x Price Cap Compare -->
        <div class="grid-3">
          <article class="card-obs" style="border-top:3px solid var(--obs-emerald);">
            <span class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;margin-bottom:8px;">HARDWARE VANGUARD • #03</span>
            <h3 class="serif" style="margin:0 0 6px;color:var(--alabaster);font-size:1.12rem;">Solar LoRa BeaconTower</h3>
            <div class="mono" style="font-size:0.75rem;color:var(--obs-muted);line-height:1.6;">
              Verified BOM: $34.00 &bull; 4.0&times; Cap: $136.00<br/>
              Target Cap Price: <strong style="color:var(--obs-emerald);">$115.00 (3.38&times;)</strong> vs. <span style="text-decoration:line-through;color:var(--obs-rose);">$1,200+</span>
            </div>
          </article>
          <article class="card-obs" style="border-top:3px solid var(--obs-rose);">
            <span class="pill pill-quarantine" style="margin-bottom:8px;">PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED</span>
            <h3 class="serif" style="margin:0 0 6px;color:var(--alabaster);font-size:1.12rem;">Pilot #01 ${escapeHtml(QUARANTINE_LABEL)}</h3>
            <div class="mono" style="font-size:0.75rem;color:var(--obs-muted);line-height:1.6;">Offline until bench safety validation and filings clear. No schematics, pricing or clinical claims are published.</div>
          </article>
          <article class="card-obs" style="border-top:3px solid var(--obs-rose);">
            <span class="pill pill-quarantine" style="margin-bottom:8px;">PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED</span>
            <h3 class="serif" style="margin:0 0 6px;color:var(--alabaster);font-size:1.12rem;">Pilot #02 ${escapeHtml(QUARANTINE_LABEL)}</h3>
            <div class="mono" style="font-size:0.75rem;color:var(--obs-muted);line-height:1.6;">Offline until bench safety validation and filings clear. No schematics, pricing or clinical claims are published.</div>
          </article>
        </div>
      </div>
    </section>

    ${renderApertureDivider('48-MONTH RUNWAY & 5-GATEKEEPER RED-TEAM', 'dark-to-light')}

    <!-- 3. Interactive 48-Month Financial Runway & M28/M41 Crossover Chart -->
    <section class="band-light" data-xray="SEC 4.3 • 48-MONTH RUNWAY & 5-GATEKEEPER RED-TEAM">
      <div class="wrap">
        <div class="card-obs" style="background:var(--indigo-deep);border-color:var(--gold-dim);margin-bottom:44px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px;margin-bottom:18px;">
            <div>
              <div class="mono" style="font-size:0.72rem;color:var(--gold-light);">$650,000 OPERATING SEED • 48-MONTH FINANCIAL MODEL</div>
              <h2 class="serif" style="margin:4px 0 0;color:var(--alabaster);font-size:1.45rem;">48-Month Runway &amp; M28/M41 Crossover Chart</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-primary runway-btn" data-scenario="base" style="padding:7px 12px;font-size:0.74rem;">1. Base Plan</button>
              <button type="button" class="btn-ghost runway-btn" data-scenario="unmitigated" style="padding:7px 12px;font-size:0.74rem;">2. Unmitigated Beta</button>
              <button type="button" class="btn-ghost runway-btn" data-scenario="covenants" style="padding:7px 12px;font-size:0.74rem;">3. Covenants Active</button>
            </div>
          </div>

          <div class="split-2" style="align-items:center;">
            <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:10px;padding:12px;">
              <svg viewBox="0 0 510 245" width="100%" aria-label="48-Month Cash Runway Chart">
                <line x1="44" y1="${zeroLineY}" x2="480" y2="${zeroLineY}" stroke="#64748B" stroke-dasharray="4 4" />
                <text x="48" y="${Number(zeroLineY) - 5}" fill="#9CA3AF" font-family="JetBrains Mono" font-size="8.5">$0 SOLVENCY LINE</text>
                <polyline
                  id="runwayLine"
                  points="${buildPolylinePoints(RUNWAY_SCENARIOS.base.cashByQuarter)}"
                  fill="none"
                  stroke="${RUNWAY_SCENARIOS.base.stroke}"
                  stroke-width="3.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle id="runwayMarker" cx="197" cy="${mapCashToY(128434).toFixed(1)}" r="6" fill="#C89B3C" stroke="#F8F5EE" stroke-width="2" />
                <text x="44" y="234" fill="#9CA3AF" font-family="JetBrains Mono" font-size="8.5">M0</text>
                <text x="190" y="234" fill="#9CA3AF" font-family="JetBrains Mono" font-size="8.5">M17/M19</text>
                <text x="290" y="234" fill="#E2BE6E" font-family="JetBrains Mono" font-size="8.5">M28 Break-Even</text>
                <text x="415" y="234" fill="#10B981" font-family="JetBrains Mono" font-size="8.5">M41–M48</text>
              </svg>

              <div style="margin-top:10px;">
                <div class="mono" style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--gold-light);margin-bottom:4px;">
                  <span>INSPECT MONTH (M0–M48)</span>
                  <span id="runwayScrubReadout">Month 17: $128,434</span>
                </div>
                <input type="range" id="runwayMonthSlider" min="0" max="48" step="1" value="17" style="width:100%;accent-color:var(--gold);" aria-label="Scrub runway month" />
              </div>
            </div>

            <div>
              <span id="runwayBadge" class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">${escapeHtml(RUNWAY_SCENARIOS.base.label)}</span>
              <h3 id="runwayTrough" class="serif" style="margin:10px 0 6px;color:var(--alabaster);font-size:1.45rem;">${escapeHtml(RUNWAY_SCENARIOS.base.trough)}</h3>
              <div id="runwayCross" class="mono" style="font-size:0.78rem;color:var(--gold-light);margin-bottom:10px;">${escapeHtml(RUNWAY_SCENARIOS.base.crossover)}</div>
              <p id="runwaySummary" style="margin:0;font-size:0.90rem;color:var(--obs-muted);">${escapeHtml(RUNWAY_SCENARIOS.base.summary)}</p>
            </div>
          </div>
        </div>

        <!-- 4. 5-Gatekeeper Skeptic Red-Team Switcher -->
        <div class="kicker">Adversarial Due-Diligence Council • Ask Our Hardest Skeptics</div>
        <h2 class="sec-title">How Cause Foundry Answers the 5 Toughest Gatekeepers</h2>
        <div class="gold-rule"></div>

        <div class="filter-bar" role="tablist">
          ${Object.entries(SKEPTIC_COUNCIL)
            .map(
              ([key, val], idx) =>
                `<button type="button" class="filter-btn${idx === 0 ? ' active' : ''}" data-skeptic="${key}">${idx + 1}. ${escapeHtml(val.role)}</button>`,
            )
            .join('')}
        </div>

        <div id="councilPanel" class="card-light" style="border-left:4px solid var(--gold);">
          <div class="mono" style="font-size:0.72rem;color:var(--olive);margin-bottom:6px;">INSTITUTIONAL KILL-SHOT QUESTION</div>
          <h3 id="councilQ" class="serif" style="margin:0 0 12px;color:var(--indigo);font-size:1.35rem;">&ldquo;${escapeHtml(SKEPTIC_COUNCIL.counsel!.question)}&rdquo;</h3>
          <p id="councilA" style="margin:0;font-size:0.96rem;color:var(--slate);">${escapeHtml(SKEPTIC_COUNCIL.counsel!.answer)}</p>
        </div>

        <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <span class="mono" style="font-size:0.76rem;color:var(--muted);">Want to red-team the full charter or PRI underwriting memo?</span>
          ${renderEmailPair({ variant: 'light', subject: 'Charter & PRI Due-Diligence Request', compact: true })}
        </div>
      </div>
    </section>
  `;

  // 80/15/5 Simulator
  const inflowSlider = document.getElementById('inflowSlider') as HTMLInputElement | null;
  const presets = Array.from(document.querySelectorAll<HTMLButtonElement>('.treasury-preset'));
  function updateTreasury(val: number): void {
    const fmt = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
    const d = document.getElementById('inflowDisplay');
    const s80 = document.getElementById('split80');
    const s15 = document.getElementById('split15');
    const s5 = document.getElementById('split5');
    if (d) d.textContent = fmt(val);
    if (s80) s80.textContent = fmt(val * 0.8);
    if (s15) s15.textContent = fmt(val * 0.15);
    if (s5) s5.textContent = fmt(val * 0.05);
    presets.forEach((p) => {
      const match = Number(p.dataset.val) === val;
      p.className = match ? 'btn-primary treasury-preset' : 'btn-ghost treasury-preset';
      p.style.padding = '6px 11px';
      p.style.fontSize = '0.74rem';
    });
  }
  inflowSlider?.addEventListener('input', () => updateTreasury(Number(inflowSlider.value)));
  presets.forEach((p) => {
    p.addEventListener('click', () => {
      const v = Number(p.dataset.val ?? '150000');
      if (inflowSlider) inflowSlider.value = String(v);
      updateTreasury(v);
      playAcoustic('tick');
    });
  });

  // 48-Month Runway Scenario + Month Scrubber
  let activeScenarioKey: RunwayScenario = 'base';
  const monthSlider = document.getElementById('runwayMonthSlider') as HTMLInputElement | null;

  const updateMonthMarker = () => {
    const m = Number(monthSlider?.value ?? '17');
    const series = RUNWAY_SCENARIOS[activeScenarioKey];
    const cash = interpolateCashAtMonth(series, m);
    const x = 44 + (m / 48) * 432;
    const y = mapCashToY(cash);
    const marker = document.getElementById('runwayMarker');
    const readout = document.getElementById('runwayScrubReadout');
    if (marker) {
      marker.setAttribute('cx', x.toFixed(1));
      marker.setAttribute('cy', y.toFixed(1));
    }
    if (readout) {
      const formatted = cash < 0 ? `-$${Math.abs(cash).toLocaleString('en-US')}` : `$${cash.toLocaleString('en-US')}`;
      readout.textContent = `Month ${m}: ${formatted}`;
    }
  };

  monthSlider?.addEventListener('input', updateMonthMarker);

  const runwayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.runway-btn'));
  runwayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = (btn.dataset.scenario as RunwayScenario) ?? 'base';
      activeScenarioKey = key;
      const s = RUNWAY_SCENARIOS[key];
      runwayBtns.forEach((b) => {
        const match = b === btn;
        b.className = match ? 'btn-primary runway-btn' : 'btn-ghost runway-btn';
        b.style.padding = '7px 12px';
        b.style.fontSize = '0.74rem';
      });
      const line = document.getElementById('runwayLine');
      if (line) {
        line.setAttribute('points', buildPolylinePoints(s.cashByQuarter));
        line.setAttribute('stroke', s.stroke);
      }
      const badge = document.getElementById('runwayBadge');
      const trough = document.getElementById('runwayTrough');
      const cross = document.getElementById('runwayCross');
      const summary = document.getElementById('runwaySummary');
      if (badge) badge.textContent = s.label;
      if (trough) trough.textContent = s.trough;
      if (cross) cross.textContent = s.crossover;
      if (summary) summary.textContent = s.summary;
      updateMonthMarker();
      playAcoustic('tick');
    });
  });

  // 5-Gatekeeper Skeptic Red-Team
  const skepticBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-skeptic]'));
  skepticBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.skeptic ?? 'counsel';
      const item = SKEPTIC_COUNCIL[key];
      if (!item) return;
      skepticBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const qEl = document.getElementById('councilQ');
      const aEl = document.getElementById('councilA');
      if (qEl) qEl.textContent = `\u201C${item.question}\u201D`;
      if (aEl) aEl.textContent = item.answer;
      playAcoustic('tick');
    });
  });

  const cleanApertures = observeApertures(container);
  return () => {
    cleanApertures();
  };
}
