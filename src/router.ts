import { playAcoustic } from './utils/acoustics';

export type RoutePath =
  | '/'
  | '/manifesto'
  | '/charter'
  | '/causes'
  | '/causes/ecvi-2027'
  | '/treasury'
  | '/impact'
  | '/team'
  | '/join'
  | '/shelter'
  | '/missions'
  | '/observatory';

export interface RouteMeta {
  path: RoutePath;
  title: string;
  label: string;
  hashAlias: string;
  /** Shown in the primary navbar (everything is always in the footer). */
  primaryNav: boolean;
}

export const ROUTES: RouteMeta[] = [
  { path: '/', title: 'Be a Problem Solver, Not a Problem Creator', label: 'Home', hashAlias: 'home', primaryNav: true },
  { path: '/manifesto', title: 'The Cause Foundry Manifesto', label: 'Manifesto', hashAlias: 'manifesto', primaryNav: true },
  { path: '/charter', title: 'Constitutional Charter (805 ILCS 40)', label: 'Charter', hashAlias: 'charter', primaryNav: true },
  { path: '/causes', title: 'The 9 Founding Causes', label: 'Causes', hashAlias: 'causes', primaryNav: true },
  { path: '/causes/ecvi-2027', title: 'Metro East Shelter & Rescue Jan. 1, 2027 eCVI Readiness Guide', label: 'eCVI 2027 Guide', hashAlias: 'ecvi-2027', primaryNav: false },
  { path: '/treasury', title: '80 / 15 / 5 Cause Treasury Explorer', label: 'Treasury', hashAlias: 'treasury', primaryNav: true },
  { path: '/impact', title: 'Annual Benefit Report & Civic Reality Scorecard', label: 'Impact', hashAlias: 'impact', primaryNav: true },
  { path: '/team', title: 'Official Anti-Scam Registry & Human Lifelines', label: 'Team', hashAlias: 'team', primaryNav: true },
  { path: '/join', title: 'Choose Your Entrance', label: 'Join', hashAlias: 'join', primaryNav: true },
  { path: '/shelter', title: 'Zero-Kill Shelter Bridge & Essay', label: 'Zero-Kill Bridge', hashAlias: 'shelter', primaryNav: false },
  { path: '/missions', title: 'The 9 Founding Causes & Hardware Bench', label: 'Hardware Bench', hashAlias: 'missions', primaryNav: false },
  { path: '/observatory', title: 'Live Sovereign Observatory', label: 'Observatory', hashAlias: 'observatory', primaryNav: false },
];

export const SITE_TITLE_SUFFIX = 'Cause Foundry, Inc.';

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

export function isRoutePath(value: string): value is RoutePath {
  return ROUTES.some((r) => r.path === value);
}

export function normalizeRoute(rawInput: string): RoutePath {
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned || cleaned === '/' || cleaned === '#home' || cleaned === '#/home' || cleaned === 'home') {
    return '/';
  }

  // Handle hash aliases like #shelter, #/shelter, #missions, etc.
  const withoutHash = cleaned.startsWith('#') ? cleaned.slice(1) : cleaned;
  const pathPart = (withoutHash.split(/[?#]/)[0] ?? '').replace(/\/+$/, '') || '/';
  const normalized = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  const matched = ROUTES.find(
    (r) => r.path === normalized || `/${r.hashAlias}` === normalized,
  );
  return matched ? matched.path : '/';
}

/** Splits an internal href such as `/join?tier=core#doors` into its parts. */
export function parseInternalHref(href: string): { route: RoutePath; search: string; anchorId?: string } {
  const hashIdx = href.indexOf('#');
  const beforeHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
  const anchorId = hashIdx >= 0 ? href.slice(hashIdx + 1) || undefined : undefined;
  const qIdx = beforeHash.indexOf('?');
  const search = qIdx >= 0 ? beforeHash.slice(qIdx) : '';
  const pathOnly = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
  return { route: normalizeRoute(pathOnly || '/'), search: search === '?' ? '' : search, anchorId };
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

export function routeMeta(route: RoutePath): RouteMeta {
  return ROUTES.find((r) => r.path === route) ?? ROUTES[0]!;
}

export function renderRoute(
  route: RoutePath,
  options?: { anchorId?: string; pushHistory?: boolean; search?: string },
): void {
  const mainEl = document.getElementById('main-content') ?? document.getElementById('appMain');
  if (!mainEl) return;

  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  // Push first so views that read location.search see the new query.
  const meta = routeMeta(route);
  if (options?.pushHistory !== false) {
    const search = options?.search ?? '';
    const targetUrl = `${route}${search}${options?.anchorId ? `#${options.anchorId}` : ''}`;
    try {
      if (window.location.pathname + window.location.search + window.location.hash !== targetUrl) {
        window.history.pushState({ route }, '', targetUrl);
      }
    } catch {
      window.location.hash = `#${meta.hashAlias}`;
    }
  }

  currentRoute = route;
  const renderer = viewRegistry.get(route) ?? viewRegistry.get('/');
  if (renderer) {
    const cleanup = renderer(mainEl);
    activeCleanup = typeof cleanup === 'function' ? cleanup : null;
  }

  document.title = `${meta.title} — ${SITE_TITLE_SUFFIX}`;

  onRouteChanged?.(route);

  const anchorId = options?.anchorId ?? (options?.pushHistory === false ? window.location.hash.slice(1) : '');
  const target = anchorId ? document.getElementById(anchorId) : null;
  if (target) {
    window.requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function navigateTo(target: string, anchorId?: string): void {
  const parsed = parseInternalHref(target);
  playAcoustic('tick');
  renderRoute(parsed.route, { anchorId: anchorId ?? parsed.anchorId, search: parsed.search, pushHistory: true });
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
