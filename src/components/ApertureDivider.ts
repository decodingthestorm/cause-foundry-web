import { escapeHtml } from '../utils/escape';

export function renderApertureDivider(
  label: string,
  direction: 'light-to-dark' | 'dark-to-light',
): string {
  return `
    <div class="aperture-divider aperture-divider--${direction}" data-aperture aria-hidden="true">
      <div class="aperture-line"></div>
      <div class="aperture-badge">
        <span class="aperture-diamond"></span>
        <span>${escapeHtml(label)}</span>
        <span class="aperture-diamond"></span>
      </div>
    </div>
  `;
}

export function observeApertures(root: ParentNode = document): () => void {
  const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-aperture]'));
  if (targets.length === 0) return () => {};

  if (typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => el.classList.add('in-view'));
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.25 },
  );

  targets.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
