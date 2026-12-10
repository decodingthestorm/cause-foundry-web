import { describe, expect, it } from 'vitest';

import { ROUTE_PATHS, mountView, readRepoFile } from './helpers';

/** 375px phone minus the 16px gutters `.wrap` keeps at <=520px. */
const PHONE_CONTENT_WIDTH = 375 - 2 * 16;

const CSS_FILES = ['src/styles/tokens.css', 'src/styles/base.css', 'src/styles/xray.css'];

interface CssRule {
  selector: string;
  body: string;
}

/** Flat rule extraction good enough for width audits (ignores @media nesting). */
function cssRules(css: string): CssRule[] {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return Array.from(stripped.matchAll(/([^{}@]+)\{([^{}]*)\}/g), (m) => ({
    selector: m[1]!.trim(),
    body: m[2]!,
  }));
}

function pxValues(body: string, prop: 'width' | 'min-width'): number[] {
  const re = new RegExp(`(?:^|[;\\s])${prop}\\s*:\\s*(\\d+(?:\\.\\d+)?)px`, 'g');
  return Array.from(body.matchAll(re), (m) => Number(m[1]));
}

describe('Viewport & breakpoints', () => {
  it('index.html sets a responsive, zoomable viewport', () => {
    const html = readRepoFile('index.html');
    expect(html).toMatch(/<meta name="viewport" content="width=device-width, initial-scale=1\.0"/);
    expect(html).not.toMatch(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:\.0)?\b/);
  });

  it('defines the 1024 / 768 / 520px reflow breakpoints', () => {
    const css = readRepoFile('src/styles/base.css');
    for (const bp of [1024, 768, 520]) expect(css).toContain(`@media (max-width: ${bp}px)`);
  });

  it('clips horizontal overflow at the root and constrains media', () => {
    const css = readRepoFile('src/styles/base.css');
    expect(css).toMatch(/html\s*\{[^}]*overflow-x:\s*clip/);
    expect(css).toMatch(/body\s*\{[^}]*overflow-x:\s*clip/);
    expect(css).toMatch(/img,\s*svg,\s*video,\s*canvas\s*\{[^}]*max-width:\s*100%/);
    expect(css).toMatch(/\*,\s*\*::before,\s*\*::after\s*\{[^}]*box-sizing:\s*border-box/);
  });
});

describe('Stylesheet width audit (WCAG 1.4.10 Reflow @ 320–375px)', () => {
  const rules = CSS_FILES.flatMap((f) => cssRules(readRepoFile(f)).map((r) => ({ ...r, file: f })));

  it('never forces a fixed width or min-width wider than a phone', () => {
    const offenders = rules.flatMap((r) =>
      [...pxValues(r.body, 'width'), ...pxValues(r.body, 'min-width')]
        .filter((px) => px > PHONE_CONTENT_WIDTH)
        // Wide data tables are allowed only because .table-scroll wraps them (asserted below).
        .filter(() => !/\.obs-table\b/.test(r.selector))
        .map((px) => `${r.file} ${r.selector} → ${px}px`),
    );
    expect(offenders).toEqual([]);
  });

  it('grid tracks use minmax(0, …) or shrinkable units so columns can collapse', () => {
    const offenders = rules
      .filter((r) => /grid-template-columns/.test(r.body))
      .filter((r) => /grid-template-columns:[^;]*\b\d{3,}px\b/.test(r.body) && !/min\(/.test(r.body))
      .map((r) => r.selector);
    expect(offenders).toEqual([]);
  });

  it('scroll container for wide tables enables horizontal touch scrolling', () => {
    const css = readRepoFile('src/styles/base.css');
    expect(css).toMatch(/\.table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  });
});

describe.each(ROUTE_PATHS)('Rendered markup reflow on %s', (route) => {
  it('wraps every wide .obs-table in a .table-scroll container', () => {
    const { cleanup } = mountView(route);
    for (const table of document.querySelectorAll('.obs-table')) {
      expect(table.closest('.table-scroll'), table.outerHTML.slice(0, 100)).not.toBeNull();
    }
    cleanup();
  });

  it('has no inline width/min-width wider than a phone', () => {
    const { cleanup } = mountView(route);
    const offenders: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('#app [style], #app [width]')) {
      const style = el.getAttribute('style') ?? '';
      for (const px of [...pxValues(style, 'width'), ...pxValues(style, 'min-width')]) {
        if (px > PHONE_CONTENT_WIDTH) offenders.push(`${el.tagName}#${el.id} ${px}px`);
      }
      const widthAttr = Number(el.getAttribute('width'));
      if (el.tagName !== 'IFRAME' && widthAttr > PHONE_CONTENT_WIDTH) {
        offenders.push(`${el.tagName}#${el.id} width=${widthAttr}`);
      }
    }
    expect(offenders).toEqual([]);
    cleanup();
  });

  it('uses fluid clamp() for oversized display headings', () => {
    const { cleanup } = mountView(route);
    for (const h of document.querySelectorAll<HTMLElement>('h1[style*="font-size"]')) {
      expect(h.getAttribute('style')).toMatch(/font-size:\s*clamp\(/);
    }
    cleanup();
  });

  it('uses zero inline multi-column grid-template-columns styles', () => {
    const { cleanup } = mountView(route);
    for (const el of document.querySelectorAll<HTMLElement>('#app [style*="grid-template-columns"]')) {
      const style = el.getAttribute('style') ?? '';
      expect(style, el.outerHTML.slice(0, 120)).not.toMatch(/grid-template-columns\s*:\s*[^;]*(?:\b1\.2fr\b|\s+\d)/);
    }
    cleanup();
  });
});
