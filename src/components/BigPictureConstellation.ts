import { CAUSES, SHARED_MODULES, getCauseByNum, type CauseCategory, type CauseItem } from '../data/causes';
import { playAcoustic } from '../utils/acoustics';
import { escapeHtml } from '../utils/escape';
import { renderApertureDivider } from './ApertureDivider';
import { openCauseDrawer } from './CauseDrawer';

interface NodeCoord {
  num: string;
  x: number;
  y: number;
  color: string;
  label: string;
}

const NODE_COORDS: NodeCoord[] = [
  { num: '04', x: 170, y: 90, color: '#C89B3C', label: 'Shelter Bridge' },
  { num: '03', x: 135, y: 222, color: '#10B981', label: 'Solar LoRa' },
  { num: '05', x: 335, y: 228, color: '#A78BFA', label: 'Open Ally' },
  { num: '06', x: 345, y: 54, color: '#E2BE6E', label: 'Harvest Relay' },
  { num: '08', x: 525, y: 112, color: '#38BDF8', label: 'Water Sentinel' },
  { num: '07', x: 505, y: 230, color: '#C4B5FD', label: 'Shield Advocate' },
  { num: '09', x: 340, y: 142, color: '#10B981', label: 'AI Onboarding' },
  { num: '01', x: 622, y: 74, color: '#F43F5E', label: 'Biophotonics' },
  { num: '02', x: 622, y: 232, color: '#F43F5E', label: 'RX-160 Kernel' },
];

const EDGES: [string, string][] = [
  ['09', '05'],
  ['09', '04'],
  ['09', '06'],
  ['09', '07'],
  ['09', '08'],
  ['04', '06'],
  ['04', '08'],
  ['04', '07'],
  ['03', '04'],
  ['03', '08'],
  ['05', '07'],
  ['01', '02'],
];

function renderCauseCard(c: CauseItem, activeModuleId: string | null): string {
  const pillClass =
    c.badgeVariant === 'live'
      ? 'pill-live'
      : c.badgeVariant === 'wave3'
        ? 'pill-wave3'
        : c.badgeVariant === 'services'
          ? 'pill-services'
          : 'pill-quarantine';

  const matchesModule = activeModuleId ? c.sharedModules.includes(activeModuleId) : false;
  const cardStateClass = activeModuleId
    ? matchesModule
      ? ' highlighted'
      : ' dimmed'
    : '';

  return `
    <article class="cause-card${cardStateClass}" data-cause-card="${escapeHtml(c.num)}" data-xray="CAUSE #${escapeHtml(c.num)} • ${escapeHtml(c.repo)}">
      <div>
        <div class="cause-top">
          <span class="cause-id">PILOT #${escapeHtml(c.num)} • ${escapeHtml(c.repo)}</span>
          <span class="pill ${pillClass}">${escapeHtml(c.badge)}</span>
        </div>
        <h3 class="serif" style="margin:0 0 8px;font-size:1.26rem;color:var(--indigo);">${escapeHtml(c.title)}</h3>
        <p style="margin:0;font-size:0.88rem;color:var(--muted);">${escapeHtml(c.summary)}</p>

        <div class="seam-tags">
          ${c.sharedModules
            .map((mid) => {
              const mod = SHARED_MODULES.find((m) => m.id === mid);
              const isHit = mid === activeModuleId;
              return `<span class="seam-tag${isHit ? ' active-module' : ''}">${escapeHtml(mod?.label ?? mid)}</span>`;
            })
            .join('')}
        </div>

        <div class="mono" style="font-size:0.71rem;color:var(--olive);font-weight:600;">
          ${c.keyMetrics.map((m) => escapeHtml(m)).join(' • ')}
        </div>
      </div>

      <div class="cause-foot">
        <span class="mono" style="font-size:0.70rem;color:var(--indigo);font-weight:600;">
          ${escapeHtml(c.license.split('•')[0] ?? c.license)}
        </span>
        <button type="button" class="btn-outline-dark" data-open-cause="${escapeHtml(c.num)}">
          Inspect Engineering &amp; Reality Anchor &rarr;
        </button>
      </div>
    </article>
  `;
}

