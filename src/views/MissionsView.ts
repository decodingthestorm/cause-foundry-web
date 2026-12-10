import { observeApertures, renderApertureDivider } from '../components/ApertureDivider';
import { openCauseDrawer } from '../components/CauseDrawer';
import {
  mountFieldHardwareBench,
  renderFieldHardwareBench,
} from '../components/FieldHardwareBench';
import { CAUSES, SHARED_MODULES, publicCauseTitle, type CauseCategory, type CauseItem } from '../data/causes';
import { playAcoustic } from '../utils/acoustics';
import { escapeHtml } from '../utils/escape';

function renderQuarantinedCard(c: CauseItem): string {
  return `
    <article class="cause-card" data-xray="CAUSE #${escapeHtml(c.num)} • SOP-REG-01">
      <div>
        <div class="cause-top">
          <span class="cause-id">PILOT #${escapeHtml(c.num)}</span>
          <span class="pill pill-quarantine">${escapeHtml(c.badge)}</span>
        </div>
        <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.25rem;">${escapeHtml(publicCauseTitle(c))}</h3>
        <p style="margin:0 0 10px;font-size:0.88rem;color:var(--muted);">Held offline until bench safety validation and filings clear. Nothing about its design is published.</p>
      </div>
      <div class="cause-foot">
        <span class="mono" style="font-size:0.70rem;color:var(--olive);font-weight:600;">SOP-REG-01</span>
        <button type="button" class="btn-outline-dark" data-mission-open="${escapeHtml(c.num)}">
          Why it stays offline &rarr;
        </button>
      </div>
    </article>
  `;
}

function renderMissionCard(c: CauseItem): string {
  if (c.quarantined) return renderQuarantinedCard(c);
  const pillClass =
    c.badgeVariant === 'live'
      ? 'pill-live'
      : c.badgeVariant === 'wave3'
        ? 'pill-wave3'
        : c.badgeVariant === 'services'
          ? 'pill-services'
          : 'pill-quarantine';

  return `
    <article class="cause-card" data-xray="CAUSE #${escapeHtml(c.num)} • ${escapeHtml(c.repo)}">
      <div>
        <div class="cause-top">
          <span class="cause-id">PILOT #${escapeHtml(c.num)} • ${escapeHtml(c.repo)}</span>
          <span class="pill ${pillClass}">${escapeHtml(c.badge)}</span>
        </div>
        <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.25rem;">${escapeHtml(c.title)}</h3>
        <p style="margin:0 0 10px;font-size:0.88rem;color:var(--muted);">${escapeHtml(c.summary)}</p>
        <div class="seam-tags">
          ${c.sharedModules
            .map((mid) => {
              const mod = SHARED_MODULES.find((m) => m.id === mid);
              return `<span class="seam-tag">${escapeHtml(mod?.label ?? mid)}</span>`;
            })
            .join('')}
        </div>
      </div>
      <div class="cause-foot">
        <span class="mono" style="font-size:0.70rem;color:var(--olive);font-weight:600;">
          ${c.seams.length} Disjoint Seams
        </span>
        <button type="button" class="btn-outline-dark" data-mission-open="${escapeHtml(c.num)}">
          Inspect Seams &amp; Reality Anchor &rarr;
        </button>
      </div>
    </article>
  `;
}

