import { MEDIA_MANIFEST } from '../config/mediaManifest';
import { SITE_CONFIG } from '../config/siteConfig';
import { CAUSES } from '../data/causes';
import { ROUTES, navigateTo } from '../router';
import { playAcoustic } from '../utils/acoustics';
import { copyCanonicalEmail } from '../utils/clipboard';
import { escapeHtml } from '../utils/escape';
import { toggleXray } from '../utils/xray';
import { openCauseDrawer } from './CauseDrawer';

interface CommandItem {
  label: string;
  hint: string;
  keywords: string;
  action: () => void;
}

let selectedIndex = 0;
let filteredItems: CommandItem[] = [];

function buildCommandItems(): CommandItem[] {
  return [
    {
      label: 'Copy Canonical Business Email (' + SITE_CONFIG.businessEmail + ')',
      hint: 'EMAIL',
      keywords: 'email contact copy rightmostencoded mailto',
      action: () => {
        copyCanonicalEmail();
      },
    },
    ...ROUTES.map((r) => ({
      label: `${r.label}: ${r.title}`,
      hint: `VIEW ${r.path}`,
      keywords: `${r.path} ${r.title} ${r.hashAlias}`,
      action: () => navigateTo(r.path),
    })),
    {
      label: '24/7 Crisis & Pet-Loss Lifelines',
      hint: 'LIFELINES',
      keywords: '988 911 crisis cares pet loss helpline lifeline',
      action: () => navigateTo('/team', 'lifelines'),
    },
    {
      label: 'Media & Explainer Hub ("Absorb the Vision in 3 Minutes")',
      hint: 'MEDIA',
      keywords: 'audio overview video explainer podcast brief pdf',
      action: () => navigateTo('/', 'media-hub'),
    },
    {
      label: 'Audio Overview: ' + MEDIA_MANIFEST.audioOverview.title,
      hint: 'AUDIO',
      keywords: 'listen drive podcast chapter copper shield lora',
      action: () => navigateTo('/', 'media-hub'),
    },
    {
      label: 'Zero-Kill Shelter Bridge, Copper Shield, Harbor & Essay',
      hint: 'VIEW /shelter',
      keywords: 'shelter dogs cats essay h3 beaconpaw corridor copper shield harbor wopr',
      action: () => navigateTo('/shelter'),
    },
    {
      label: 'Exploded Field Hardware Bench (7 Open Devices + Silent Whistle)',
      hint: 'HARDWARE',
      keywords: 'hardware lora exploded pcb silent whistle shadow print wand puck trail cam',
      action: () => navigateTo('/shelter', 'shelter-hardware-bench'),
    },
    {
      label: 'The 9 Founding Causes & Open Hardware Bench',
      hint: 'VIEW /missions',
      keywords: 'missions hardware lora exploded pcb silent whistle',
      action: () => navigateTo('/missions'),
    },
    {
      label: 'Foundry Floor & Sovereign Observatory (Crucible, Splicer, Zero Self-LGTM)',
      hint: 'VIEW /observatory',
      keywords: 'observatory crucible splicer zero self lgtm pareto ledger mirror',
      action: () => navigateTo('/observatory'),
    },
    {
      label: 'Constitutional Charter, 80/15/5 Lab, 48-Mo Runway & Skeptic Council',
      hint: 'VIEW /charter',
      keywords: 'charter illinois 805 ilcs 40 runway m28 m41 skeptic red team close corp 2a supermajority 80 15 5',
      action: () => navigateTo('/charter'),
    },
    {
      label: 'Join: 2-Hub Telegram, Reality Anchors & WebCrypto Boarding Pass',
      hint: 'VIEW /join',
      keywords: 'join boarding pass did:key webcrypto telegram reality anchor dispatch',
      action: () => navigateTo('/join'),
    },
    ...CAUSES.filter((c) => !c.quarantined).map((c) => ({
      label: `Pilot #${c.num}: ${c.title}`,
      hint: c.quarantined ? 'SOP-REG-01' : `CAUSE #${c.num}`,
      keywords: `${c.repo} ${c.summary} ${c.catLabel} ${c.sharedModules.join(' ')}`,
      action: () => openCauseDrawer(c.num),
    })),
    ...MEDIA_MANIFEST.briefingReports.map((r) => ({
      label: `Briefing Report: ${r.title}`,
      hint: 'BRIEF',
      keywords: `${r.audience} ${r.summary}`,
      action: () => navigateTo('/', 'media-hub'),
    })),
    {
      label: 'Toggle Blueprint X-Ray Mode (CAD Wireframe)',
      hint: 'KEY [X]',
      keywords: 'xray wireframe blueprint cad seam.yaml',
      action: () => toggleXray(),
    },
  ];
}

