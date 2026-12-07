import { SITE_CONFIG } from '../config/siteConfig';
import { escapeHtml } from '../utils/escape';

const PRESETS = [100, 1_000, 10_000] as const;

export interface TreasurySplit {
  causeDelivery: number;
  openInfra: number;
  resilience: number;
}

/**
 * Deterministic 80 / 15 / 5 split in whole cents. Rounding remainders go to
 * Direct Cause Delivery so the three parts always sum to the input exactly.
 */
export function splitTreasury(amountUsd: number): TreasurySplit {
  const cents = Math.max(0, Math.round((Number.isFinite(amountUsd) ? amountUsd : 0) * 100));
  const { openInfra, resilience } = SITE_CONFIG.covenants.treasurySplit;
  const infraCents = Math.floor((cents * openInfra) / 100);
  const resilienceCents = Math.floor((cents * resilience) / 100);
  const causeCents = cents - infraCents - resilienceCents;
  return { causeDelivery: causeCents / 100, openInfra: infraCents / 100, resilience: resilienceCents / 100 };
}

const usd = (n: number): string =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CAP_ROWS: { cost: number; label: string }[] = [
  { cost: 500, label: 'Half-day AI onboarding workshop (verified cost)' },
  { cost: 2_500, label: 'Stalled-pilot rescue sprint (verified cost)' },
  { cost: 10_000, label: 'Multi-site remediation engagement (verified cost)' },
];

export function renderTreasuryView(container: HTMLElement): () => void {
  const { treasurySplit, costPlusCapMultiple, costPlusCap } = SITE_CONFIG.covenants;

  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">Cause Treasury</p>
          <h1 class="fp-h1">Where every dollar goes: 80 / 15 / 5</h1>
          <p class="fp-lede">${escapeHtml(SITE_CONFIG.covenants.treasuryLabel)}. The split is fixed and deterministic: pick an amount and see exactly where it lands, to the cent.</p>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="txExplorerTitle">
        <div class="wrap">
          <h2 id="txExplorerTitle" class="fp-h2">Split explorer</h2>
          <div class="tx-presets" role="group" aria-label="Choose an amount">
            ${PRESETS.map(
              (amt, i) =>
                `<button type="button" class="cf-btn cf-btn--ghost cf-btn--small" data-tx-amount="${amt}" aria-pressed="${i === 0}">${usd(amt).replace('.00', '')}</button>`,
            ).join('')}
            <button type="button" class="cf-btn cf-btn--ghost cf-btn--small" data-tx-custom aria-pressed="false">Custom</button>
          </div>
          <label for="txCustomInput" class="fp-statute" style="display:block;margin-bottom:6px;">Custom amount (USD)</label>
          <input id="txCustomInput" class="tx-input" type="number" inputmode="decimal" min="0" step="0.01" value="100" />

          <div class="fp-split-bar" id="txBar" role="img" aria-label="">
            <span class="fp-split-a" style="flex:${treasurySplit.causeDelivery};">${treasurySplit.causeDelivery}%</span>
            <span class="fp-split-b" style="flex:${treasurySplit.openInfra};">${treasurySplit.openInfra}%</span>
            <span class="fp-split-c" style="flex:${treasurySplit.resilience};">${treasurySplit.resilience}%</span>
          </div>

          <div class="table-scroll">
            <table class="fp-table" aria-live="polite">
              <caption class="sr-only">Treasury split for the chosen amount</caption>
              <thead><tr><th scope="col">Bucket</th><th scope="col">Share</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                <tr><td>Direct Cause Delivery</td><td class="fp-num">${treasurySplit.causeDelivery}%</td><td class="fp-num" id="txCause"></td></tr>
                <tr><td>Open Infra &amp; Tooling</td><td class="fp-num">${treasurySplit.openInfra}%</td><td class="fp-num" id="txInfra"></td></tr>
                <tr><td>Resilience &amp; Legal Compliance</td><td class="fp-num">${treasurySplit.resilience}%</td><td class="fp-num" id="txRes"></td></tr>
                <tr><th scope="row">Total</th><td class="fp-num">100%</td><td class="fp-num" id="txTotal"></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="capTitle">
        <div class="wrap">
          <h2 id="capTitle" class="fp-h2"><span class="mono">${escapeHtml(costPlusCap)}</span> verified cost-plus ceiling</h2>
          <p class="fp-body">Commercial (Track B) work may never be priced above ${costPlusCapMultiple}&times; its verified cost. Track A public goods stay free under <span class="mono">${escapeHtml(SITE_CONFIG.covenants.license)}</span>.</p>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">Examples of the cost-plus price ceiling</caption>
              <thead><tr><th scope="col">Example</th><th scope="col">Verified cost</th><th scope="col">Maximum price (${costPlusCapMultiple}&times;)</th></tr></thead>
              <tbody>
                ${CAP_ROWS.map(
                  (r) =>
                    `<tr><td>${escapeHtml(r.label)}</td><td class="fp-num">${usd(r.cost)}</td><td class="fp-num">${usd(r.cost * costPlusCapMultiple)}</td></tr>`,
                ).join('')}
                <tr><td>Track A public goods (shelter tools, civic infrastructure)</td><td class="fp-num">—</td><td class="fp-num">$0.00</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="pledgeTitle">
        <div class="wrap">
          <h2 id="pledgeTitle" class="fp-h2">Zero-Crypto / Zero-Surveillance pledge</h2>
          <ul class="fp-body">
            <li>No cryptocurrency, no tokens, no coin-voting. Money moves in ordinary, auditable U.S. dollars.</li>
            <li>No paywalls on public goods, and no data hostage-taking: 1-click CSV/JSON export of anything you put in.</li>
            <li>No surveillance telemetry, ad trackers or analytics cookies on this site.</li>
            <li>Anyone who asks you for crypto, gift cards or a login code in Cause Foundry&rsquo;s name is an impostor. <a href="/team" data-route="/team" class="cf-link">Check the official registry</a>.</li>
          </ul>
        </div>
      </section>
    </div>
  `;

  const input = document.getElementById('txCustomInput') as HTMLInputElement | null;
  const presetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-tx-amount], [data-tx-custom]'));

  const update = (amount: number): void => {
    const s = splitTreasury(amount);
    const total = s.causeDelivery + s.openInfra + s.resilience;
    const set = (id: string, v: number): void => {
      const el = document.getElementById(id);
      if (el) el.textContent = usd(v);
    };
    set('txCause', s.causeDelivery);
    set('txInfra', s.openInfra);
    set('txRes', s.resilience);
    set('txTotal', total);
    document
      .getElementById('txBar')
      ?.setAttribute('aria-label', `${usd(total)} splits into ${usd(s.causeDelivery)}, ${usd(s.openInfra)} and ${usd(s.resilience)}`);
  };

  const press = (btn: HTMLButtonElement): void => {
    presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  };

  const onClick = (event: Event): void => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tx-amount], [data-tx-custom]');
    if (!btn) return;
    press(btn);
    if (btn.dataset.txAmount) {
      const amount = Number(btn.dataset.txAmount);
      if (input) input.value = String(amount);
      update(amount);
    } else {
      input?.focus();
      update(Number(input?.value ?? 0));
    }
  };
  const onInput = (): void => {
    const custom = presetBtns.find((b) => b.hasAttribute('data-tx-custom'));
    if (custom) press(custom);
    update(Number(input?.value ?? 0));
  };

  container.addEventListener('click', onClick);
  input?.addEventListener('input', onInput);
  update(PRESETS[0]);

  return () => {
    container.removeEventListener('click', onClick);
    input?.removeEventListener('input', onInput);
  };
}
