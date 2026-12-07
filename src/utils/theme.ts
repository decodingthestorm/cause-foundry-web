/**
 * Sunlit Sanctuary / Sovereign Observatory theme switch.
 *
 * With no stored choice the OS prefers-color-scheme decides (pure CSS in
 * tokens.css, so no flash). A click stores exactly one first-party preference
 * key, THEME_STORAGE_KEY, whose value is only ever 'light' or 'dark'. It is
 * never sent anywhere: this is the site's only use of web storage.
 */
export type ThemeName = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'cf-theme';

function isTheme(value: unknown): value is ThemeName {
  return value === 'light' || value === 'dark';
}

function readStoredTheme(): ThemeName | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: ThemeName): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage disabled: the choice still applies for this page view */
  }
}

export function systemTheme(): ThemeName {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentTheme(): ThemeName {
  const explicit = document.documentElement.getAttribute('data-theme');
  return isTheme(explicit) ? explicit : systemTheme();
}

function syncToggle(): void {
  const theme = currentTheme();
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  const dark = theme === 'dark';
  btn.setAttribute('aria-pressed', String(dark));
  btn.setAttribute('aria-label', dark ? 'Switch to Sunlit Sanctuary light theme' : 'Switch to Sovereign Observatory dark theme');
  const label = document.getElementById('themeToggleLabel');
  if (label) label.textContent = dark ? 'Observatory' : 'Sanctuary';
}

export function applyTheme(theme: ThemeName, persist: boolean): void {
  document.documentElement.setAttribute('data-theme', theme);
  if (persist) writeStoredTheme(theme);
  syncToggle();
}

/** Applies a stored choice (if any) and wires the navbar toggle. */
export function initTheme(): void {
  const stored = readStoredTheme();
  if (stored) document.documentElement.setAttribute('data-theme', stored);
  syncToggle();

  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  });

  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (!readStoredTheme()) syncToggle();
  });
}
