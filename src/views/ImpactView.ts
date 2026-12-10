import { renderEmailPair } from '../components/CopyEmailButton';
import { escapeHtml } from '../utils/escape';

const SCORECARD: { metric: string; baseline: string; meaning: string }[] = [
  { metric: 'Scam victims in our community', baseline: '0', meaning: 'People who lost money or accounts to someone impersonating Cause Foundry. Target: stays at zero.' },
  { metric: 'Seams merged', baseline: '0', meaning: 'Verified open-source contributions spliced into a public AGPL-3.0 standard.' },
  { metric: 'Metro East shelters onboarded before the Jan. 1, 2027 eCVI cutover', baseline: '0', meaning: 'Shelters and rescues ready to move animals with electronic certificates on day one.' },
  { metric: 'Screen-Off Wins', baseline: '0', meaning: 'Times a tool saved someone real time away from a screen, as reported by the people using it.' },
];

export function renderImpactView(container: HTMLElement): void {
  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">805 ILCS 40/5.01 · Annual Benefit Report</p>
          <h1 class="fp-h1">Impact: proof, published every year</h1>
          <p class="fp-lede">
            As an Illinois Benefit Corporation, Cause Foundry, Inc. publishes an Annual Benefit Report under
            <span class="mono">805 ILCS 40/5.01</span>, assessed against a third-party standard: B Lab&rsquo;s free
            B Impact Assessment. Our fiscal year ends December 31, and each report is due within 120 days of year-end.
          </p>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="reportsTitle">
        <div class="wrap fp-grid fp-grid--2">
          <article class="fp-card fp-card--navy">
            <h2 id="reportsTitle" class="fp-h3">Annual Benefit Report hub</h2>
            <p><strong>FY 2026–2027:</strong> first report in preparation. It will be posted here, in full, the day it is delivered.</p>
            <p>Standard: B Lab B Impact Assessment (free). Fiscal year-end: Dec. 31. Deadline: within 120 days.</p>
          </article>
          <article class="fp-card fp-card--accent">
            <h2 class="fp-h3">Ask for the working file</h2>
            <p>Want to audit the numbers before the report is final? Ask, and we will send what we have.</p>
            ${renderEmailPair({ variant: 'light', subject: 'Annual Benefit Report working file', compact: true })}
          </article>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="scorecardTitle">
        <div class="wrap">
          <h2 id="scorecardTitle" class="fp-h2">FY 2026–2027 Civic Reality Scorecard (baseline)</h2>
          <p class="fp-body">Starting values. Every number moves only when it can be shown.</p>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">Civic Reality Scorecard baseline</caption>
              <thead><tr><th scope="col">Metric</th><th scope="col">Baseline</th><th scope="col">What it means</th></tr></thead>
              <tbody>
                ${SCORECARD.map(
                  (r) => `<tr><td>${escapeHtml(r.metric)}</td><td class="fp-num">${escapeHtml(r.baseline)}</td><td>${escapeHtml(r.meaning)}</td></tr>`,
                ).join('')}
              </tbody>
            </table>
          </div>
          <div class="fp-actions">
            <a href="/treasury" data-route="/treasury" class="cf-btn cf-btn--ghost">See the 80 / 15 / 5 treasury</a>
            <a href="/charter" data-route="/charter" class="cf-btn cf-btn--ghost">Read the charter</a>
          </div>
        </div>
      </section>
    </div>
  `;
}
