import { SITE_CONFIG } from '../config/siteConfig';
import { QUARANTINE_LABEL } from '../data/founding';
import { escapeHtml } from '../utils/escape';

const GUARDRAILS: { title: string; plain: string }[] = [
  {
    title: 'AGPL-3.0-only Core',
    plain: 'Every Track A public good is released under AGPL-3.0-only. Nobody, including a future board or buyer, can close the source or relicense it as proprietary.',
  },
  {
    title: 'Zero Data Hostage-Taking',
    plain: 'Anyone who puts data into a Cause Foundry tool can take all of it out in one click, as CSV or JSON, at any time, for free.',
  },
  {
    title: '<= 4.0x Cost-Plus Sustainability Cap',
    plain: 'Commercial (Track B) work is never priced above 4.0 times its verified cost. The surplus funds free public goods, not lock-in.',
  },
];

const SPLICER_STEPS: { title: string; body: string }[] = [
  { title: 'Open Problem Spec', body: 'A frontline bottleneck is written up in plain English with pass/fail gates agreed with the people who live it.' },
  { title: 'Parallel Open Forks', body: 'Builders and rival teams attack the same spec in the open, each in their own public fork.' },
  { title: 'Automated Verification Gates', body: 'Every fork runs the same reproducible benchmarks and safety checks in broad daylight. Ego has no vote.' },
  { title: 'Spliced AGPL-3.0 Public Standard', body: 'The strongest parts of every passing fork are spliced into one public standard, credited and free forever.' },
];

/** New top-of-page charter content: statute, guardrails, splicer diagram and R&D quarantine. */
export function renderCharterFoundation(): string {
  return `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">Constitutional Charter · Illinois Benefit Corporation Act (<span class="fp-num">805 ILCS 40</span>)</p>
          <h1 class="fp-h1">The Charter of Cause Foundry, Inc.</h1>
          <p class="fp-lede">
            Promises fade when boards change, so the mission is written into corporate law. Cause Foundry, Inc. is organized
            under Article 2 of the Illinois Benefit Corporation Act (<span class="mono">805 ILCS 40</span>), in formation, and
            headquartered in ${escapeHtml(SITE_CONFIG.headquarters)}.
          </p>
          <div class="fp-actions">
            <a href="/manifesto" data-route="/manifesto" class="cf-btn cf-btn--ghost">Read the Manifesto</a>
            <a href="/impact" data-route="/impact" class="cf-btn cf-btn--ghost">Annual Benefit Report</a>
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="benefitsTitle">
        <div class="wrap">
          <h2 id="benefitsTitle" class="fp-h2">What the law requires of us</h2>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">Public benefits in plain English and statutory terms</caption>
              <thead><tr><th scope="col">Benefit</th><th scope="col">Plain English</th><th scope="col">Statutory basis</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>General Public Benefit</strong></td>
                  <td>The company must create a material positive impact on society and the environment as a whole, measured against a third-party standard and reported every year.</td>
                  <td class="mono">805 ILCS 40</td>
                </tr>
                <tr>
                  <td><strong>Specific Public Benefit 1</strong></td>
                  <td>Open-source civic and digital-rights interoperability: public tools that work together and that nobody can lock up.</td>
                  <td class="mono">805 ILCS 40</td>
                </tr>
                <tr>
                  <td><strong>Specific Public Benefit 2</strong></td>
                  <td>Humane animal-welfare logistics and resilient local infrastructure: shelters, rescues and small towns that keep working when systems fail.</td>
                  <td class="mono">805 ILCS 40</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="guardrailTitle">
        <div class="wrap">
          <h2 id="guardrailTitle" class="fp-h2">Three 2/3-supermajority mission guardrails</h2>
          <p class="fp-body">None of these can be changed without a two-thirds supermajority vote.</p>
          <div class="fp-grid">
            ${GUARDRAILS.map(
              (g, i) => `
              <article class="fp-card fp-card--accent">
                <span class="fp-beat-num">Guardrail <span class="fp-num">${i + 1}</span></span>
                <h3 class="fp-h3">${escapeHtml(g.title)}</h3>
                <p>${escapeHtml(g.plain)}</p>
              </article>`,
            ).join('')}
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="splicerTitle">
        <div class="wrap">
          <h2 id="splicerTitle" class="fp-h2">How the Pareto Splicer works</h2>
          <ol class="fp-flow" aria-label="Pareto Splicer pipeline">
            ${SPLICER_STEPS.map(
              (st) => `
              <li class="fp-flow-step">
                <h3 class="fp-h3" style="font-size:1.05rem;">${escapeHtml(st.title)}</h3>
                <p class="fp-body" style="margin:0;font-size:0.9rem;">${escapeHtml(st.body)}</p>
              </li>`,
            ).join('')}
          </ol>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="rd-quarantine">
        <div class="wrap">
          <h2 id="rd-quarantine" class="fp-h2">R&amp;D Safety &amp; Patent Quarantine Disclosure</h2>
          <p class="fp-eyebrow" style="margin-bottom:8px;">SOP-REG-01 · EPC Art. 54(2)</p>
          <div class="fp-body">
            <p>Pilots #01 and #02 are listed publicly only as <strong>${escapeHtml(QUARANTINE_LABEL)}</strong>.</p>
            <p>
              They stay offline until bench safety validation and patent filings clear. Under the novelty rule of
              <span class="mono">EPC Art. 54(2)</span>, anything made public before a filing becomes prior art, so publishing early could
              forfeit the protection that keeps the eventual result in the commons. Our internal standard, <span class="mono">SOP-REG-01</span>,
              also forbids any clinical or human-use claim before validation.
            </p>
            <p>When both gates clear, the work will be published under the same open covenants as everything else.</p>
          </div>
        </div>
      </section>
    </div>
  `;
}