export function renderMissionsView(container: HTMLElement): () => void {
  container.innerHTML = `
    <section class="band-indigo" data-xray="SEC 3.0 • THE 9 FOUNDING CAUSES">
      <div class="wrap">
        <div class="eyebrow">Compound Seam Reuse • Zero Bureaucratic Drag</div>
        <h1 class="serif" style="font-size:clamp(2.1rem,4.4vw,3.4rem);margin:0 0 14px;">
          The 9 Founding Causes &amp; Open Hardware Bench
        </h1>
        <p class="sec-sub" style="margin-bottom:0;">
          Every mission compiles into disjoint <code class="mono" style="color:var(--gold-light);">contracts/seam.yaml</code> modules. Pilots #01 and #02 are strictly isolated under <strong>PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED</strong> with zero clinical claims.
        </p>
      </div>
    </section>

    <section class="band-light" data-xray="SEC 3.1 • 9-CAUSE DIRECTORY">
      <div class="wrap">
        <div class="filter-bar" role="tablist" aria-label="Filter Causes">
          <button type="button" class="filter-btn active" data-mfilter="all">All 9 Causes</button>
          <button type="button" class="filter-btn" data-mfilter="vanguard">Active Vanguards (3)</button>
          <button type="button" class="filter-btn" data-mfilter="wave3">Wave 3 Reuse (3)</button>
          <button type="button" class="filter-btn" data-mfilter="services">Ethical Services (1)</button>
          <button type="button" class="filter-btn" data-mfilter="medical">Private Bench R&amp;D (2)</button>
        </div>

        <div id="missionsGrid" class="grid-3">
          ${CAUSES.map(renderMissionCard).join('')}
        </div>
      </div>
    </section>

    ${renderApertureDivider('OPEN HARDWARE SUITE • 7 FIELD DEVICES', 'light-to-dark')}

    ${renderFieldHardwareBench('missions-hardware-bench')}

    ${renderApertureDivider('FRONTLINE FIELD INVENTIONS', 'dark-to-light')}

    <section class="band-warm" data-xray="SEC 3.3 • 4 FRONTLINE FIELD INVENTIONS">
      <div class="wrap">
        <div class="kicker">Zero Bureaucracy • Ground-Floor Breakthroughs</div>
        <h2 class="sec-title">Four Original Frontline Inventions</h2>
        <div class="gold-rule"></div>

        <div class="grid-4">
          <article class="card-light" style="border-top:3px solid var(--gold);">
            <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.15rem;">$20 Shadow-Print Bridge</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">Virtual printer for ancient county shelter PCs: staff hit <code class="mono">Ctrl+P</code> to print kennel cards, syncing urgent pets in &lt;3 seconds.</p>
          </article>
          <article class="card-light" style="border-top:3px solid var(--olive);">
            <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.15rem;">3-Tier Silent Whistle</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">$1.25 QR/NFC tag &rarr; $9 BOM LoRa/BLE with tamper-cut trace &rarr; $28 BOM Pro GNSS-LoRa collar ($0/mo forever).</p>
          </article>
          <article class="card-light" style="border-top:3px solid var(--indigo);">
            <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.15rem;">Glass-Box Nutrition Label</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">5-second sidecar in Pilot #05 showing sycophancy score, crisis boundary, local vs. cloud egress, and IPI injection blocks.</p>
          </article>
          <article class="card-light" style="border-top:3px solid var(--gold);">
            <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.15rem;">Break-It Micro-Bounties</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">Dedicates 5% of each Cause&rsquo;s 80% builder pool to $50–$250 payouts for shelter techs, nurses, and drivers who break prototypes.</p>
          </article>
        </div>
      </div>
    </section>
  `;

  const gridEl = document.getElementById('missionsGrid');
  const bindCards = () => {
    gridEl?.querySelectorAll<HTMLButtonElement>('[data-mission-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.missionOpen;
        if (cid) openCauseDrawer(cid);
      });
    });
  };
  bindCards();

  document.querySelectorAll<HTMLButtonElement>('[data-mfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = (btn.dataset.mfilter as 'all' | CauseCategory) ?? 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-mfilter]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      if (gridEl) {
        const list = cat === 'all' ? CAUSES : CAUSES.filter((c) => c.cat === cat);
        gridEl.innerHTML = list.map(renderMissionCard).join('');
        bindCards();
      }
      playAcoustic('tick');
    });
  });

  const cleanHardware = mountFieldHardwareBench();
  const cleanApertures = observeApertures(container);
  return () => {
    cleanHardware();
    cleanApertures();
  };
}
