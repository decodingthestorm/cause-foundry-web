import { renderEmailPair } from '../components/CopyEmailButton';
import { joinHref } from '../config/telegramCommunity';
import { escapeHtml } from '../utils/escape';

export const IDOA_CONTACT = {
  phone: '217-782-4944',
  tel: 'tel:2177824944',
  email: 'agr.cvi@illinois.gov',
  importPage: 'https://agr.illinois.gov/animals/animalhealth/animal-import.html',
  ecviPage: 'https://agr.illinois.gov/animals/animalhealth/electronic-cvis.html',
} as const;

const STEPS: { title: string; body: string }[] = [
  {
    title: 'Confirm your vet issues electronic CVIs',
    body: 'Ask your accredited veterinarian which eCVI platform they use: USDA VSPS or IDOA VET-CVI. Paper certificates will not be accepted for imports into Illinois after Jan. 1, 2027.',
  },
  {
    title: 'Book the exam inside the 30-day window',
    body: 'Illinois requires dogs and cats entering the state to travel with a CVI issued within 30 days of entry. Schedule the exam so the certificate is still valid on transport day.',
  },
  {
    title: 'Check rabies and identification details',
    body: 'Dogs and cats 16 weeks and older need a current rabies vaccination, with the date and manufacturer on the CVI. Each animal needs age, sex, breed and description, plus the full Illinois destination address.',
  },
  {
    title: 'Get the import permit if a licensee is receiving',
    body: 'If the animal is going to an Animal Welfare Act licensee (shelter, rescue or kennel), the CVI must carry a permit number from IDOA’s online import permit system.',
  },
  {
    title: 'Brief every volunteer driver',
    body: 'Each relay driver should carry the eCVI on a phone or a printed copy of the electronic certificate, the destination contact, and the shelter’s after-hours number.',
  },
];

export function renderEcviGuideView(container: HTMLElement): () => void {
  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">Cause #04 · Zero-Kill Shelter Bridge · Printable guide</p>
          <h1 class="fp-h1">Metro East Illinois Shelter &amp; Rescue January 1, 2027 eCVI Readiness Guide</h1>
          <p class="fp-lede">
            The Illinois Department of Agriculture (IDOA) has announced that from <strong>January 1, 2027</strong>, imports into
            Illinois will require an <strong>electronic</strong> Certificate of Veterinary Inspection. Paper certificates will no longer be
            accepted after that date. This guide helps shelters, rescues and transport volunteers get ready.
          </p>
          <div class="fp-actions no-print">
            <button type="button" id="printEcviBtn" class="cf-btn cf-btn--primary">Print / Save PDF</button>
            <a href="${IDOA_CONTACT.importPage}" target="_blank" rel="noopener noreferrer" class="cf-btn cf-btn--ghost">IDOA animal import rules</a>
          </div>
          <p class="fp-statute" style="margin-top:14px;">Summary only, not legal advice. Always confirm current rules with IDOA before transport.</p>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="ecviCompareTitle">
        <div class="wrap">
          <h2 id="ecviCompareTitle" class="fp-h2">Two $0 ways to issue an eCVI</h2>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">Comparison of USDA VSPS and IDOA VET-CVI</caption>
              <thead>
                <tr><th scope="col">Platform</th><th scope="col">Run by</th><th scope="col">Cost</th><th scope="col">Who uses it</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>USDA VSPS</strong> (Veterinary Services Process Streamlining)</td>
                  <td>USDA APHIS Veterinary Services</td>
                  <td class="fp-num">$0</td>
                  <td>USDA-accredited veterinarians, nationwide</td>
                </tr>
                <tr>
                  <td><strong>IDOA VET-CVI</strong></td>
                  <td>Illinois Department of Agriculture (via USAHERDS)</td>
                  <td class="fp-num">$0</td>
                  <td>Veterinarians issuing Illinois certificates, with a mobile app</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="fp-body" style="margin-top:10px;font-size:0.9rem;">
            IDOA also lists private fee-for-service vendors. A downloaded blank form or a practice-software printout is not a valid CVI.
            Source: <a class="cf-link" href="${IDOA_CONTACT.ecviPage}" target="_blank" rel="noopener noreferrer">IDOA electronic CVIs</a>.
          </p>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="ecviStepsTitle">
        <div class="wrap">
          <h2 id="ecviStepsTitle" class="fp-h2">5-Step Pre-Transport &amp; Volunteer Checklist</h2>
          <p class="fp-body">Tick each step as you go. Nothing you tick is saved or sent anywhere.</p>
          <ol class="fp-checklist">
            ${STEPS.map(
              (s, i) => `
              <li>
                <label for="ecviStep${i + 1}">
                  <input type="checkbox" id="ecviStep${i + 1}" />
                  <span><strong><span class="fp-num">${i + 1}.</span> ${escapeHtml(s.title)}</strong><br /><span style="color:var(--ink-secondary);">${escapeHtml(s.body)}</span></span>
                </label>
              </li>`,
            ).join('')}
          </ol>
          <p id="ecviProgress" class="fp-statute" style="margin-top:12px;" aria-live="polite">0 of ${STEPS.length} steps done</p>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="ecviContactTitle">
        <div class="wrap fp-grid fp-grid--2">
          <article class="fp-card fp-card--navy">
            <h2 id="ecviContactTitle" class="fp-h3">Questions for IDOA</h2>
            <p>Illinois Department of Agriculture, Bureau of Animal Health and Welfare</p>
            <p>Phone: <a class="cf-link fp-num" href="${IDOA_CONTACT.tel}">${IDOA_CONTACT.phone}</a></p>
            <p>Email: <span class="mono" style="user-select:all;">${IDOA_CONTACT.email}</span></p>
          </article>
          <article class="fp-card fp-card--accent">
            <h2 class="fp-h3">$0 Founding Cohort onboarding</h2>
            <p>Metro East shelters and rescues can join the Founding Cohort at no cost, forever. We help you wire the shelter bridge before the cutover.</p>
            <div class="fp-card-actions">
              <a href="${joinHref('beaconpaw')}" data-route="${joinHref('beaconpaw')}" class="cf-btn cf-btn--primary cf-btn--small">Join the BeaconPaw workshop</a>
            </div>
            ${renderEmailPair({ variant: 'light', subject: 'eCVI 2027 Founding Cohort onboarding', compact: true })}
          </article>
        </div>
      </section>
    </div>
  `;

  const printBtn = document.getElementById('printEcviBtn');
  const onPrint = (): void => window.print();
  printBtn?.addEventListener('click', onPrint);

  const progress = document.getElementById('ecviProgress');
  const boxes = Array.from(container.querySelectorAll<HTMLInputElement>('.fp-checklist input[type="checkbox"]'));
  const onChange = (): void => {
    if (progress) progress.textContent = `${boxes.filter((b) => b.checked).length} of ${boxes.length} steps done`;
  };
  boxes.forEach((b) => b.addEventListener('change', onChange));

  return () => {
    printBtn?.removeEventListener('click', onPrint);
    boxes.forEach((b) => b.removeEventListener('change', onChange));
  };
}
