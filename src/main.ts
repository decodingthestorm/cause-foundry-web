import './styles/tokens.css';
import './styles/base.css';
import './styles/xray.css';
import './styles/founding.css';

import { bindCauseDrawer, closeCauseDrawer, renderCauseDrawerShell } from './components/CauseDrawer';
import {
  bindCommandPalette,
  closeCommandPalette,
  openCommandPalette,
  renderCommandPaletteShell,
} from './components/CommandPalette';
import { bindGlobalNav, renderFooter, renderHeader, syncActiveNavLink } from './components/Navbar';
import { initRouter, registerView, setRouteChangeListener } from './router';
import { copyCanonicalEmail } from './utils/clipboard';
import { initTheme } from './utils/theme';
import { toggleXray } from './utils/xray';
import { renderCausesView } from './views/CausesView';
import { renderCharterView } from './views/CharterView';
import { renderEcviGuideView } from './views/EcviGuideView';
import { renderHomeView } from './views/HomeView';
import { renderImpactView } from './views/ImpactView';
import { renderJoinView } from './views/JoinView';
import { renderManifestoView } from './views/ManifestoView';
import { renderMissionsView } from './views/MissionsView';
import { renderObservatoryView } from './views/ObservatoryView';
import { renderShelterView } from './views/ShelterView';
import { renderTeamView } from './views/TeamView';
import { renderTreasuryView } from './views/TreasuryView';

function isTextInputElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable
  );
}

function bootstrapApp(): void {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <div id="progressLine" aria-hidden="true"></div>
    <div id="toastBox" class="toast-box hidden" role="status" aria-live="polite"></div>

    <div id="xrayHud" aria-live="polite">
      <div class="xray-hud-inner">
        <span><strong>CAD X-RAY ACTIVE</strong> &bull; #F8F5EE / #14181F / #9A4A1C / #0D1117 &bull; AGPL-3.0-ONLY</span>
        <button type="button" id="closeXrayBtn" class="xray-exit-btn">EXIT [X]</button>
      </div>
    </div>

    ${renderHeader()}

    <main id="main-content" tabindex="-1"></main>

    ${renderFooter()}
    ${renderCauseDrawerShell()}
    ${renderCommandPaletteShell()}
  `;

  registerView('/', renderHomeView);
  registerView('/manifesto', renderManifestoView);
  registerView('/causes', renderCausesView);
  registerView('/causes/ecvi-2027', renderEcviGuideView);
  registerView('/treasury', renderTreasuryView);
  registerView('/impact', renderImpactView);
  registerView('/team', renderTeamView);
  registerView('/shelter', renderShelterView);
  registerView('/missions', renderMissionsView);
  registerView('/observatory', renderObservatoryView);
  registerView('/charter', renderCharterView);
  registerView('/join', renderJoinView);

  setRouteChangeListener((route) => {
    syncActiveNavLink(route);
  });

  initTheme();
  bindGlobalNav(openCommandPalette);
  bindCauseDrawer();
  bindCommandPalette();

  document.getElementById('closeXrayBtn')?.addEventListener('click', () => toggleXray(false));

  // Global delegated 1-click Copy Email handler for every CopyEmailButton instance
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-copy-email]')) {
      copyCanonicalEmail();
    }
  });

  // Top reading progress hairline
  window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const pct = (doc.scrollTop / (doc.scrollHeight - doc.clientHeight || 1)) * 100;
    const bar = document.getElementById('progressLine');
    if (bar) {
      bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }
  });

  // Global Keyboard Shortcuts (Cmd/Ctrl+K, X-Key Blueprint X-Ray, Esc)
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openCommandPalette();
      return;
    }

    if (event.key === 'Escape') {
      closeCommandPalette();
      closeCauseDrawer();
      document.getElementById('mediaModalBackdrop')?.classList.remove('open');
      return;
    }

    if (
      event.key.toLowerCase() === 'x' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !isTextInputElement(event.target)
    ) {
      event.preventDefault();
      toggleXray();
    }
  });

  initRouter();
}

bootstrapApp();
