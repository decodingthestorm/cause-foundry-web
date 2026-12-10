import { renderEmailPair } from '../components/CopyEmailButton';
import { mountMediaHub, renderMediaHub } from '../components/MediaHub';
import { SITE_CONFIG } from '../config/siteConfig';
import { joinHref } from '../config/telegramCommunity';
import { FOUNDING_CAUSES, STATUS_PILL, type FoundingCause } from '../data/founding';
import { escapeHtml } from '../utils/escape';

interface Persona {
  title: string;
  body: string;
  action: string;
  href: string;
}

const PERSONAS: Persona[] = [
  {
    title: 'Families & Shelters Waiting',
    body: 'You need a tool that works on Friday at 4:42 PM, costs nothing, and never locks your records away. Start with the shelter bridge and the eCVI readiness guide.',
    action: 'Get the eCVI 2027 Guide',
    href: '/causes/ecvi-2027',
  },
  {
    title: 'Open-Source Builders & Engineers',
    body: 'Pick an open problem spec, fork it in public, and let the verification gates decide. Every merged seam stays AGPL-3.0-only forever.',
    action: 'Enter the Builders Workshop',
    href: joinHref('core'),
  },
  {
    title: 'Nurses, Vets & Frontline Realists',
    body: 'You know where the paperwork breaks. Tell us, and hold us to pass/fail gates written in your words, not ours.',
    action: 'Join BeaconPaw & Geo-Sleuths',
    href: joinHref('beaconpaw'),
  },
  {
    title: 'Honest Skeptics & Ruthless Auditors',
    body: 'Read the charter, check the 80 / 15 / 5 math, and try to break our guardrails. Proof over pitch decks.',
    action: 'Inspect the Charter',
    href: '/charter',
  },
];

function causeCard(c: FoundingCause): string {
  return `
    <article class="fp-card ${c.status === 'Flagship Live' ? 'fp-card--accent' : 'fp-card--navy'}">
      <span class="pill ${STATUS_PILL[c.status]}">${escapeHtml(c.status)}</span>
      <h3 class="fp-h3"><span class="fp-num">#${c.num}</span> ${escapeHtml(c.name)}</h3>
      <p>${escapeHtml(c.summary)}</p>
      <div class="fp-card-actions">
        ${c.detailHref ? `<a href="${c.detailHref}" data-route="${c.detailHref}" class="cf-btn cf-btn--primary cf-btn--small">${escapeHtml(c.detailLabel ?? 'Learn more')}</a>` : ''}
        <a href="${joinHref(c.tier)}" data-route="${joinHref(c.tier)}" class="cf-btn cf-btn--ghost cf-btn--small">Join the workshop</a>
      </div>
    </article>
  `;
}

