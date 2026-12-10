import { describe, expect, it } from 'vitest';
import { QUARANTINE_LABEL } from '../src/data/founding';

import { ROUTE_PATHS, mountView, readRepoFile } from './helpers';

function accessibleName(el: Element): string {
  const labelledBy = el.getAttribute('aria-labelledby');
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim();
  }
  return (
    el.getAttribute('aria-label') ??
    el.getAttribute('title') ??
    (el.textContent ?? '').replace(/\s+/g, ' ')
  ).trim();
}

function isHidden(el: Element): boolean {
  return el.closest('[aria-hidden="true"]') !== null;
}

describe('Document shell', () => {
  const html = readRepoFile('index.html');
  it('declares lang, charset, title and description', () => {
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<meta charset="UTF-8"/i);
    expect(html).toMatch(/<title>[^<]{10,}<\/title>/);
    expect(html).toMatch(/<meta\s+name="description"\s+content="[^"]{50,}"/);
  });
});

describe.each(ROUTE_PATHS)('Accessibility on %s', (route) => {
  it('has unique element ids', () => {
    const { cleanup } = mountView(route);
    const ids = Array.from(document.querySelectorAll('[id]'), (el) => el.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
    cleanup();
  });

  it('has exactly one <h1> inside <main>', () => {
    const { main, cleanup } = mountView(route);
    expect(main.querySelectorAll('h1').length).toBe(1);
    cleanup();
  });

  it('gives every button and link an accessible name', () => {
    const { cleanup } = mountView(route);
    for (const el of document.querySelectorAll('button, a[href], [role="button"]')) {
      if (isHidden(el)) continue;
      expect(accessibleName(el), el.outerHTML.slice(0, 140)).not.toBe('');
    }
    cleanup();
  });

  it('labels every form control', () => {
    const { cleanup } = mountView(route);
    const controls = document.querySelectorAll<HTMLElement>(
      'input:not([type="hidden"]), select, textarea',
    );
    for (const c of controls) {
      const hasLabelFor = c.id && document.querySelector(`label[for="${c.id}"]`);
      const wrapped = c.closest('label');
      const aria = c.getAttribute('aria-label') || c.getAttribute('aria-labelledby');
      expect(Boolean(hasLabelFor || wrapped || aria), c.outerHTML.slice(0, 140)).toBe(true);
    }
    cleanup();
  });

  it('gives every image, svg graphic and media element a text alternative or hides it', () => {
    const { cleanup } = mountView(route);
    for (const img of document.querySelectorAll('img')) {
      expect(img.hasAttribute('alt'), img.outerHTML.slice(0, 140)).toBe(true);
    }
    for (const el of document.querySelectorAll('canvas, video, iframe')) {
      const ok =
        isHidden(el) || el.hasAttribute('aria-label') || el.hasAttribute('title') || el.getAttribute('role') === 'presentation';
      expect(ok, el.outerHTML.slice(0, 140)).toBe(true);
    }
    cleanup();
  });

  it('only references ids that exist from aria-labelledby / aria-controls / aria-describedby / label[for]', () => {
    const { cleanup } = mountView(route);
    for (const el of document.querySelectorAll('[aria-labelledby], [aria-controls], [aria-describedby]')) {
      for (const attr of ['aria-labelledby', 'aria-controls', 'aria-describedby']) {
        const value = el.getAttribute(attr);
        if (!value) continue;
        for (const id of value.split(/\s+/)) {
          expect(document.getElementById(id), `${attr}="${id}"`).not.toBeNull();
        }
      }
    }
    for (const label of document.querySelectorAll('label[for]')) {
      expect(document.getElementById(label.getAttribute('for')!), `label for=${label.getAttribute('for')}`).not.toBeNull();
    }
    cleanup();
  });

  it('uses no positive tabindex and keeps toggle state on aria-pressed buttons valid', () => {
    const { cleanup } = mountView(route);
    for (const el of document.querySelectorAll('[tabindex]')) {
      expect(Number(el.getAttribute('tabindex'))).toBeLessThanOrEqual(0);
    }
    for (const el of document.querySelectorAll('[aria-pressed]')) {
      expect(['true', 'false', 'mixed']).toContain(el.getAttribute('aria-pressed'));
    }
    cleanup();
  });

  it('makes custom interactive cards keyboard reachable', () => {
    const { cleanup } = mountView(route);
    for (const el of document.querySelectorAll('[role="button"]')) {
      expect(el.getAttribute('tabindex'), el.outerHTML.slice(0, 140)).toBe('0');
    }
    cleanup();
  });
});

describe('Shared chrome', () => {
  it('provides a toast live region, a skip link, and a focusable <main id="main-content">', () => {
    const { main, cleanup } = mountView('/');
    expect(main.id).toBe('main-content');
    expect(document.querySelector('a.skip-link[href="#main-content"]')).not.toBeNull();
    expect(document.getElementById('toastBox')!.getAttribute('aria-live')).toBe('polite');
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(document.querySelector('nav')).not.toBeNull();
    cleanup();
  });

  it('supports Enter and Space keydown navigation on .brand[data-route]', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    const { vi } = await import('vitest');
    vi.resetModules();
    await import('../src/main');
    const brand = document.querySelector<HTMLElement>('.brand[data-route="/"]')!;
    expect(brand).not.toBeNull();
    brand.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(window.location.pathname).toBe('/');
    brand.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(window.location.pathname).toBe('/');
  });

  it('honours prefers-reduced-motion in CSS', () => {
    const css = readRepoFile('src/styles/base.css');
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it('keeps a visible keyboard focus style', () => {
    const css = readRepoFile('src/styles/base.css') + readRepoFile('src/styles/tokens.css');
    expect(css).toMatch(/:focus-visible/);
  });
});

describe('Cause drawer dialog', () => {
  it('is named before opening and labelled by the rendered cause title once open', async () => {
    const { openCauseDrawer } = await import('../src/components/CauseDrawer');
    const { cleanup } = mountView('/missions');
    const dialog = document.getElementById('causeDrawerBackdrop')!;
    expect(dialog.getAttribute('aria-label') || dialog.getAttribute('aria-labelledby')).toBeTruthy();

    openCauseDrawer('01');
    const labelId = dialog.getAttribute('aria-labelledby');
    expect(labelId).toBe('drawerCauseTitle');
    expect(document.getElementById(labelId!)!.textContent?.trim()).toBe(QUARANTINE_LABEL);
    expect(dialog.textContent).not.toMatch(/Biophotonics|ASCLEPIUS|RX-160/);
    expect(dialog.textContent).toMatch(/SOP-REG-01/);
    expect(document.activeElement?.id).toBe('drawerCloseBtn');
    cleanup();
  });
});
