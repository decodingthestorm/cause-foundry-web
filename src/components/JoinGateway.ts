import { SITE_CONFIG } from '../config/siteConfig';
import {
  TELEGRAM_COMMUNITY,
  joinHref,
  resolveJoinIntent,
  type JoinIntent,
  type TelegramDoor,
} from '../config/telegramCommunity';
import { escapeHtml } from '../utils/escape';
import { renderEmailPair } from './CopyEmailButton';

function inviteMailto(door: TelegramDoor): string {
  const subject = `Telegram entrance request: ${door.telegramName}`;
  return `mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(subject)}`;
}

function renderDoor(door: TelegramDoor, highlighted: boolean): string {
  const kindLabel = door.kind === 'channel' ? 'Broadcast channel' : door.kind === 'bot' ? 'Private bot' : 'Community group';
  return `
    <article class="fp-card ${highlighted ? 'fp-card--accent' : 'fp-card--navy'}" id="door-${door.tier}">
      <span class="fp-beat-num">${escapeHtml(kindLabel)}</span>
      <h3 class="fp-h3">${escapeHtml(door.doorTitle)}</h3>
      <p class="mono" style="font-size:0.82rem;">${escapeHtml(door.telegramName)}</p>
      <p>${escapeHtml(door.description)}</p>
      <div class="fp-card-actions">
        ${
          door.url
            ? `<a href="${escapeHtml(door.url)}" target="_blank" rel="noopener noreferrer" class="cf-btn cf-btn--primary cf-btn--small">Open in Telegram</a>`
            : `<span class="fp-statute">Invite link being issued.</span>`
        }
        <a href="${inviteMailto(door)}" class="cf-btn cf-btn--ghost cf-btn--small">Telegram down? Email us</a>
      </div>
    </article>
  `;
}

function renderRedirectPanel(intent: JoinIntent): string {
  if (intent.kind === 'tier' && intent.door.url) {
    return `
      <div class="join-redirect" id="joinRedirect" role="status" aria-live="polite">
        <p class="fp-eyebrow" style="margin-bottom:6px;">Taking you to Telegram</p>
        <h2 class="fp-h3">${escapeHtml(intent.door.doorTitle)}</h2>
        <p class="fp-body">Opening <span class="mono">${escapeHtml(intent.door.telegramName)}</span> in <span id="joinCountdown" class="join-countdown">${TELEGRAM_COMMUNITY.redirectDelaySeconds}</span>s. If Telegram is down or you want to look first, pause and choose below.</p>
        <div class="fp-actions" style="margin-top:8px;">
          <a href="${escapeHtml(intent.door.url)}" id="joinGoNow" class="cf-btn cf-btn--primary cf-btn--small" rel="noopener noreferrer">Go now</a>
          <button type="button" id="joinPause" class="cf-btn cf-btn--ghost cf-btn--small">Pause redirect</button>
          <a href="${inviteMailto(intent.door)}" class="cf-btn cf-btn--ghost cf-btn--small">Email instead</a>
        </div>
      </div>
    `;
  }
  if (intent.kind === 'tier') {
    return `
      <div class="join-redirect" id="joinRedirect" role="status">
        <h2 class="fp-h3">${escapeHtml(intent.door.doorTitle)}: invite being issued</h2>
        <p class="fp-body">The current invite link for this door is not published yet. Email us and a human will send it to you, or pick another door below.</p>
        ${renderEmailPair({ variant: 'light', subject: `Telegram entrance request: ${intent.door.telegramName}` })}
      </div>
    `;
  }
  if (intent.kind === 'gateway' && intent.reason === 'unknown') {
    return `
      <div class="join-redirect" id="joinRedirect" role="status">
        <h2 class="fp-h3">That entrance link is out of date</h2>
        <p class="fp-body">No problem: choose your door below. Printed flyers always land here.</p>
      </div>
    `;
  }
  return '';
}

/** The /join gateway: redirect banner for ?tier=, then the 4-door Choose Your Entrance grid. */
export function renderJoinGateway(search: string): string {
  const intent = resolveJoinIntent(search);
  const activeTier = intent.kind === 'tier' ? intent.door.tier : null;
  return `
    <section class="fp-section" data-xray="SEC 5.0 • RESILIENT /join REDIRECTOR & GATEWAY">
      <div class="wrap">
        <p class="fp-eyebrow">One link for every flyer: /join</p>
        <h1 class="fp-h1">Choose Your Entrance</h1>
        <p class="fp-lede">Four official doors into the Cause Foundry community. Every one is free, and every one runs under the same rule.</p>
        <p class="cf-badge" style="margin:0 0 18px;">${escapeHtml(TELEGRAM_COMMUNITY.safetyBadge)}</p>
        ${renderRedirectPanel(intent)}
        <div class="fp-grid" id="joinDoors">
          ${TELEGRAM_COMMUNITY.doors.map((d) => renderDoor(d, d.tier === activeTier)).join('')}
        </div>
        <p class="fp-body" style="margin-top:16px;font-size:0.92rem;">
          Can&rsquo;t reach t.me? Write to us and a human will reply:
        </p>
        ${renderEmailPair({ variant: 'light', subject: 'Telegram outage: please send my entrance link' })}
        <p class="fp-body" style="margin-top:14px;font-size:0.92rem;">
          Not sure who is really us? <a href="/team" data-route="/team" class="cf-link">Check the official registry</a>.
          Prefer to read first? <a href="/join?doc=manifesto" data-route="/join?doc=manifesto" class="cf-link">The Manifesto</a> ·
          <a href="/join?doc=charter" data-route="/join?doc=charter" class="cf-link">The Charter</a>
        </p>
      </div>
    </section>
    <div class="fp-safety-strip" role="note">${escapeHtml(TELEGRAM_COMMUNITY.safetyStrip)}</div>
  `;
}

/**
 * Starts the redirect countdown for ?tier=… (with a working URL) or forwards
 * ?doc=… to the document. Returns a cleanup that cancels any pending redirect.
 */
export function mountJoinGateway(
  search: string,
  navigate: (href: string) => void,
  assign: (url: string) => void = (url) => window.location.assign(url),
): () => void {
  const intent = resolveJoinIntent(search);
  if (intent.kind === 'doc') {
    const timer = window.setTimeout(() => navigate(intent.href), 0);
    return () => window.clearTimeout(timer);
  }
  if (intent.kind !== 'tier' || !intent.door.url) return () => {};

  const url = intent.door.url;
  let remaining = TELEGRAM_COMMUNITY.redirectDelaySeconds;
  const countdown = document.getElementById('joinCountdown');
  const pauseBtn = document.getElementById('joinPause');
  const timer = window.setInterval(() => {
    remaining -= 1;
    if (countdown) countdown.textContent = String(Math.max(0, remaining));
    if (remaining <= 0) {
      window.clearInterval(timer);
      assign(url);
    }
  }, 1000);
  const onPause = (): void => {
    window.clearInterval(timer);
    if (countdown) countdown.textContent = '—';
    if (pauseBtn) {
      pauseBtn.textContent = 'Redirect paused';
      pauseBtn.setAttribute('disabled', 'true');
    }
  };
  pauseBtn?.addEventListener('click', onPause);
  return () => {
    window.clearInterval(timer);
    pauseBtn?.removeEventListener('click', onPause);
  };
}

export { joinHref };
