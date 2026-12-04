import { SITE_CONFIG } from '../config/siteConfig';
import { escapeHtml } from '../utils/escape';

export interface EmailPairOptions {
  subject?: string;
  variant?: 'dark' | 'light' | 'ribbon';
  compact?: boolean;
}

export function renderEmailPair(options: EmailPairOptions = {}): string {
  const variant = options.variant ?? 'dark';
  const subjectParam = options.subject
    ? `?subject=${encodeURIComponent(options.subject)}`
    : '';
  const email = SITE_CONFIG.businessEmail;
  const label = options.compact ? 'Copy' : 'Copy Email';

  return `
    <span class="email-pair email-pair--${variant}">
      <a
        href="mailto:${escapeHtml(email)}${subjectParam}"
        class="email-mailto"
        title="Email ${escapeHtml(email)}"
      >
        <span aria-hidden="true">&#9993;</span>
        <span>${escapeHtml(email)}</span>
      </a>
      <button
        type="button"
        class="email-copy-btn"
        data-copy-email
        aria-label="Copy email address ${escapeHtml(email)}"
      >
        ${label}
      </button>
    </span>
  `;
}
