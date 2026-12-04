/**
 * jsdom shims for browser APIs the views touch but jsdom does not implement.
 * These are environment stubs only; they never alter an assertion.
 */
import { afterEach, vi } from 'vitest';

if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
}

class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return [];
  }
}
if (!('ResizeObserver' in window)) {
  (window as unknown as { ResizeObserver: unknown }).ResizeObserver = NoopObserver;
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = NoopObserver;
}

// jsdom logs "Not implemented" for these; make them silent no-ops.
window.scrollTo = (() => {}) as typeof window.scrollTo;
Element.prototype.scrollIntoView = function scrollIntoView(): void {};
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.body.className = '';
});

// jsdom's Blob is not Node's Blob, so Node's URL.createObjectURL rejects it.
// Provide the browser-shaped behaviour (opaque blob: URL) for jsdom only.
let blobCounter = 0;
URL.createObjectURL = (() => `blob:jsdom/${++blobCounter}`) as typeof URL.createObjectURL;
URL.revokeObjectURL = (() => {}) as typeof URL.revokeObjectURL;
