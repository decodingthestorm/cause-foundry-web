import { SITE_CONFIG } from '../config/siteConfig';
import { ROUTES, navigateTo, type RoutePath } from '../router';
import { isAcousticsEnabled, setAcousticsEnabled, playAcoustic } from '../utils/acoustics';
import { showToast } from '../utils/clipboard';
import { escapeHtml } from '../utils/escape';
import { toggleXray } from '../utils/xray';
import { renderEmailPair } from './CopyEmailButton';

export function renderHeader(): string {
  return `
    <div class="top-ribbon" data-xray="CONSTITUTIONAL TICKER • DGCL §§ 361–368">
      <div class="wrap ribbon-inner">
        <div class="ribbon-status">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>CAUSE FOUNDRY, PBC • DELAWARE PBC (DGCL §§ 361–368) • AGPL-3.0-ONLY • ZERO TOKENS</span>
        </div>
        <div>
          ${renderEmailPair({ variant: 'ribbon', compact: true })}
        </div>
      </div>
    </div>

    <header class="site-nav" data-xray="STICKY GLASS NAVBAR • SAFARI + CHROMIUM BLUR">
      <div class="wrap nav-inner">
        <a href="/" class="brand" data-route="/" aria-label="Cause Foundry, PBC Home">
          <svg width="36" height="36" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="29" stroke="#C89B3C" stroke-width="1.6" />
            <circle cx="32" cy="32" r="23" stroke="#C89B3C" stroke-width="0.75" stroke-dasharray="3 3" />
            <path d="M32 10L19 50M32 10L45 50M21 36H43" stroke="#F8F5EE" stroke-width="2.2" stroke-linecap="round" />
            <circle cx="32" cy="27" r="4.5" fill="#2E6F5E" stroke="#C89B3C" stroke-width="1.5" />
          </svg>
          <div>
            <span class="brand-title">CAUSE FOUNDRY, PBC</span>
            <span class="brand-sub">OPEN BENCHMARKED COMMONS</span>
          </div>
        </a>

        <nav class="view-nav" aria-label="Primary pages">
          ${ROUTES.map((r) => {
            const ctaClass = r.path === '/join' ? ' nav-link-cta' : '';
            return `<a href="${r.path}" class="nav-link${ctaClass}" data-route="${r.path}">${escapeHtml(r.label)}</a>`;
          }).join('')}
        </nav>

        <div class="nav-controls">
          <button type="button" id="openCmdBtn" class="ctrl-btn" title="Open Sovereign Command Palette (Cmd+K / Ctrl+K)">
            <span>&#8984;K</span>
            <span class="hidden-xs">Jump</span>
          </button>
          <button type="button" id="xrayToggleBtn" class="ctrl-btn" aria-pressed="false" title="Toggle Architectural Blueprint X-Ray Mode (Hotkey: X)">
            <span>[X]</span>
            <span class="hidden-xs">X-Ray</span>
          </button>
          <button type="button" id="soundToggleBtn" class="ctrl-btn" aria-pressed="false" title="Atelier Acoustics (Muted by default)">
            <span id="soundIcon" aria-hidden="true">&#128263;</span>
            <span id="soundLabel">Muted</span>
          </button>
          <button
            type="button"
            id="mobileMenuBtn"
            class="mobile-menu-btn"
            aria-expanded="false"
            aria-controls="mobileDrawer"
            aria-label="Open navigation menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      <div id="mobileDrawer" class="mobile-drawer hidden">
        <div class="mobile-drawer-grid">
          ${ROUTES.map(
            (r) =>
              `<a href="${r.path}" class="mobile-drawer-link" data-route="${r.path}">${escapeHtml(r.label)}</a>`,
          ).join('')}
        </div>
      </div>
    </header>
  `;
}

