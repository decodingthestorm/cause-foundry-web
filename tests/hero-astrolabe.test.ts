import { afterEach, describe, expect, it, vi } from 'vitest';

import { mountHeroAstrolabe, renderHeroAstrolabe } from '../src/components/HeroAstrolabe';

function makeMock2dContext() {
  return {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;
}

describe('HeroAstrolabe canvas dimension retention, tab-return & parallax', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  });

  it('retains last-valid dimensions instead of blanking when container reports 0x0', () => {
    document.body.innerHTML = renderHeroAstrolabe();
    const canvas = document.getElementById('heroAstrolabeCanvas') as HTMLCanvasElement;
    const hero = canvas.closest<HTMLElement>('.hero')!;
    const ctx = makeMock2dContext();
    vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);

    let box = { width: 960, height: 540 };
    vi.spyOn(hero, 'getBoundingClientRect').mockImplementation(
      () => ({ width: box.width, height: box.height, left: 0, top: 0, right: box.width, bottom: box.height, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect,
    );

    let observerCb: ResizeObserverCallback | null = null;
    const OrigRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        observerCb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    const cleanup = mountHeroAstrolabe();
    expect(canvas.width).toBeGreaterThanOrEqual(960);
    expect(canvas.height).toBeGreaterThanOrEqual(540);
    const savedWidth = canvas.width;
    const savedHeight = canvas.height;

    // Simulate hidden tab / collapsed view returning 0x0
    box = { width: 0, height: 0 };
    observerCb?.([], {} as ResizeObserver);
    expect(canvas.width).toBe(savedWidth);
    expect(canvas.height).toBe(savedHeight);

    // Restore on visibilitychange
    box = { width: 1024, height: 600 };
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(canvas.width).toBeGreaterThanOrEqual(1024);
    expect(canvas.height).toBeGreaterThanOrEqual(600);

    cleanup();
    globalThis.ResizeObserver = OrigRO;
  });

  it('tracks mousemove parallax when motion is allowed and disables it under prefers-reduced-motion', () => {
    document.body.innerHTML = renderHeroAstrolabe();
    const canvas = document.getElementById('heroAstrolabeCanvas') as HTMLCanvasElement;
    const hero = canvas.closest<HTMLElement>('.hero')!;
    const ctx = makeMock2dContext();
    vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);
    vi.spyOn(hero, 'getBoundingClientRect').mockReturnValue({
      width: 800,
      height: 400,
      left: 0,
      top: 0,
      right: 800,
      bottom: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const cleanup = mountHeroAstrolabe();
    hero.dispatchEvent(new MouseEvent('mousemove', { clientX: 760, clientY: 360, bubbles: true }));
    expect(rafCallbacks.length).toBeGreaterThan(0);
    rafCallbacks.shift()?.(16);
    const arcCallsMoving = (ctx.arc as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0]);
    cleanup();

    // Reduced motion mode: no animation loop scheduled and ring center stays locked
    const origMatchMedia = window.matchMedia;
    window.matchMedia = (query: string) =>
      ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList;

    document.body.innerHTML = renderHeroAstrolabe();
    const canvas2 = document.getElementById('heroAstrolabeCanvas') as HTMLCanvasElement;
    const hero2 = canvas2.closest<HTMLElement>('.hero')!;
    const ctx2 = makeMock2dContext();
    vi.spyOn(canvas2, 'getContext').mockReturnValue(ctx2);
    vi.spyOn(hero2, 'getBoundingClientRect').mockReturnValue({
      width: 800,
      height: 400,
      left: 0,
      top: 0,
      right: 800,
      bottom: 400,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    rafCallbacks.length = 0;
    const cleanup2 = mountHeroAstrolabe();
    expect(rafCallbacks.length).toBe(0);
    expect(arcCallsMoving.length).toBeGreaterThan(0);
    // Ring cx without parallax is 800 * 0.76 = 608
    expect((ctx2.arc as ReturnType<typeof vi.fn>).mock.calls[0]?.[0]).toBeCloseTo(608, 1);
    cleanup2();
    window.matchMedia = origMatchMedia;
  });
});