export function renderCommandPaletteShell(): string {
  return `
    <div id="cmdModal" class="modal-backdrop cmd-backdrop" role="dialog" aria-modal="true" aria-label="Sovereign Command Palette">
      <div class="cmd-card">
        <div class="cmd-header">
          <input
            type="text"
            id="cmdInput"
            class="cmd-input"
            placeholder="Jump to any view, Cause (#01–#09), simulator, media brief, or Copy Email..."
            aria-label="Search commands"
          />
          <span class="mono" style="font-size:0.68rem;color:var(--obs-muted);border:1px solid var(--obs-border);padding:2px 6px;border-radius:4px;">ESC</span>
        </div>
        <div id="cmdList" class="cmd-list" role="listbox"></div>
      </div>
    </div>
  `;
}

function renderList(query: string): void {
  const listEl = document.getElementById('cmdList');
  if (!listEl) return;

  const q = query.trim().toLowerCase();
  const all = buildCommandItems();
  filteredItems = q
    ? all.filter((item) => (item.label + ' ' + item.hint + ' ' + item.keywords).toLowerCase().includes(q))
    : all;
  selectedIndex = 0;

  if (filteredItems.length === 0) {
    listEl.innerHTML = `<div style="padding:18px;font-family:var(--font-mono);font-size:0.78rem;color:var(--obs-muted);">No matching Cause, view, or tool found.</div>`;
    return;
  }

  listEl.innerHTML = filteredItems
    .map(
      (item, idx) => `
        <button type="button" class="cmd-item${idx === 0 ? ' selected' : ''}" data-cidx="${idx}" role="option" aria-selected="${idx === 0}">
          <span>${escapeHtml(item.label)}</span>
          <span class="mono" style="font-size:0.68rem;color:var(--gold);flex-shrink:0;">${escapeHtml(item.hint)}</span>
        </button>
      `,
    )
    .join('');

  listEl.querySelectorAll<HTMLButtonElement>('.cmd-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cidx);
      const chosen = filteredItems[idx];
      if (chosen) {
        closeCommandPalette();
        chosen.action();
      }
    });
  });
}

export function openCommandPalette(): void {
  const modal = document.getElementById('cmdModal');
  const input = document.getElementById('cmdInput') as HTMLInputElement | null;
  if (!modal || !input) return;

  modal.classList.add('open');
  input.value = '';
  renderList('');
  playAcoustic('tick');
  window.setTimeout(() => input.focus(), 20);
}

export function closeCommandPalette(): void {
  const modal = document.getElementById('cmdModal');
  if (!modal) return;
  modal.classList.remove('open');
}

export function bindCommandPalette(): void {
  const modal = document.getElementById('cmdModal');
  const input = document.getElementById('cmdInput') as HTMLInputElement | null;
  if (!modal || !input) return;

  input.addEventListener('input', () => renderList(input.value));

  input.addEventListener('keydown', (e) => {
    if (filteredItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % filteredItems.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredItems[selectedIndex];
      if (chosen) {
        closeCommandPalette();
        chosen.action();
      }
      return;
    } else {
      return;
    }

    const items = modal.querySelectorAll<HTMLButtonElement>('.cmd-item');
    items.forEach((el, idx) => {
      el.classList.toggle('selected', idx === selectedIndex);
      el.setAttribute('aria-selected', String(idx === selectedIndex));
      if (idx === selectedIndex) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCommandPalette();
  });
}
