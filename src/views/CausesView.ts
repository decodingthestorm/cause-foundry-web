import { SITE_CONFIG } from '../config/siteConfig';
import { joinHref } from '../config/telegramCommunity';
import { FOUNDING_CAUSES, QUARANTINE_LABEL, STATUS_PILL, type FoundingStatus } from '../data/founding';
import { escapeHtml } from '../utils/escape';

const STATUS_ORDER: FoundingStatus[] = ['Flagship Live', 'Active Vanguard', 'Wave 3 Scoping', 'Quarantined Bench R&D'];

export function renderCausesView(container: HTMLElement): void {
  const rows = STATUS_ORDER.flatMap((status) => FOUNDING_CAUSES.filter((c) => c.status === status));

  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">Directory</p>
          <h1 class="fp-h1">The 9 Founding Causes</h1>
          <p class="fp-lede">Every cause is built in public under <span class="mono">AGPL-3.0-only</span>, coordinated in the Telegram workshops, and judged by pass/fail gates written with the people it serves.</p>
          <div class="fp-actions">
            <a href="${SITE_CONFIG.githubOrgUrl}" target="_blank" rel="noopener noreferrer" class="cf-btn cf-btn--ghost">GitHub: CauseFoundryPBC</a>
            <a href="${joinHref('core')}" data-route="${joinHref('core')}" class="cf-btn cf-btn--primary">Builders Workshop</a>
            <a href="${joinHref('beaconpaw')}" data-route="${joinHref('beaconpaw')}" class="cf-btn cf-btn--ghost">BeaconPaw Workshop</a>
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="causeDirTitle">
        <div class="wrap">
          <h2 id="causeDirTitle" class="fp-h2">Status board</h2>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">All nine Founding Causes with status, summary and links</caption>
              <thead>
                <tr><th scope="col">#</th><th scope="col">Cause</th><th scope="col">Status</th><th scope="col">Links</th></tr>
              </thead>
              <tbody>
                ${rows
                  .map((c) => {
                    const quarantined = c.status === 'Quarantined Bench R&D';
                    return `
                  <tr id="cause-${c.num}">
                    <td class="fp-num">#${c.num}</td>
                    <td>
                      <strong>${escapeHtml(quarantined ? `Pilot #${c.num} ${QUARANTINE_LABEL}` : c.name)}</strong>
                      ${c.summary ? `<div style="color:var(--ink-secondary);font-size:0.88rem;margin-top:4px;">${escapeHtml(c.summary)}</div>` : ''}
                    </td>
                    <td><span class="pill ${STATUS_PILL[c.status]}">${escapeHtml(c.status)}</span></td>
                    <td>
                      ${
                        quarantined
                          ? '<span style="color:var(--ink-secondary);font-size:0.86rem;">Offline until bench safety validation and filings clear.</span>'
                          : `<div style="display:flex;flex-direction:column;gap:4px;">
                              ${c.detailHref ? `<a class="cf-link" href="${c.detailHref}" data-route="${c.detailHref}">${escapeHtml(c.detailLabel ?? 'Details')}</a>` : ''}
                              <a class="cf-link" href="${joinHref(c.tier)}" data-route="${joinHref(c.tier)}">Telegram workshop</a>
                              <a class="cf-link" href="${SITE_CONFIG.githubOrgUrl}" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
                            </div>`
                      }
                    </td>
                  </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          <p class="fp-body" style="margin-top:14px;font-size:0.9rem;">
            Pilots #01 and #02 are listed only as ${escapeHtml(QUARANTINE_LABEL)}. The
            <a href="/charter#rd-quarantine" data-route="/charter" data-anchor="rd-quarantine" class="cf-link">charter explains why</a>.
            The engineering detail for the other causes lives on the <a href="/missions" data-route="/missions" class="cf-link">Hardware Bench</a>.
          </p>
        </div>
      </section>
    </div>
  `;
}
