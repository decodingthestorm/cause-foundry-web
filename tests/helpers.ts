import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import { renderCauseDrawerShell } from '../src/components/CauseDrawer';
import { renderCommandPaletteShell } from '../src/components/CommandPalette';
import { renderFooter, renderHeader } from '../src/components/Navbar';
import type { RoutePath, ViewRenderer } from '../src/router';
import { renderCausesView } from '../src/views/CausesView';
import { renderCharterView } from '../src/views/CharterView';
import { renderEcviGuideView } from '../src/views/EcviGuideView';
import { renderHomeView } from '../src/views/HomeView';
import { renderImpactView } from '../src/views/ImpactView';
import { renderJoinView } from '../src/views/JoinView';
import { renderManifestoView } from '../src/views/ManifestoView';
import { renderMissionsView } from '../src/views/MissionsView';
import { renderObservatoryView } from '../src/views/ObservatoryView';
import { renderShelterView } from '../src/views/ShelterView';
import { renderTeamView } from '../src/views/TeamView';
import { renderTreasuryView } from '../src/views/TreasuryView';

export const ROOT = resolve(__dirname, '..');

export const VIEWS: Record<RoutePath, ViewRenderer> = {
  '/': renderHomeView,
  '/manifesto': renderManifestoView,
  '/causes': renderCausesView,
  '/causes/ecvi-2027': renderEcviGuideView,
  '/treasury': renderTreasuryView,
  '/impact': renderImpactView,
  '/team': renderTeamView,
  '/shelter': renderShelterView,
  '/missions': renderMissionsView,
  '/observatory': renderObservatoryView,
  '/charter': renderCharterView,
  '/join': renderJoinView,
};

export const ROUTE_PATHS = Object.keys(VIEWS) as RoutePath[];

/** Mounts the full app chrome plus one view, exactly as main.ts lays it out. */
export function mountView(route: RoutePath): { main: HTMLElement; cleanup: () => void } {
  document.body.innerHTML = `
    <div id="app">
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <div id="toastBox" class="toast-box hidden" role="status" aria-live="polite"></div>
      ${renderHeader()}
      <main id="main-content" tabindex="-1"></main>
      ${renderFooter()}
      ${renderCauseDrawerShell()}
      ${renderCommandPaletteShell()}
    </div>
  `;
  const main = document.getElementById('main-content')!;
  const result = VIEWS[route](main);
  return { main, cleanup: typeof result === 'function' ? result : () => {} };
}

export function readRepoFile(rel: string): string {
  return readFileSync(join(ROOT, rel), 'utf8');
}

export function listFiles(relDir: string, exts: string[]): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (exts.some((e) => name.endsWith(e))) out.push(relative(ROOT, full).split('\\').join('/'));
    }
  };
  walk(join(ROOT, relDir));
  return out;
}

/** Every first-party source/deploy file that ships text to visitors. */
export function shippedTextFiles(): string[] {
  return [
    ...listFiles('src', ['.ts', '.css']),
    ...listFiles('public', ['.md', '.txt', '.html', '.json', '_redirects', '_headers']),
    'index.html',
    'wrangler.jsonc',
  ];
}