export function renderHomeView(container: HTMLElement): () => void {
  const vanguard = FOUNDING_CAUSES.filter((c) => c.status === 'Flagship Live' || c.status === 'Active Vanguard');
  const wave3 = FOUNDING_CAUSES.filter((c) => c.status === 'Wave 3 Scoping');
  const { treasurySplit } = SITE_CONFIG.covenants;

  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-hero" aria-labelledby="homeTitle">
        <div class="wrap">
          <div class="fp-hero-inner">
            <p class="fp-eyebrow">Cause Foundry, Inc. · Illinois Benefit Corporation (in formation) · <span class="fp-num">805 ILCS 40</span></p>
            <h1 id="homeTitle" class="fp-h1">Be a problem solver, not a problem creator.</h1>
            <p class="fp-hero-quote">&ldquo;Pointing at the darkness does not give anyone light to walk by.&rdquo;</p>
            <p class="fp-lede">
              Cause Foundry is an Illinois Benefit Corporation forging free, <span class="mono">AGPL-3.0-only</span> civic and shelter
              infrastructure in broad daylight: open specs, public verification, and tools that families, shelters and small
              towns can keep forever. No crypto, no tokens, no paywalls, no surveillance.
            </p>
            <div class="fp-actions">
              <a href="/manifesto" data-route="/manifesto" class="cf-btn cf-btn--primary">Read the Manifesto</a>
              <a href="${joinHref('core')}" data-route="${joinHref('core')}" class="cf-btn cf-btn--ghost">Enter the Telegram Workshop</a>
              <a href="/charter" data-route="/charter" class="cf-btn cf-btn--ghost">Inspect the Charter</a>
            </div>
            <p class="fp-statute" style="margin:18px 0 0;">Headquartered in ${escapeHtml(SITE_CONFIG.headquarters)}.</p>
          </div>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="whyTitle">
        <div class="wrap">
          <p class="fp-eyebrow">Why we built this</p>
          <h2 id="whyTitle" class="fp-h2">Three things worth knowing before you trust us</h2>
          <div class="fp-beats" style="margin-top:18px;">
            <div class="fp-beat">
              <div class="fp-beat-num">01 · The Broken Incentive</div>
              <h3 class="fp-h3">Good solutions are left to die</h3>
              <p class="fp-body" style="margin:0;">Tools that cannot trap customers in subscriptions rarely get funded, so the people who need them most go without.</p>
            </div>
            <div class="fp-beat">
              <div class="fp-beat-num">02 · The Pareto Splicer</div>
              <h3 class="fp-h3">Competing forks, one public standard</h3>
              <p class="fp-body" style="margin:0;">Rival open forks are tested against the same gates and spliced into one stronger public standard instead of being hoarded in secret labs.</p>
            </div>
            <div class="fp-beat">
              <div class="fp-beat-num">03 · 60-Second Proof</div>
              <h3 class="fp-h3">Check it yourself</h3>
              <p class="fp-body" style="margin:0 0 10px;">
                Our <a class="cf-link" href="${SITE_CONFIG.githubOrgUrl}" target="_blank" rel="noopener noreferrer">AGPL-3.0 GitHub home</a>,
                the treasury split and the zero-fee shelter tools are all public.
              </p>
              <div class="fp-split-bar" role="img" aria-label="Treasury split: ${treasurySplit.causeDelivery}% direct cause delivery, ${treasurySplit.openInfra}% open infrastructure and tooling, ${treasurySplit.resilience}% resilience and legal compliance">
                <span class="fp-split-a" style="flex:${treasurySplit.causeDelivery};">${treasurySplit.causeDelivery}%</span>
                <span class="fp-split-b" style="flex:${treasurySplit.openInfra};">${treasurySplit.openInfra}%</span>
                <span class="fp-split-c" style="flex:${treasurySplit.resilience};">${treasurySplit.resilience}%</span>
              </div>
              <a href="/treasury" data-route="/treasury" class="cf-link">Explore the 80 / 15 / 5 treasury</a>
            </div>
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="benchTitle">
        <div class="wrap">
          <p class="fp-eyebrow">Our seat at the bench</p>
          <h2 id="benchTitle" class="fp-h2">There is a seat for four kinds of people</h2>
          <div class="fp-grid" style="margin-top:18px;">
            ${PERSONAS.map(
              (p) => `
              <article class="fp-card fp-card--accent fp-persona">
                <h3 class="fp-h3">${escapeHtml(p.title)}</h3>
                <p>${escapeHtml(p.body)}</p>
                <div class="fp-card-actions">
                  <a href="${p.href}" data-route="${p.href}" class="cf-btn cf-btn--primary cf-btn--small">${escapeHtml(p.action)}</a>
                </div>
              </article>`,
            ).join('')}
          </div>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="vanguardTitle">
        <div class="wrap">
          <p class="fp-eyebrow">Active vanguard causes</p>
          <h2 id="vanguardTitle" class="fp-h2">What we are building right now</h2>
          <p class="fp-lede">Flagship: Cause #04 is onboarding Metro East shelters ahead of the <strong>Jan. 1, 2027 Illinois eCVI cutover</strong>, when paper import certificates stop being accepted.</p>
          <div class="fp-grid">
            ${vanguard.map(causeCard).join('')}
          </div>

          <h3 class="fp-h3" style="margin-top:34px;">Wave 3 Civic Scoping Vault</h3>
          <div class="fp-grid">
            ${wave3
              .map(
                (c) => `
              <article class="fp-card">
                <span class="pill ${STATUS_PILL[c.status]}">${escapeHtml(c.status)}</span>
                <h4 class="fp-h3" style="font-size:1.08rem;"><span class="fp-num">#${c.num}</span> ${escapeHtml(c.name)}</h4>
                <p>${escapeHtml(c.summary)}</p>
              </article>`,
              )
              .join('')}
          </div>
          <div class="fp-actions">
            <a href="/causes" data-route="/causes" class="cf-btn cf-btn--ghost">See all 9 Founding Causes</a>
          </div>
        </div>
      </section>
    </div>

    ${renderMediaHub()}

    <section class="fp-section" aria-labelledby="contactTitle">
      <div class="wrap">
        <h2 id="contactTitle" class="fp-h2">Talk to a human</h2>
        <p class="fp-body">No contact forms. Write to us directly, or check who is really us on the <a href="/team" data-route="/team" class="cf-link">official registry</a> before you reply to anyone claiming to be Cause Foundry.</p>
        ${renderEmailPair({ variant: 'light', subject: 'Hello Cause Foundry' })}
      </div>
    </section>
  `;

  const cleanMedia = mountMediaHub();
  return () => {
    cleanMedia();
  };
}