export function renderBigPictureConstellation(): string {
  return `
    <!-- PART A: THE 4-LAYER SELF-SUSTAINING BIG PICTURE DIAGRAM -->
    <section id="big-picture" class="band-warm" data-xray="SEC 1.2 • 4-LAYER SELF-SUSTAINING BIG PICTURE">
      <div class="wrap">
        <div class="kicker">How It Sustains Without Speculative Tokens • 4-Layer Architecture</div>
        <h2 class="sec-title">The Self-Sustaining Big Picture</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Public trust and ethical commercial onboarding power free Track A civic tools forever—while strictly quarantining pre-clinical bench R&amp;D until formal regulatory clearance. Click any layer below to filter the 9 Causes.
        </p>

        <div class="layers-grid">
          <article class="layer-card" style="border-top:4px solid var(--gold);">
            <div>
              <div class="layer-num">LAYER 01 • PUBLIC HEARTH</div>
              <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.18rem;">
                Still Point Commons + 2-Hub Telegram
              </h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">
                Tier 1 Public Broadcast &amp; Tier 2 Citizen Lab Supergroup. Open double-blind inquiry celebrating clean null results, zero crypto DMs, and Frontline Reality Anchors.
              </p>
            </div>
            <div class="layer-arrow-chip">
              <span>Feeds Truth &amp; Anchors</span>
              <button type="button" class="btn-outline-dark" data-layer-filter="vanguard" style="padding:4px 9px;font-size:0.72rem;">Layer 3 &rarr;</button>
            </div>
          </article>

          <article class="layer-card" style="border-top:4px solid var(--obs-emerald);">
            <div>
              <div class="layer-num">LAYER 02 • ETHICAL ENGINE</div>
              <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.18rem;">
                Pilot #09 Onboarding &amp; WIOA Grants
              </h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">
                Fixed-outcome AI onboarding capped at &le;4.0&times; cost-plus with Day-14 portable handover, backed by WIOA (50%–90% reimbursement), NIST MEP &amp; USDA RBDG.
              </p>
            </div>
            <div class="layer-arrow-chip">
              <span>Funds 80/15/5 Treasury</span>
              <button type="button" class="btn-outline-dark" data-layer-filter="services" style="padding:4px 9px;font-size:0.72rem;">View #09</button>
            </div>
          </article>

          <article class="layer-card" style="border-top:4px solid var(--indigo);">
            <div>
              <div class="layer-num">LAYER 03 • FREE COMMONS</div>
              <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.18rem;">
                Zero-FDA Vanguards (#03–#05) &amp; Wave 3 (#06–#08)
              </h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">
                AGPL-3.0-only public infrastructure ($0 forever): Shelter Bridge, Solar LoRa Mesh, Open Ally AI, Harvest Food Relay, Shield Debt Advocate &amp; Water Sentinel.
              </p>
            </div>
            <div class="layer-arrow-chip">
              <span>Compound Seam Reuse</span>
              <button type="button" class="btn-outline-dark" data-layer-filter="wave3" style="padding:4px 9px;font-size:0.72rem;">View #03–#08</button>
            </div>
          </article>

          <article class="layer-card" style="border-top:4px solid var(--obs-rose);">
            <div>
              <div class="layer-num">LAYER 04 • STRICT QUARANTINE</div>
              <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.18rem;">
                Medical Bench (#01–#02)
              </h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">
                <strong>PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED.</strong> Open Monte Carlo thermal physics &amp; zero-alloc C++20 safety kernels with zero clinical or human-use claims.
              </p>
            </div>
            <div class="layer-arrow-chip">
              <span>ISO 13485 Gate Only</span>
              <button type="button" class="btn-outline-dark" data-layer-filter="medical" style="padding:4px 9px;font-size:0.72rem;">View #01–#02</button>
            </div>
          </article>
        </div>
      </div>
    </section>

    ${renderApertureDivider('ENTERING SOVEREIGN OBSERVATORY • 9-CAUSE CONSTELLATION', 'light-to-dark')}

    <!-- PART B: INTERACTIVE 9-CAUSE COMPOUND IMPACT CONSTELLATION (WORLD 2) -->
    <section id="constellation" class="band-obs" data-xray="SEC 1.3 • 9-CAUSE COMPOUND IMPACT CONSTELLATION">
      <div class="wrap">
        <div class="kicker">Write Once, Compound Across 9 Causes • Interactive Reuse Graph</div>
        <h2 class="sec-title">Interactive 9-Cause Compound Impact Constellation</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Hover or select any shared module below to light up every sibling Cause it powers across the commons—or click any Cause node to inspect its architecture and Reality Anchor criteria.
        </p>

        <div class="module-chip-bar" role="group" aria-label="Highlight shared modules">
          <button type="button" class="module-chip active" data-module-id="">All Modules (Clear Highlight)</button>
          ${SHARED_MODULES.map(
            (m) => `
              <button type="button" class="module-chip" data-module-id="${escapeHtml(m.id)}">
                ${escapeHtml(m.label)} (${m.powersCauses.length})
              </button>
            `,
          ).join('')}
        </div>

        <div class="constellation-grid">
          <div class="constellation-svg-wrap">
            <svg id="constellationSvg" viewBox="0 0 690 300" width="100%" fill="none" aria-label="9-Cause Compound Impact Constellation">
              <circle cx="340" cy="150" r="126" stroke="rgba(200,155,60,0.14)" stroke-dasharray="4 6" />
              <circle cx="340" cy="150" r="72" stroke="rgba(200,155,60,0.10)" stroke-dasharray="2 4" />
              <rect x="572" y="28" width="102" height="244" rx="10" fill="rgba(244,63,94,0.06)" stroke="rgba(244,63,94,0.38)" stroke-dasharray="4 4" />
              <text x="623" y="46" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="8">SOP-REG-01</text>

              <g id="constEdges">
                ${EDGES.map(([from, to]) => {
                  const a = NODE_COORDS.find((n) => n.num === from)!;
                  const b = NODE_COORDS.find((n) => n.num === to)!;
                  return `<line data-from="${from}" data-to="${to}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(148,163,184,0.22)" stroke-width="1.6" />`;
                }).join('')}
              </g>

              <g id="constNodes">
                ${NODE_COORDS.map(
                  (n) => `
                    <g class="const-node" data-cid="${n.num}" tabindex="0" role="button" aria-label="Pilot ${n.num} ${escapeHtml(n.label)}" style="cursor:pointer;">
                      <circle cx="${n.x}" cy="${n.y}" r="25" fill="#111827" stroke="${n.color}" stroke-width="2" />
                      <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" fill="${n.color}" font-family="JetBrains Mono" font-size="10" font-weight="700">#${n.num}</text>
                      <text x="${n.x}" y="${n.y + 11}" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="8">${escapeHtml(n.label)}</text>
                    </g>
                  `,
                ).join('')}
              </g>
            </svg>
          </div>

          <div class="constellation-inspector" id="constInspectorCard">
            <span id="constFocusTag" class="pill pill-live" style="background:rgba(200,155,60,0.18);color:var(--gold-light);">
              SELECTED • PILOT #04
            </span>
            <h3 id="constFocusTitle" class="serif" style="margin:12px 0 8px;color:var(--alabaster);font-size:1.45rem;">
              Open Shelter Exchange &amp; BeaconPaw
            </h3>
            <p id="constFocusDesc" style="margin:0 0 14px;font-size:0.88rem;color:var(--obs-muted);">
              ${escapeHtml(getCauseByNum('04').reuseNote)}
            </p>
            <div id="constFocusMeta" class="mono" style="font-size:0.74rem;color:var(--obs-emerald);background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:10px 12px;margin-bottom:16px;">
              Connected Siblings: #06, #08, #07, #03
            </div>
            <button type="button" id="constOpenDrawerBtn" class="btn-primary" style="width:100%;">
              Open Engineering &amp; Reality Anchor Drawer &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>

    ${renderApertureDivider('RETURNING TO DRAFTING PAPER • 9-CAUSE SLATE', 'dark-to-light')}

    <!-- FILTERABLE 9-CAUSE MATRIX -->
    <section id="cause-matrix" class="band-light" data-xray="SEC 1.4 • FILTERABLE 9-CAUSE MATRIX">
      <div class="wrap">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:14px;margin-bottom:22px;">
          <div>
            <div class="kicker">Master Founding Portfolio • All 9 Causes (#01–#09)</div>
            <h2 class="sec-title" style="margin-bottom:0;">Explore &amp; Inspect Every Founding Cause</h2>
          </div>
          <div class="filter-bar" style="margin-bottom:0;" role="tablist" aria-label="Filter Causes by category">
            <button type="button" class="filter-btn active" data-cat-filter="all">All 9</button>
            <button type="button" class="filter-btn" data-cat-filter="vanguard">Active Vanguards (3)</button>
            <button type="button" class="filter-btn" data-cat-filter="wave3">Wave 3 Reuse (3)</button>
            <button type="button" class="filter-btn" data-cat-filter="services">Ethical Services (1)</button>
            <button type="button" class="filter-btn" data-cat-filter="medical">Private Bench R&amp;D (2)</button>
          </div>
        </div>

        <div id="homeCauseGrid" class="grid-3">
          ${CAUSES.map((c) => renderCauseCard(c, null)).join('')}
        </div>
      </div>
    </section>
  `;
}

