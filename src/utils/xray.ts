import { playAcoustic } from './acoustics';
import { showToast } from './clipboard';

export function isXrayActive(): boolean {
  return document.body.classList.contains('xray-mode');
}

export function toggleXray(forceState?: boolean): boolean {
  const next = typeof forceState === 'boolean' ? forceState : !isXrayActive();
  document.body.classList.toggle('xray-mode', next);

  const toggleBtn = document.getElementById('xrayToggleBtn');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-pressed', String(next));
  }

  playAcoustic(next ? 'chord' : 'tick');
  showToast(
    next
      ? 'Blueprint X-Ray Mode ON — press X anytime to return.'
      : 'Blueprint X-Ray Mode OFF.',
  );
  return next;
}
