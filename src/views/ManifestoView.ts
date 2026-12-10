import { joinHref } from '../config/telegramCommunity';
import {
  MANIFESTO_LEGAL_NOTE,
  MANIFESTO_MOTTO,
  MANIFESTO_SECTIONS,
  MANIFESTO_SIGNATURE,
  MANIFESTO_SUBTITLE,
  MANIFESTO_TITLE,
  type ManifestoBlock,
  type ManifestoSection,
} from '../data/manifesto';
import { escapeHtml } from '../utils/escape';

function renderBlock(block: ManifestoBlock): string {
  if (block.kind === 'h3') return `<h3 class="mf-h3">${escapeHtml(block.text)}</h3>`;
  if (block.kind === 'quote') {
    return `<blockquote class="mf-pullquote"><p style="margin:0;">${escapeHtml(block.text)}</p></blockquote>`;
  }
  return `<p>${escapeHtml(block.text)}</p>`;
}

function renderSection(section: ManifestoSection): string {
  return `
    <section aria-labelledby="${section.id}">
      <h2 id="${section.id}"><span class="fp-num">${section.numeral}.</span> ${escapeHtml(section.title)}</h2>
      ${section.blocks.map(renderBlock).join('')}
    </section>
  `;
}

export function renderManifestoView(container: HTMLElement): () => void {
  container.innerHTML = `
    <div class="fp-page">
      <section class="fp-section">
        <div class="wrap">
          <p class="fp-eyebrow">${escapeHtml(MANIFESTO_SUBTITLE)}</p>
          <h1 class="fp-h1">${escapeHtml(MANIFESTO_TITLE)}</h1>
          <p class="fp-lede">The complete founding text in five sections. Read it on screen, or print a clean copy to sign, share or pin to the shelter corkboard.</p>
          <div class="fp-actions no-print">
            <button type="button" id="printManifestoBtn" class="cf-btn cf-btn--primary">Print / Save PDF</button>
            <a href="/charter" data-route="/charter" class="cf-btn cf-btn--ghost">Inspect the Charter</a>
          </div>
        </div>
      </section>

      <section class="fp-section">
        <div class="wrap mf-layout">
          <nav class="mf-toc" aria-label="Manifesto contents">
            <p class="fp-eyebrow">Contents</p>
            <ol>
              ${MANIFESTO_SECTIONS.map(
                (s) => `<li><a href="#${s.id}"><span class="fp-num">${s.numeral}.</span> ${escapeHtml(s.title)}</a></li>`,
              ).join('')}
              <li><a href="#mfLegalNoteTitle">Historical &amp; legal note</a></li>
            </ol>
          </nav>
          <article class="mf-article">
            <p class="mf-motto">${escapeHtml(MANIFESTO_MOTTO)}</p>
            ${MANIFESTO_SECTIONS.map(renderSection).join('')}
            <p class="mf-motto mf-motto--close">${escapeHtml(MANIFESTO_MOTTO)}</p>
            <p class="mf-signature">${escapeHtml(MANIFESTO_SIGNATURE)}</p>
            <aside class="mf-legal-note" aria-labelledby="mfLegalNoteTitle">
              <h2 id="mfLegalNoteTitle" class="mf-legal-title">Historical &amp; legal note</h2>
              <p>${escapeHtml(MANIFESTO_LEGAL_NOTE)}</p>
            </aside>
          </article>
        </div>
      </section>

      <section class="fp-section fp-section--surface no-print" aria-labelledby="mfNextTitle">
        <div class="wrap">
          <h2 id="mfNextTitle" class="fp-h2">Agree with it? Hold us to it.</h2>
          <p class="fp-body">The charter turns these words into binding guardrails. The workshop is where the work happens.</p>
          <div class="fp-actions">
            <a href="/charter" data-route="/charter" class="cf-btn cf-btn--primary">Read the Charter</a>
            <a href="${joinHref('core')}" data-route="${joinHref('core')}" class="cf-btn cf-btn--ghost">Enter the Telegram Workshop</a>
          </div>
        </div>
      </section>
    </div>
  `;

  const printBtn = document.getElementById('printManifestoBtn');
  const onPrint = (): void => window.print();
  printBtn?.addEventListener('click', onPrint);
  return () => printBtn?.removeEventListener('click', onPrint);
}