export function mountBigPictureConstellation(): () => void {
  let activeCategory: 'all' | CauseCategory = 'all';
  let activeModuleId: string | null = null;
  let focusedCauseNum = '04';

  const gridEl = document.getElementById('homeCauseGrid');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cat-filter]'));
  const moduleChips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-module-id]'));

  function refreshCauseGrid(): void {
    if (!gridEl) return;
    const filtered =
      activeCategory === 'all' ? CAUSES : CAUSES.filter((c) => c.cat === activeCategory);
    gridEl.innerHTML = filtered.map((c) => renderCauseCard(c, activeModuleId)).join('');

    gridEl.querySelectorAll<HTMLButtonElement>('[data-open-cause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.openCause;
        if (cid) openCauseDrawer(cid);
      });
    });
  }

  function updateConstellationHighlight(causeNum: string | null, moduleId: string | null): void {
    const litCauses = new Set<string>();
    if (moduleId) {
      const mod = SHARED_MODULES.find((m) => m.id === moduleId);
      mod?.powersCauses.forEach((n) => litCauses.add(n));
    } else if (causeNum) {
      const c = getCauseByNum(causeNum);
      litCauses.add(c.num);
      c.reuseTargets.forEach((t) => litCauses.add(t));
    }

    document.querySelectorAll<SVGLineElement>('#constEdges line').forEach((line) => {
      const from = line.dataset.from ?? '';
      const to = line.dataset.to ?? '';
      const isLit = moduleId
        ? litCauses.has(from) && litCauses.has(to)
        : Boolean(causeNum && (from === causeNum || to === causeNum));

      line.setAttribute('stroke', isLit ? '#C89B3C' : 'rgba(148,163,184,0.16)');
      line.setAttribute('stroke-width', isLit ? '3' : '1.4');
      line.classList.toggle('flow-dash', isLit);
    });

    document.querySelectorAll<SVGGElement>('.const-node').forEach((node) => {
      const cid = node.dataset.cid ?? '';
      const circle = node.querySelector('circle');
      if (!circle) return;
      const isPrimary = cid === causeNum && !moduleId;
      const isSibling = litCauses.has(cid);
      circle.setAttribute('stroke-width', isPrimary ? '3.5' : isSibling ? '2.8' : '1.4');
      node.style.opacity = litCauses.size === 0 || isSibling ? '1' : '0.35';
    });

    const tagEl = document.getElementById('constFocusTag');
    const titleEl = document.getElementById('constFocusTitle');
    const descEl = document.getElementById('constFocusDesc');
    const metaEl = document.getElementById('constFocusMeta');

    if (moduleId) {
      const mod = SHARED_MODULES.find((m) => m.id === moduleId);
      if (mod && tagEl && titleEl && descEl && metaEl) {
        tagEl.textContent = `SHARED MODULE • POWERS ${mod.powersCauses.length} CAUSES`;
        titleEl.textContent = mod.label;
        descEl.textContent = mod.desc;
        metaEl.textContent = `Sibling Causes Powered: ${mod.powersCauses.map((n) => `#${n}`).join(' • ')}`;
      }
      return;
    }

    if (causeNum) {
      const cause = getCauseByNum(causeNum);
      if (tagEl && titleEl && descEl && metaEl) {
        tagEl.textContent = cause.quarantined
          ? `SOP-REG-01 QUARANTINED • PILOT #${cause.num}`
          : `SELECTED • PILOT #${cause.num}`;
        titleEl.textContent = cause.title;
        descEl.textContent = cause.reuseNote;
        metaEl.textContent = `Connected Siblings: ${cause.reuseTargets.map((n) => `#${n}`).join(' • ')} | Starter Seam: ${cause.starterSeam}`;
      }
    }
  }

  function setCategoryFilter(cat: 'all' | CauseCategory): void {
    activeCategory = cat;
    filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.catFilter === cat));
    refreshCauseGrid();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.catFilter as 'all' | CauseCategory) ?? 'all';
      setCategoryFilter(next);
      playAcoustic('tick');
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-layer-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = (btn.dataset.layerFilter as CauseCategory) ?? 'vanguard';
      setCategoryFilter(cat);
      document.getElementById('cause-matrix')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      playAcoustic('tick');
    });
  });

  moduleChips.forEach((chip) => {
    const mid = chip.dataset.moduleId || null;
    const activateModule = (lock: boolean) => {
      activeModuleId = mid;
      if (lock) {
        moduleChips.forEach((c) => c.classList.toggle('active', c === chip));
        refreshCauseGrid();
      }
      updateConstellationHighlight(mid ? null : focusedCauseNum, mid);
    };

    chip.addEventListener('mouseenter', () => {
      updateConstellationHighlight(mid ? null : focusedCauseNum, mid);
    });
    chip.addEventListener('mouseleave', () => {
      updateConstellationHighlight(activeModuleId ? null : focusedCauseNum, activeModuleId);
    });
    chip.addEventListener('click', () => {
      activateModule(true);
      playAcoustic('tick');
    });
  });

  document.querySelectorAll<SVGGElement>('.const-node').forEach((node) => {
    const cid = node.dataset.cid ?? '04';
    node.addEventListener('mouseenter', () => {
      if (!activeModuleId) {
        focusedCauseNum = cid;
        updateConstellationHighlight(cid, null);
      }
    });
    node.addEventListener('click', () => {
      activeModuleId = null;
      moduleChips.forEach((c, idx) => c.classList.toggle('active', idx === 0));
      focusedCauseNum = cid;
      updateConstellationHighlight(cid, null);
      refreshCauseGrid();
      openCauseDrawer(cid);
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        focusedCauseNum = cid;
        openCauseDrawer(cid);
      }
    });
  });

  document.getElementById('constOpenDrawerBtn')?.addEventListener('click', () => {
    openCauseDrawer(focusedCauseNum);
  });

  refreshCauseGrid();
  updateConstellationHighlight(focusedCauseNum, null);

  return () => {};
}
