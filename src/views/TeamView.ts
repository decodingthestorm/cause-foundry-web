import { renderEmailPair } from '../components/CopyEmailButton';
import { renderLifelines } from '../components/Lifelines';
import { SITE_CONFIG, githubRepoHref } from '../config/siteConfig';
import { TELEGRAM_COMMUNITY, joinHref } from '../config/telegramCommunity';
import { escapeHtml } from '../utils/escape';

export function renderTeamView(container: HTMLElement): void {
  const bot = TELEGRAM_COMMUNITY.bot;
  const hubBot = SITE_CONFIG.githubRepos.telegramHubBot;
  const hubBotHref = githubRepoHref(hubBot);

  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">Official Anti-Scam Registry</p>
          <h1 class="fp-h1">Who is really us</h1>
          <p class="fp-lede">If a name, handle or email is not on this page, it is not Cause Foundry. Check here before you reply, click, or pay anyone.</p>

          <div class="fp-shield" role="note" aria-labelledby="shieldTitle">
            <p id="shieldTitle" class="fp-shield-title">Admins NEVER DM You First</p>
            <p class="fp-body" style="margin:0;">
              Never share money, seed phrases, phone numbers, or 6-digit Telegram/Google codes in private messages, with anyone, for any reason.
              Real Cause Foundry staff will never ask.
            </p>
          </div>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="identityTitle">
        <div class="wrap">
          <h2 id="identityTitle" class="fp-h2">Verified identity table</h2>
          <div class="table-scroll">
            <table class="fp-table">
              <caption class="sr-only">Official Cause Foundry people, handles and addresses</caption>
              <thead><tr><th scope="col">Role</th><th scope="col">Official identity</th><th scope="col">How to verify</th></tr></thead>
              <tbody>
                <tr><td>Founder &amp; Benefit Designee</td><td><strong>Micheal McMillen</strong></td><td>Will never DM you first or ask for money or codes.</td></tr>
                <tr><td>Co-Host &amp; Community Steward</td><td><strong>Marlena McMillen</strong></td><td>Will never DM you first or ask for money or codes.</td></tr>
                <tr>
                  <td>Official Broadcast</td>
                  <td class="mono">@CauseFoundryPBC</td>
                  <td><a class="cf-link" href="${joinHref('channel')}" data-route="${joinHref('channel')}">Open via /join?tier=channel</a>. Read-only channel: it cannot message you.</td>
                </tr>
                <tr>
                  <td>Official Concierge &amp; Copper Shield Bot</td>
                  <td><span class="mono">${escapeHtml(bot.handle)}</span><br /><span class="fp-statute">Numeric ID: <span id="botUid" class="mono">${bot.numericId ? escapeHtml(bot.numericId) : 'published here once configured'}</span></span></td>
                  <td><a class="cf-link" href="${joinHref('bot')}" data-route="${joinHref('bot')}">Open via /join?tier=bot</a>. See the steps below.</td>
                </tr>
                <tr>
                  <td>Official GitHub</td>
                  <td><a class="cf-link" href="${SITE_CONFIG.githubOrgUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(SITE_CONFIG.githubOrgUrl)}</a></td>
                  <td>All public source lives under this account.</td>
                </tr>
                <tr>
                  <td>Official Emails</td>
                  <td>
                    <a class="cf-link" href="mailto:${SITE_CONFIG.businessEmail}">${escapeHtml(SITE_CONFIG.businessEmail)}</a><br />
                    <span class="mono">${escapeHtml(SITE_CONFIG.contactEmail)}</span>
                  </td>
                  <td>Only addresses ending in <span class="mono">@causefoundrypbc.com</span>.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style="margin-top:14px;">${renderEmailPair({ variant: 'light', subject: 'Is this really Cause Foundry?' })}</div>
        </div>
      </section>

      <section class="fp-section" aria-labelledby="botVerifyTitle">
        <div class="wrap fp-grid fp-grid--2">
          <article class="fp-card fp-card--pine">
            <h2 id="botVerifyTitle" class="fp-h3">Verify ${escapeHtml(bot.handle)} in 3 steps</h2>
            <ol class="fp-body" style="margin:0;padding-left:20px;">
              <li>Open the bot only from <a class="cf-link" href="${joinHref('bot')}" data-route="${joinHref('bot')}">this site&rsquo;s /join?tier=bot link</a>, never from a link someone sent you.</li>
              <li>Check the username is exactly <span class="mono">${escapeHtml(bot.handle)}</span>. Look-alikes swap letters (rn for m, l for I) or add underscores.</li>
              <li>${bot.numericId ? `Confirm its numeric Telegram ID is <span class="mono">${escapeHtml(bot.numericId)}</span>. Names and photos can be copied; the number cannot.` : 'Once published above, confirm its numeric Telegram ID matches. Names and photos can be copied; the number cannot.'}</li>
            </ol>
          </article>
          <article class="fp-card fp-card--navy">
            <h2 class="fp-h3">Read the bot&rsquo;s source</h2>
            <p>The concierge bot is <span class="mono">${escapeHtml(hubBot.license)}</span> open source: <span class="mono">${escapeHtml(hubBot.path)}</span>.</p>
            <p>${hubBot.published ? 'Read every line of it on GitHub.' : 'The repository is being prepared for public release; until then this link opens the official GitHub account.'}</p>
            <div class="fp-card-actions">
              <a class="cf-btn cf-btn--ghost cf-btn--small" href="${hubBotHref}" target="_blank" rel="noopener noreferrer">${hubBot.published ? 'View telegram-hub-bot source' : 'Open GitHub: CauseFoundryPBC'}</a>
            </div>
          </article>
        </div>
      </section>

      <section class="fp-section fp-section--surface" aria-labelledby="spotTitle">
        <div class="wrap">
          <h2 id="spotTitle" class="fp-h2">Spot Impersonators &amp; 6-Digit Code Scams</h2>
          <ul class="fp-body">
            <li><strong>Unsolicited DMs are fake.</strong> Anyone who messages you first claiming to be an admin, founder or &ldquo;support&rdquo; is an impostor. Block and report.</li>
            <li><strong>Codes are keys to your account.</strong> A 6-digit Telegram or Google code lets a stranger take over your account. Nobody legitimate will ever ask you to read one back.</li>
            <li><strong>Money talk is a red flag.</strong> We never ask for crypto, gift cards, wire transfers or &ldquo;verification fees&rdquo;. Zero crypto, zero tokens, zero paywalls.</li>
          </ul>
        </div>
      </section>

      <section class="fp-section">
        <div class="wrap">
          ${renderLifelines({ id: 'lifelines', heading: 'Verified 24/7 Crisis & Pet-Loss Lifelines' })}
        </div>
      </section>
    </div>
  `;
}
