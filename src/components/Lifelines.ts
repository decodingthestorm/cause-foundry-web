import { LIFELINES, NON_CLINICAL_DISCLOSURE, type Lifeline } from '../config/lifelines';
import { escapeHtml } from '../utils/escape';

const GROUP_LABELS: Record<Lifeline['group'], string> = {
  emergency: 'Emergency',
  crisis: '24/7 Crisis Support',
  petloss: 'Pet Loss Grief Support',
};

function renderLine(line: Lifeline): string {
  const actionVerb = line.tel.startsWith('sms:') ? 'Text' : 'Call';
  return `
    <li class="lifeline">
      <a href="${line.tel}" class="lifeline-call" aria-label="${actionVerb} ${escapeHtml(line.name)} at ${escapeHtml(line.display)}">
        <span class="lifeline-name">${escapeHtml(line.name)}</span>
        <span class="lifeline-number mono">${escapeHtml(line.display)}</span>
        <span class="lifeline-hours">${escapeHtml(line.hours)}</span>
      </a>
      ${
        line.extraLink
          ? `<a class="lifeline-extra" href="${line.extraLink.href}" target="_blank" rel="noopener noreferrer">${escapeHtml(line.extraLink.label)}</a>`
          : ''
      }
    </li>
  `;
}

/** Verified 24/7 crisis & pet-loss lifelines with the non-clinical peer disclaimer. */
export function renderLifelines(options: { heading?: string; headingLevel?: 2 | 3; id?: string } = {}): string {
  const level = options.headingLevel ?? 2;
  const groups = (['emergency', 'crisis', 'petloss'] as const).map((group) => {
    const lines = LIFELINES.filter((l) => l.group === group);
    return `
      <div class="lifeline-group">
        <div class="eyebrow-label mono">${GROUP_LABELS[group]}</div>
        <ul class="lifeline-list">${lines.map(renderLine).join('')}</ul>
      </div>
    `;
  });
  return `
    <section class="lifelines-block" ${options.id ? `id="${options.id}"` : ''} aria-label="${escapeHtml(options.heading ?? 'Verified human lifelines')}">
      <h${level} class="lifelines-title">${escapeHtml(options.heading ?? 'Verified 24/7 Crisis & Pet-Loss Lifelines')}</h${level}>
      <p class="lifelines-disclaimer"><strong>Non-clinical peer disclaimer.</strong> ${escapeHtml(NON_CLINICAL_DISCLOSURE)}</p>
      <div class="lifeline-groups">${groups.join('')}</div>
    </section>
  `;
}
