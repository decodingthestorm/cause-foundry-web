import { SITE_CONFIG } from '../config/siteConfig';
import { playAcoustic } from './acoustics';

let toastTimer: number | null = null;

export function showToast(message: string): void {
  const box = document.getElementById('toastBox');
  if (!box) return;
  box.textContent = message;
  box.classList.remove('hidden');
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    box.classList.add('hidden');
  }, 3600);
}

export async function copyText(text: string, toastMessage?: string): Promise<boolean> {
  let copied = false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {
      copied = false;
    }
  }

  playAcoustic('tick');
  if (toastMessage) {
    showToast(toastMessage);
  }
  return copied;
}

export function copyCanonicalEmail(): Promise<boolean> {
  return copyText(
    SITE_CONFIG.businessEmail,
    `Copied ${SITE_CONFIG.businessEmail} to clipboard!`,
  );
}
