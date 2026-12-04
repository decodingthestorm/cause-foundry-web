import { playAcoustic } from './utils/acoustics';

export type RoutePath =
  | '/'
  | '/shelter'
  | '/missions'
  | '/observatory'
  | '/charter'
  | '/join';

export interface RouteMeta {
  path: RoutePath;
  title: string;
  label: string;
  hashAlias: string;
}

export const ROUTES: RouteMeta[] = [
  { path: '/', title: 'The Hearth & Big Picture', label: 'The Hearth', hashAlias: 'home' },
  { path: '/shelter', title: 'Zero-Kill Shelter Bridge & Essay', label: 'Zero-Kill Bridge', hashAlias: 'shelter' },
  { path: '/missions', title: 'The 9 Founding Causes & Hardware Bench', label: '9 Causes', hashAlias: 'missions' },
  { path: '/observatory', title: 'Live Sovereign Observatory', label: 'Observatory', hashAlias: 'observatory' },
  { path: '/charter', title: 'Constitutional Charter & 48-Mo Runway', label: 'Charter', hashAlias: 'charter' },
  { path: '/join', title: 'Stand on the Bridge & Boarding Pass', label: 'Stand on Bridge', hashAlias: 'join' },
];

export type ViewCleanup = () => void;
export type ViewRenderer = (container: HTMLElement) => ViewCleanup | void;

const viewRegistry = new Map<RoutePath, ViewRenderer>();
let activeCleanup: ViewCleanup | null = null;
let currentRoute: RoutePath = '/';
let onRouteChanged: ((route: RoutePath) => void) | null = null;

export function registerView(path: RoutePath, renderer: ViewRenderer): void {
  viewRegistry.set(path, renderer);
}

export function setRouteChangeListener(cb: (route: RoutePath) => void): void {
  onRouteChanged = cb;
}

export function normalizeRoute(rawInput: string): RoutePath {
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned || cleaned === '/' || cleaned === '#home' || cleaned === '#/home' || cleaned === 'home') {
    return '/';
  }

  // Handle hash aliases like #shelter, #/shelter, #missions, etc.
  const withoutHash = cleaned.startsWith('#') ? cleaned.slice(1) : cleaned;
  const pathPart = (withoutHash.split('#')[0] ?? '').replace(/\/+$/, '') || '/';
  const normalized = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  const matched = ROUTES.find(
    (r) => r.path === normalized || `/${r.hashAlias}` === normalized,
  );
  return matched ? matched.path : '/';
}

function resolveInitialRoute(): RoutePath {
  const { pathname, hash } = window.location;
  if (pathname && pathname !== '/' && pathname !== '/index.html') {
    return normalizeRoute(pathname);
  }
  if (hash) {
    const hashRoute = hash.split('#')[1] ?? '';
    const candidate = normalizeRoute(`#${hashRoute}`);
    if (candidate !== '/' || hash === '#home' || hash === '#/') {
      return candidate;
    }
  }
  return '/';
}

export function getCurrentRoute(): RoutePath {
  return currentRoute;
}

export function renderRoute(
  route: RoutePath,
  options?: { anchorId?: string; pushHistory?: boolean },
): void {
  const mainEl = document.getElementById('appMain');
  if (!mainEl) return;

  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  currentRoute = route;
  const renderer = viewRegistry.get(route) ?? viewRegistry.get('/');
  if (renderer) {
    const cleanup = renderer(mainEl);
    activeCleanup = typeof cleanup === 'function' ? cleanup : null;
  }

  const meta = ROUTES.find((r) => r.path === route) ?? ROUTES[0]!;
  document.title = `${meta.title} — Cause Foundry, PBC`;

  if (options?.pushHistory !== false) {
    const targetUrl = options?.anchorId ? `${route}#${options.anchorId}` : route;
    try {
      if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({ route }, '', targetUrl);
      }
    } catch {
      window.location.hash = `#${meta.hashAlias}`;
    }
  }

  onRouteChanged?.(route);

  if (options?.anchorId) {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(options.anchorId!);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function navigateTo(target: string, anchorId?: string): void {
  const route = normalizeRoute(target);
  playAcoustic('tick');
  renderRoute(route, { anchorId, pushHistory: true });
}

export function initRouter(): void {
  const initial = resolveInitialRoute();
  renderRoute(initial, { pushHistory: false });

  window.addEventListener('popstate', () => {
    const next = resolveInitialRoute();
    renderRoute(next, { pushHistory: false });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    if (!hash) return;
    const raw = hash.slice(1);
    const matched = ROUTES.find((r) => r.hashAlias === raw || r.path === raw);
    if (matched) {
      renderRoute(matched.path, { pushHistory: false });
    }
  });
}