export function renderFooter(): string {
  return `
    <footer class="site-footer" data-xray="SEC 7.0 • GLOBAL CONSTITUTIONAL FOOTER">
      <div class="wrap">
        <div class="footer-grid">
          <div>
            <div class="serif" style="font-size:1.25rem;font-weight:700;color:var(--alabaster);margin-bottom:8px;">
              CAUSE FOUNDRY, PBC
            </div>
            <p style="font-size:0.88rem;max-width:430px;margin:0 0 14px;color:rgba(248,245,238,0.78);">
              ${escapeHtml(SITE_CONFIG.legalStatus)}. Built under one constitutional motto:
              <em style="color:var(--gold-light);">&ldquo;${escapeHtml(SITE_CONFIG.motto)}&rdquo;</em>
            </p>
            <div style="margin-bottom:14px;">
              ${renderEmailPair({ variant: 'dark', subject: 'Hello Cause Foundry, PBC' })}
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a
                href="${SITE_CONFIG.xUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-ghost"
                style="padding:7px 12px;font-size:0.78rem;"
              >
                X ${escapeHtml(SITE_CONFIG.xHandle)}
              </a>
              <a
                href="${SITE_CONFIG.githubRepoUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-ghost"
                style="padding:7px 12px;font-size:0.78rem;"
              >
                GitHub Ledger
              </a>
              <a
                href="${SITE_CONFIG.codebergRepoUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-ghost"
                style="padding:7px 12px;font-size:0.78rem;"
              >
                Codeberg Mirror
              </a>
            </div>
          </div>

          <div>
            <div class="mono" style="font-size:0.74rem;color:var(--gold);margin-bottom:12px;">NAVIGATION</div>
            <ul class="footer-links">
              ${ROUTES.map(
                (r) =>
                  `<li><a href="${r.path}" data-route="${r.path}">${escapeHtml(r.label)} — ${escapeHtml(r.title)}</a></li>`,
              ).join('')}
            </ul>
          </div>

          <div>
            <div class="mono" style="font-size:0.74rem;color:var(--gold);margin-bottom:12px;">HARD MORAL &amp; LEGAL LOCKS</div>
            <ul class="footer-links" style="color:rgba(248,245,238,0.75);">
              <li>Track A Commons: AGPL-3.0-only ($0 Forever)</li>
              <li>Track B Commercial: &le;4.0x Verified Cost-Plus</li>
              <li>Treasury Lock: 80% Builders / 15% CI / 5% Ops</li>
              <li>Pilots #01 &amp; #02: SOP-REG-01 Quarantined Bench R&amp;D</li>
              <li>Zero Speculative Tokens • Zero Coin-Voting DAOs</li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2026 CAUSE FOUNDRY, PBC (IN FORMATION) • PROOF OVER PITCH DECKS</span>
          <span>&#8984;K COMMAND PALETTE • X BLUEPRINT X-RAY • ESC CLOSE</span>
        </div>
      </div>
    </footer>
  `;
}

export function bindGlobalNav(onOpenCmd: () => void): void {
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const routeEl = target.closest<HTMLElement>('[data-route]');
    if (routeEl) {
      if (event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
        return;
      }
      event.preventDefault();
      const route = routeEl.dataset.route ?? '/';
      const anchor = routeEl.dataset.anchor;
      navigateTo(route, anchor);
      if (mobileDrawer && mobileMenuBtn) {
        mobileDrawer.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  mobileMenuBtn?.addEventListener('click', () => {
    if (!mobileDrawer) return;
    const isHidden = mobileDrawer.classList.toggle('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    playAcoustic('tick');
  });

  document.getElementById('openCmdBtn')?.addEventListener('click', onOpenCmd);
  document.getElementById('xrayToggleBtn')?.addEventListener('click', () => toggleXray());

  const soundBtn = document.getElementById('soundToggleBtn');
  soundBtn?.addEventListener('click', () => {
    const next = !isAcousticsEnabled();
    setAcousticsEnabled(next);
    soundBtn.setAttribute('aria-pressed', String(next));
    const icon = document.getElementById('soundIcon');
    const label = document.getElementById('soundLabel');
    if (icon) icon.textContent = next ? '\u{1F50A}' : '\u{1F507}';
    if (label) label.textContent = next ? 'Acoustics ON' : 'Muted';
    showToast(
      next
        ? 'Atelier Acoustics enabled — subtle mechanical ticks active.'
        : 'Atelier Acoustics muted.',
    );
  });
}

export function syncActiveNavLink(activeRoute: RoutePath): void {
  document.querySelectorAll<HTMLElement>('[data-route]').forEach((el) => {
    const isActive = el.dataset.route === activeRoute;
    el.classList.toggle('active', isActive);
    if (isActive) {
      el.setAttribute('aria-current', 'page');
    } else {
      el.removeAttribute('aria-current');
    }
  });
}
