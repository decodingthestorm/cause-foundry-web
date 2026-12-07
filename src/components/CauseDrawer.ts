import { CAUSES, SHARED_MODULES, getCauseByNum, publicCauseShortTitle, type CauseItem } from '../data/causes';
import { QUARANTINE_LABEL } from '../data/founding';
import { navigateTo } from '../router';
import { playAcoustic } from '../utils/acoustics';
import { copyText } from '../utils/clipboard';
import { escapeHtml } from '../utils/escape';
import { renderEmailPair } from './CopyEmailButton';

let lastFocusedElement: HTMLElement | null = null;

export function renderCauseDrawerShell(): string {
  return `
    <div id="causeDrawerBackdrop" class="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Cause details">
      <div class="drawer-panel">
        <button type="button" id="drawerCloseBtn" class="modal-close-btn" aria-label="Close Cause drawer">&times;</button>
        <div id="drawerBody"></div>
      </div>
    </div>
  `;
}

/** Quarantined pilots (SOP-REG-01): label and disclosure only, no title, repo, specs or seams. */
function renderQuarantinedDrawerContent(cause: CauseItem): string {
  return `
    <div class="kicker" style="margin-bottom:6px;">PILOT #${escapeHtml(cause.num)}</div>
    <span class="pill pill-quarantine">${escapeHtml(cause.badge)}</span>
    <h2 id="drawerCauseTitle" class="serif" style="margin:12px 0 8px;color:var(--indigo);font-size:1.5rem;">
      ${escapeHtml(QUARANTINE_LABEL)}
    </h2>
    <div class="gold-rule" style="margin-bottom:16px;"></div>
    <div class="quarantine-alert">
      <strong>PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED:</strong>
      This pilot stays offline until bench safety validation and patent filings clear (SOP-REG-01 / EPC Art. 54(2)).
      Nothing about its design is published, and it makes zero clinical or human-use claims.
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:16px;">
      ${renderEmailPair({ variant: 'light', subject: `Cause Foundry Pilot #${cause.num} Inquiry`, compact: true })}
      <button type="button" id="drawerGoCharterBtn" class="btn-outline-dark">Read the quarantine disclosure &rarr;</button>
    </div>
  `;
}

function renderDrawerContent(cause: CauseItem): string {
  if (cause.quarantined) return renderQuarantinedDrawerContent(cause);
  const pillClass =
    cause.badgeVariant === 'live'
      ? 'pill-live'
      : cause.badgeVariant === 'wave3'
        ? 'pill-wave3'
        : cause.badgeVariant === 'services'
          ? 'pill-services'
          : 'pill-quarantine';

  const siblings = cause.reuseTargets
    .map((num) => CAUSES.find((c) => c.num === num))
    .filter((c): c is CauseItem => Boolean(c));

  const sharedModuleLabels = cause.sharedModules
    .map((mid) => SHARED_MODULES.find((m) => m.id === mid))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const cliCmd = `cause claim ${cause.num} --seam ${cause.starterSeam}`;

  return `
    <div class="kicker" style="margin-bottom:6px;">PILOT #${escapeHtml(cause.num)} • ${escapeHtml(cause.repo)}</div>
    <span class="pill ${pillClass}">${escapeHtml(cause.badge)}</span>
    <h2 id="drawerCauseTitle" class="serif" style="margin:12px 0 8px;color:var(--indigo);font-size:1.75rem;">
      ${escapeHtml(cause.title)}
    </h2>
    <div class="gold-rule" style="margin-bottom:16px;"></div>

    ${
      cause.quarantined
        ? `<div class="quarantine-alert">
             <strong>PRIVATE BENCH R&amp;D — SOP-REG-01 QUARANTINED:</strong>
             Strictly pre-clinical bench R&amp;D. Zero human clinical claims, zero FDA SaMD claims, and no clinical deployment until formal ISO 13485 QMS spinout clearance.
           </div>`
        : ''
    }

    <p style="font-size:0.95rem;color:var(--slate);margin:0 0 16px;">${escapeHtml(cause.problem)}</p>

    <div style="background:var(--bg-elevated);border:1px solid var(--border-light);border-left:4px solid var(--gold);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px;">
      <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--olive);margin-bottom:4px;">
        REALITY ANCHOR (PLAIN-ENGLISH FRONTLINE PASS / FAIL)
      </div>
      <div style="font-size:0.78rem;font-weight:700;color:var(--indigo);margin-bottom:4px;">
        ${escapeHtml(cause.realityAnchor.role)}
      </div>
      <p style="margin:0 0 8px;font-style:italic;font-size:0.88rem;color:var(--slate);">
        &ldquo;${escapeHtml(cause.realityAnchor.quote)}&rdquo;
      </p>
      <div class="mono" style="font-size:0.73rem;color:var(--indigo);background:var(--bg-canvas);padding:8px 10px;border-radius:6px;">
        ${escapeHtml(cause.realityAnchor.passFail)}
      </div>
    </div>

    <div style="background:var(--bg-elevated);border:1px solid var(--border-light);border-left:4px solid var(--olive);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px;">
      <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--olive);margin-bottom:5px;">
        VERIFIED METRICS &amp; GOLDEN GATE TELEMETRY
      </div>
      <div class="mono" style="font-size:0.76rem;color:var(--slate);line-height:1.55;">
        ${escapeHtml(cause.telemetry)}
      </div>
    </div>

    <div style="background:var(--bg-elevated);border:1px solid var(--border-light);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px;">
      <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--indigo);margin-bottom:8px;">
        CLAIMABLE DISJOINT SEAMS (contracts/seam.yaml)
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${cause.seams
          .map(
            (s) => `
              <div style="background:var(--bg-canvas);border:1px solid var(--border-light);border-radius:6px;padding:8px 10px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong class="mono" style="font-size:0.76rem;color:var(--indigo);">${escapeHtml(s.name)}</strong>
                  <span class="mono" style="font-size:0.68rem;color:var(--olive);font-weight:700;">${escapeHtml(s.lang)} • ${escapeHtml(s.budget)}</span>
                </div>
                <div style="font-size:0.80rem;color:var(--muted);margin-top:3px;">${escapeHtml(s.desc)}</div>
              </div>
            `,
          )
          .join('')}
      </div>
    </div>

    <div style="background:var(--bg-elevated);border:1px solid var(--border-light);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px;">
      <div class="mono" style="font-size:0.70rem;font-weight:700;color:var(--indigo);margin-bottom:6px;">
        COMPOUND SEAM REUSE &amp; SIBLING CAUSES
      </div>
      <p style="font-size:0.83rem;color:var(--muted);margin:0 0 10px;">${escapeHtml(cause.reuseNote)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        ${sharedModuleLabels
          .map((m) => `<span class="seam-tag">${escapeHtml(m.label)}</span>`)
          .join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${siblings
          .map(
            (s) => `
              <button
                type="button"
                class="btn-outline-dark"
                data-drawer-cause="${escapeHtml(s.num)}"
                style="padding:5px 10px;font-size:0.74rem;"
              >
                Jump to Pilot #${escapeHtml(s.num)}: ${escapeHtml(publicCauseShortTitle(s))} &rarr;
              </button>
            `,
          )
          .join('')}
      </div>
    </div>

    <div style="background:var(--indigo-deep);color:var(--alabaster);border-radius:var(--radius);padding:16px;">
      <div class="mono" style="font-size:0.68rem;color:var(--gold-light);margin-bottom:4px;">LICENSE &amp; CLI CLAIM</div>
      <div style="font-size:0.80rem;color:rgba(248,245,238,0.88);margin-bottom:10px;">${escapeHtml(cause.license)}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:rgba(0,0,0,0.35);border:1px solid var(--gold-dim);border-radius:6px;padding:8px 10px;margin-bottom:12px;">
        <code class="mono" style="font-size:0.75rem;color:#6EE7B7;">$ ${escapeHtml(cliCmd)}</code>
        <button type="button" id="drawerCopyCliBtn" data-cli="${escapeHtml(cliCmd)}" class="btn-primary" style="padding:5px 10px;font-size:0.72rem;">
          Copy CLI
        </button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        ${renderEmailPair({ variant: 'dark', subject: `Cause Foundry Pilot #${cause.num} Inquiry`, compact: true })}
        <button type="button" id="drawerGoJoinBtn" class="btn-emerald">Stand on This Bridge &rarr;</button>
      </div>
    </div>
  `;
}

export function openCauseDrawer(causeNum: string): void {
  const backdrop = document.getElementById('causeDrawerBackdrop');
  const body = document.getElementById('drawerBody');
  if (!backdrop || !body) return;

  lastFocusedElement = document.activeElement as HTMLElement | null;
  const cause = getCauseByNum(causeNum);
  body.innerHTML = renderDrawerContent(cause);
  // Point the dialog's name at the cause title only once that heading exists.
  backdrop.removeAttribute('aria-label');
  backdrop.setAttribute('aria-labelledby', 'drawerCauseTitle');
  backdrop.classList.add('open');
  playAcoustic('tick');

  body.querySelectorAll<HTMLButtonElement>('[data-drawer-cause]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.drawerCause;
      if (target) openCauseDrawer(target);
    });
  });

  body.querySelector<HTMLButtonElement>('#drawerCopyCliBtn')?.addEventListener('click', (e) => {
    const cli = (e.currentTarget as HTMLButtonElement).dataset.cli ?? '';
    copyText(cli, `Copied command for Pilot #${cause.num}!`);
  });

  body.querySelector<HTMLButtonElement>('#drawerGoCharterBtn')?.addEventListener('click', () => {
    closeCauseDrawer();
    navigateTo('/charter', 'rd-quarantine');
  });

  body.querySelector<HTMLButtonElement>('#drawerGoJoinBtn')?.addEventListener('click', () => {
    closeCauseDrawer();
    navigateTo('/join');
  });

  document.getElementById('drawerCloseBtn')?.focus();
}

export function closeCauseDrawer(): void {
  const backdrop = document.getElementById('causeDrawerBackdrop');
  if (!backdrop || !backdrop.classList.contains('open')) return;
  backdrop.classList.remove('open');
  lastFocusedElement?.focus();
  lastFocusedElement = null;
}

export function bindCauseDrawer(): void {
  const backdrop = document.getElementById('causeDrawerBackdrop');
  document.getElementById('drawerCloseBtn')?.addEventListener('click', closeCauseDrawer);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeCauseDrawer();
  });
}
