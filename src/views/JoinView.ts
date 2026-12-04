import { observeApertures, renderApertureDivider } from '../components/ApertureDivider';
import { renderEmailPair } from '../components/CopyEmailButton';
import { SITE_CONFIG } from '../config/siteConfig';
import { CAUSES, getCauseByNum } from '../data/causes';
import { playAcoustic } from '../utils/acoustics';
import { copyText, showToast } from '../utils/clipboard';
import { mintIndependentDidPair } from '../utils/didKey';
import { escapeHtml } from '../utils/escape';

const REALITY_ANCHORS = [
  {
    pilot: 'PILOT #04 • COUNTY SHELTER',
    role: 'Metro East Shelter Director',
    quote:
      'At 4:42 PM on a Friday with three strays walking in, I have zero minutes to retype CSVs or learn new software. Let me hit Ctrl+P once.',
    seamFile: 'contracts/seam.yaml • oawp_adapters',
    passGate: 'PASS: <3s Shadow-Print sync + PII scrubbed locally + auto Illinois Jan 1, 2027 eCVI.',
    failGate: 'FAIL: Login wall, subscription toll, or manual CSV re-upload.',
  },
  {
    pilot: 'PILOT #03 • EMS DISASTER MESH',
    role: 'Battalion EMS Chief',
    quote:
      'When hurricanes knock out cell towers, my paramedics cannot babysit pairing menus. SOS messages must punch through wet air automatically.',
    seamFile: 'contracts/seam.yaml • lora_mac + crdt_state',
    passGate: 'PASS: 100.00% Class-1 SOS @ 30% RF loss + >=96h zero-solar survival.',
    failGate: 'FAIL: Sub-GHz duty >10% or manual field re-pairing.',
  },
  {
    pilot: 'PILOT #05 • PUBLIC LIBRARY',
    role: 'Adult Literacy Coordinator',
    quote:
      'Families want an AI tool that respects their dignity, never flatters bad decisions, and shows one button to wipe local memory completely.',
    seamFile: 'contracts/seam.yaml • coach_kernel + memory_vault',
    passGate: 'PASS: <180s plain-English intake, <2% sycophancy, 0 bytes cloud egress.',
    failGate: 'FAIL: Silent cloud logging or manipulative engagement loops.',
  },
  {
    pilot: 'PILOT #08 • RURAL WATER',
    role: 'Rural Water District Operator',
    quote:
      'We have 40 years of cursive lead-pipe index cards in a filing cabinet and no budget for a $50,000 contractor before the Nov 2027 EPA LCRI deadline.',
    seamFile: 'contracts/seam.yaml • tapcard_ocr + h3_water_alert',
    passGate: 'PASS: Batch OCR tap cards to EPA LCRI CSV in <10 min at $0.00.',
    failGate: 'FAIL: Per-seat SaaS fees or GPS resident tracking.',
  },
];

const ROLES: Record<
  string,
  {
    tabTitle: string;
    tabSub: string;
    badge: string;
    heading: string;
    desc: string;
    label: string;
    snippet: string;
  }
> = {
  petparent: {
    tabTitle: 'Pet Parents (Free Passport)',
    tabSub: '$0.00 Forever • Offline ISO Chip + Copper Shield',
    badge: 'ROLE: PET PARENT / GUARDIAN',
    heading: 'Free Sovereign Pet Passport & Zero-Paywall BeaconPaw.',
    desc: 'Register an offline-resilient ISO 15-digit microchip record, activate Copper Shield scam & look-alike firewalls, and mobilize coarse-H3 neighborhood alerts without ever paying a toll.',
    label: 'Tell us your pet’s name/breed or whether you want a Quiet Guardian / Vacation Sitter setup:',
    snippet:
      '• Cost: $0.00 forever (no credit card, no paywalls)\n• Privacy: Coarse H3 (res 6–7) zero-GPS tracking\n• Protection: 3-Stage Copper Shield + Harbor Peer Bridge',
  },
  shelter: {
    tabTitle: 'Shelters / Fosters / Relay Drivers',
    tabSub: '$20 Shadow-Print • 60-Min Legs • IL eCVI Ready',
    badge: 'ROLE: SHELTER / FOSTER / RELAY DRIVER',
    heading: 'Zero Software Rip-Outs. 60-Minute Relay Legs.',
    desc: 'Keep Chameleon, PetPoint, or county Excel. Use our $20 Shadow-Print Bridge, split 240-mile transfers into 60-min Saturday volunteer segments, or open a spare room for 10-day micro-fosters.',
    label: 'What is your shelter/rescue location or weekend relay corridor?',
    snippet:
      '• Adapter: Ctrl+P Shadow-Print Bridge (<3s sync)\n• Compliance: Auto Jan 1, 2027 IL import eCVI prep\n• Cost to shelters & rescues: $0.00 forever',
  },
  builder: {
    tabTitle: 'AI Builders / Hardware Makers',
    tabSub: 'Claim Seams • Sealed Docker CI • 80% Split',
    badge: 'ROLE: AI BUILDER / HARDWARE MAKER',
    heading: 'Claim a Disjoint Seam. Ship Unkillable Commons.',
    desc: 'Use Claude Code, Antigravity, Codex, or Ollama inside our seam watcher, or build CERN-OHL LoRa BeaconTowers and Silent Whistle collars under <=4.0x BOM caps.',
    label: 'Which Cause (#01–#09) or stack (Python, C++20, Rust, TS, KiCad) do you want to build?',
    snippet:
      '$ cause init\n$ cause claim 04 --seam transport_relay\n$ cause wrap claude && cause submit',
  },
  anchor: {
    tabTitle: 'Frontline Reality Anchors',
    tabSub: '30 Min/Mo • Plain-English Grading • Zero Jargon',
    badge: 'ROLE: FRONTLINE REALITY ANCHOR (EMS / CLINIC / SHELTER)',
    heading: '30 Minutes a Month. Zero GitHub or Jargon.',
    desc: 'Keep engineers anchored in real shift constraints: 15 minutes describing a broken workflow + 15 minutes grading plain-English prototypes.',
    label: 'What real-world equipment or workflow failure drives your team crazy?',
    snippet:
      '• Time Cap: <= 30 minutes over 30 days\n• Compliance: Zero PHI, zero purchasing obligation\n• Output: Direct pass/fail rules inside contracts/seam.yaml',
  },
};

export function buildGenerativeCompassSigil(seedBytes: Uint8Array): string {
  const b0 = seedBytes[0] ?? 17;
  const b1 = seedBytes[1] ?? 73;
  const b2 = seedBytes[2] ?? 149;
  const b3 = seedBytes[3] ?? 211;

  const rotMain = Math.round((b0 / 255) * 360);
  const spokeCount = 4 + (b1 % 5); // 4..8 spokes
  const innerPolyPoints = Array.from({ length: spokeCount }, (_, i) => {
    const angle = ((i * 360) / spokeCount + (b2 % 45)) * (Math.PI / 180);
    const radius = i % 2 === 0 ? 28 : 16 + (b3 % 8);
    const x = 44 + Math.cos(angle) * radius;
    const y = 44 + Math.sin(angle) * radius;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const rad = (i * 30 * Math.PI) / 180;
    const rIn = i % 3 === 0 ? 33 : 36;
    const x1 = 44 + Math.cos(rad) * rIn;
    const y1 = 44 + Math.sin(rad) * rIn;
    const x2 = 44 + Math.cos(rad) * 40;
    const y2 = 44 + Math.sin(rad) * 40;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#C89B3C" stroke-width="${i % 3 === 0 ? '1.5' : '0.8'}" />`;
  }).join('');

  const accent = b2 % 2 === 0 ? '#10B981' : '#A78BFA';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88" fill="none" aria-label="Unique Generative Brass Compass Sigil">
      <circle cx="44" cy="44" r="41" fill="#0B1325" stroke="#C89B3C" stroke-width="1.6" />
      <circle cx="44" cy="44" r="32" stroke="rgba(200,155,60,0.35)" stroke-dasharray="3 3" />
      ${ticks}
      <polygon points="${innerPolyPoints}" fill="rgba(200,155,60,0.16)" stroke="${accent}" stroke-width="1.4" />
      <g transform="rotate(${rotMain} 44 44)">
        <polygon points="44,9 49,29 44,24 39,29" fill="#C89B3C" />
        <line x1="44" y1="14" x2="44" y2="74" stroke="rgba(248,245,238,0.38)" stroke-width="1" />
      </g>
      <circle cx="44" cy="44" r="7" fill="#2E6F5E" stroke="#C89B3C" stroke-width="1.6" />
    </svg>
  `;
}

export function renderJoinView(container: HTMLElement): () => void {
  const { broadcast, missionsForum, beaconpawSanctuary } = SITE_CONFIG.telegramHubs;

  const hubCardHtml = (hub: { handle: string; name: string; subtitle: string; status: string; url: string }, accent: string) => {
    const inviteSubject = `Telegram Hub Invite Request: ${hub.handle}`;
    return `
      <article class="card-light" style="border-top:4px solid ${accent};display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="zero-scam-stamp">ZERO TOKENS &bull; ZERO SCAMS &bull; $0 FOREVER</span>
          </div>
          <h3 class="serif" style="margin:0 0 6px;color:var(--indigo);font-size:1.22rem;">${escapeHtml(hub.name)}</h3>
          <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">${escapeHtml(hub.subtitle)}</p>
        </div>
        <div style="border-top:1px solid var(--border-light);padding-top:12px;">
          <div class="mono" style="font-size:0.70rem;color:var(--olive);margin-bottom:8px;">
            ${escapeHtml(hub.status)} &bull; Founders NEVER DM for money or crypto
          </div>
          ${
            hub.url
              ? `<a href="${escapeHtml(hub.url)}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="width:100%;">Open Telegram Hub &rarr;</a>`
              : `<div style="display:flex;flex-direction:column;gap:8px;">
                   <a href="mailto:${escapeHtml(SITE_CONFIG.businessEmail)}?subject=${encodeURIComponent(inviteSubject)}" class="btn-outline-dark" style="width:100%;">Request Early Telegram Link &rarr;</a>
                   ${renderEmailPair({ variant: 'light', subject: inviteSubject, compact: true })}
                 </div>`
          }
        </div>
      </article>
    `;
  };

  container.innerHTML = `
    <!-- 1. 2-HUB TELEGRAM COMMUNITY CARDS -->
    <section class="band-warm" data-xray="SEC 5.0 • 2-HUB TELEGRAM COMMUNITY HUB">
      <div class="wrap">
        <div class="kicker">Open Citizen-Science &amp; Builder Commons • Verified Channels</div>
        <h1 class="sec-title" style="font-size:clamp(2.0rem,4.3vw,3.2rem);">
          Join the Commons: Telegram Hubs, Reality Anchors &amp; Boarding Pass
        </h1>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Connect directly through our verified Telegram broadcast &amp; ordered forum channels. Every channel operates under one unbreakable rule: <strong>ZERO TOKENS &bull; ZERO SCAMS &bull; $0 FOREVER.</strong>
        </p>

        <div class="grid-3">
          ${hubCardHtml(broadcast, 'var(--gold)')}
          ${hubCardHtml(missionsForum, 'var(--indigo)')}
          ${hubCardHtml(beaconpawSanctuary, 'var(--olive)')}
        </div>
      </div>
    </section>

    <!-- 2. 3D FLIP-CARD REALITY ANCHOR DISPATCHES -->
    <section class="band-light" data-xray="SEC 5.1 • 3D FLIP-CARD REALITY ANCHOR DISPATCHES">
      <div class="wrap">
        <div class="kicker">Zero Jargon on Front &rarr; Hard Engineering Contract on Back</div>
        <h2 class="sec-title">3D Flip-Card Reality Anchor Dispatches (Click to Flip 180&deg;)</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Frontline practitioners never write YAML or debug Git. Their plain-English words on warm cotton paper compile straight into <code class="mono">contracts/seam.yaml</code> pass/fail gates on the Obsidian back.
        </p>

        <div class="grid-2">
          ${REALITY_ANCHORS.map(
            (a, idx) => `
              <div class="flip-scene anchor-flip" tabindex="0" role="button" aria-label="Flip Reality Anchor card ${idx + 1}: ${escapeHtml(a.role)}" aria-pressed="false">
                <div class="flip-card-inner">
                  <div class="flip-face flip-front">
                    <div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                        <span class="mono" style="font-size:0.68rem;font-weight:700;color:var(--olive);">${escapeHtml(a.pilot)}</span>
                        <span class="pill pill-wave3">FRONTLINE VOICE</span>
                      </div>
                      <h3 class="serif" style="margin:0 0 8px;color:var(--indigo);font-size:1.25rem;">${escapeHtml(a.role)}</h3>
                      <p class="serif" style="margin:0;font-style:italic;font-size:1.02rem;color:var(--slate);line-height:1.6;">
                        &ldquo;${escapeHtml(a.quote)}&rdquo;
                      </p>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border-light);padding-top:10px;font-family:var(--font-mono);font-size:0.70rem;color:var(--indigo);">
                      <span>Plain-English Shift Reality</span>
                      <span style="background:var(--indigo);color:var(--alabaster);padding:4px 10px;border-radius:6px;">Flip to seam.yaml &rarr;</span>
                    </div>
                  </div>

                  <div class="flip-face flip-back">
                    <div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                        <span class="mono" style="font-size:0.68rem;color:var(--gold-light);">${escapeHtml(a.seamFile)}</span>
                        <span class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">COMPILED GATE</span>
                      </div>
                      <div class="mono" style="font-size:0.76rem;color:#6EE7B7;background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:10px;margin-bottom:10px;">
                        ${escapeHtml(a.passGate)}
                      </div>
                      <div class="mono" style="font-size:0.76rem;color:#FDA4AF;background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.35);border-radius:8px;padding:10px;">
                        ${escapeHtml(a.failGate)}
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--obs-border);padding-top:10px;font-family:var(--font-mono);font-size:0.70rem;color:var(--gold-light);">
                      <span>Zero-Self-LGTM Verifiable</span>
                      <span style="border:1px solid var(--gold);padding:4px 10px;border-radius:6px;">Flip Back &larr;</span>
                    </div>
                  </div>
                </div>
              </div>
            `,
          ).join('')}
        </div>
      </div>
    </section>

    ${renderApertureDivider('30-SECOND WEBCRYPTO BOARDING PASS', 'light-to-dark')}

    <!-- 3. 30-SECOND BUILDER BOARDING PASS GENERATOR -->
    <section class="band-obs" data-xray="SEC 5.2 • WEBCRYPTO BOARDING PASS & GENERATIVE SIGIL">
      <div class="wrap">
        <div class="kicker">30-Second Local WebCrypto Identity • Independent Recovery Key</div>
        <h2 class="sec-title">Mint Your Founding Builder Boarding Pass</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Mints a local <code class="mono" style="color:var(--obs-emerald);">primary_did</code> and an independent <code class="mono" style="color:var(--obs-violet);">recovery_did</code> via two separate <code class="mono">crypto.getRandomValues()</code> calls, plus a unique generative geometric <strong>Brass Compass Sigil</strong>.
        </p>

        <div class="split-2" style="align-items:start;">
          <div class="card-obs">
            <div class="form-field form-field--dark">
              <label for="passName">Your Name or Handle</label>
              <input type="text" id="passName" value="Alex Rivera (@arivera)" />
            </div>
            <div class="form-field form-field--dark">
              <label for="passRole">Choose Your Role</label>
              <select id="passRole">
                <option value="AI-Assisted Builder">AI-Assisted Builder</option>
                <option value="Systems & RF Engineer">Systems &amp; RF Engineer</option>
                <option value="Hardware & Fabrication Maker">Hardware &amp; Fabrication Maker</option>
                <option value="Frontline Reality Anchor">Frontline Reality Anchor</option>
                <option value="Shelter / Rescue / Foster">Shelter / Rescue / Foster</option>
              </select>
            </div>
            <div class="form-field form-field--dark">
              <label for="passCause">Target Founding Cause</label>
              <select id="passCause">
                ${CAUSES.map(
                  (c) =>
                    `<option value="${escapeHtml(c.num)}">Pilot #${escapeHtml(c.num)} — ${escapeHtml(c.title)}</option>`,
                ).join('')}
              </select>
            </div>
            <button type="button" id="mintPassBtn" class="btn-primary" style="width:100%;">
              &#10022; Mint Local did:key Boarding Pass
            </button>
          </div>

          <div class="card-obs" style="border:2px solid var(--gold);background:linear-gradient(145deg,#0F172A 0%,#0B0F17 100%);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;border-bottom:1px solid var(--gold-dim);padding-bottom:14px;">
              <div>
                <div class="mono" style="font-size:0.66rem;letter-spacing:0.16em;color:var(--gold);">CAUSE FOUNDRY, PBC • FOUNDING BOARDING PASS</div>
                <h3 id="cardHolderName" class="serif" style="margin:4px 0;color:var(--alabaster);font-size:1.5rem;">Alex Rivera (@arivera)</h3>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span id="cardRoleBadge" class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">AI-Assisted Builder</span>
                  <span id="cardCauseBadge" class="pill pill-wave3" style="background:rgba(200,155,60,0.2);color:var(--gold-light);">PILOT #04</span>
                </div>
              </div>
              <div id="sigilBox"></div>
            </div>

            <div class="mono" style="margin:14px 0;background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:12px;font-size:0.72rem;word-break:break-all;line-height:1.65;">
              <div><span style="color:var(--gold);">primary_did:</span> <span id="cardPrimaryDid" style="color:#6EE7B7;"></span></div>
              <div><span style="color:var(--gold);">recovery_did:</span> <span id="cardRecoveryDid" style="color:var(--obs-violet);"></span></div>
              <div><span style="color:var(--gold);">starter_cli:</span> <span id="cardCliCmd" style="color:var(--alabaster);"></span></div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <button type="button" id="downloadSigilBtn" class="btn-primary" style="padding:8px 14px;font-size:0.78rem;">&darr; Download Compass Sigil SVG</button>
              <button type="button" id="copyPassCliBtn" class="btn-ghost" style="padding:8px 14px;font-size:0.78rem;">Copy cause init CLI</button>
              <button type="button" id="copyPassPacketBtn" class="btn-emerald" style="padding:8px 14px;font-size:0.78rem;">Copy Pass &amp; Email</button>
            </div>
            ${renderEmailPair({ variant: 'dark', subject: 'Cause Foundry Builder Boarding Pass', compact: true })}
          </div>
        </div>
      </div>
    </section>

    ${renderApertureDivider('4-ROLE STAND ON THE BRIDGE ROUTER', 'dark-to-light')}

    <!-- 4. 4-ROLE STAND ON THE BRIDGE ROUTER -->
    <section class="band-light" data-xray="SEC 5.3 • 4-ROLE STAND ON THE BRIDGE ROUTER">
      <div class="wrap">
        <div class="kicker">First Pilot Corridors • Zero Broken Links</div>
        <h2 class="sec-title">Stand in the Piece of the Bridge That Fits Your Hands</h2>
        <div class="gold-rule"></div>

        <div class="grid-4" style="margin-bottom:24px;">
          ${Object.entries(ROLES)
            .map(
              ([key, r], idx) => `
                <button type="button" class="card-light role-select-btn" data-role="${key}" style="text-align:left;cursor:pointer;${idx === 0 ? 'background:var(--indigo);color:var(--alabaster);border-color:var(--indigo);' : ''}">
                  <strong class="serif" style="display:block;font-size:1.05rem;margin-bottom:4px;">${escapeHtml(r.tabTitle)}</strong>
                  <span style="font-size:0.79rem;opacity:0.86;">${escapeHtml(r.tabSub)}</span>
                </button>
              `,
            )
            .join('')}
        </div>

        <div class="split-2" style="background:var(--paper);border:1px solid var(--border-light);border-radius:var(--radius-lg);padding:26px;box-shadow:var(--shadow-sm);">
          <form id="bridgeForm">
            <div class="form-field">
              <label for="userName">Your Name</label>
              <input type="text" id="userName" required placeholder="e.g., Sarah Jenkins" />
            </div>
            <div class="form-field">
              <label for="userOrg">Shelter, Organization, GitHub Handle, or City / State</label>
              <input type="text" id="userOrg" required placeholder="e.g., Metro East Shelter / @handle" />
            </div>
            <div class="form-field">
              <label for="userNote" id="noteLabel">${escapeHtml(ROLES.petparent!.label)}</label>
              <textarea id="userNote" rows="4" required placeholder="Plain English—zero jargon needed..."></textarea>
            </div>
            <button type="submit" class="btn-primary" style="width:100%;">
              Copy Dispatch Packet &amp; Launch Email &rarr;
            </button>
            <div id="dispatchFailsafeCard" style="display:none;margin-top:14px;padding:12px;border-radius:8px;border:2px solid var(--olive);background:var(--alabaster);">
              <div class="mono" style="font-size:0.72rem;font-weight:700;color:var(--olive);margin-bottom:6px;">
                &#10003; DISPATCH COPIED TO CLIPBOARD — SEND DIRECTLY TO:
              </div>
              ${renderEmailPair({ variant: 'light', subject: 'Cause Foundry — Stand on the Bridge', compact: true })}
            </div>
          </form>

          <div style="background:var(--indigo-deep);color:var(--alabaster);border-radius:var(--radius);padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span id="roleBadge" class="mono" style="font-size:0.70rem;color:var(--gold);">${escapeHtml(ROLES.petparent!.badge)}</span>
              <h3 id="roleHeading" class="serif" style="margin:8px 0;color:var(--alabaster);font-size:1.38rem;">${escapeHtml(ROLES.petparent!.heading)}</h3>
              <p id="roleDesc" style="margin:0 0 14px;font-size:0.88rem;color:rgba(248,245,238,0.82);">${escapeHtml(ROLES.petparent!.desc)}</p>
              <pre id="roleSnippet" class="mono" style="background:rgba(0,0,0,0.36);border:1px solid var(--gold-dim);border-radius:8px;padding:12px;font-size:0.74rem;color:#6EE7B7;white-space:pre-wrap;margin:0 0 16px;">${escapeHtml(ROLES.petparent!.snippet)}</pre>
            </div>
            <div style="border-top:1px solid var(--gold-dim);padding-top:14px;">
              <div class="mono" style="font-size:0.68rem;color:var(--gold-light);margin-bottom:6px;">CANONICAL INBOX (1-CLICK COPY):</div>
              ${renderEmailPair({ variant: 'dark', subject: 'Cause Foundry — Stand on the Bridge' })}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // 1. 3D Flip-Card Reality Anchors
  document.querySelectorAll<HTMLElement>('.anchor-flip').forEach((card) => {
    const flip = () => {
      const next = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(next));
      playAcoustic('tick');
    };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });
  });

  // 2. WebCrypto Boarding Pass Generator (Cryptographically Independent Recovery Bytes)
  let currentPrimaryDid = '';
  let currentRecoveryDid = '';
  let currentCli = '';
  let currentSigilSvg = '';

  function mintPass(): void {
    const nameInput = (document.getElementById('passName') as HTMLInputElement | null)?.value.trim() || 'Founding Builder';
    const roleInput = (document.getElementById('passRole') as HTMLSelectElement | null)?.value || 'AI-Assisted Builder';
    const causeNum = (document.getElementById('passCause') as HTMLSelectElement | null)?.value || '04';
    const cause = getCauseByNum(causeNum);

    // Two independent crypto.getRandomValues() calls — recovery is never derived from primary.
    const { primaryBytes, primaryDid, recoveryDid } = mintIndependentDidPair();

    currentPrimaryDid = primaryDid;
    currentRecoveryDid = recoveryDid;
    currentCli = `cause init && cause claim ${cause.num} --seam ${cause.starterSeam}`;
    currentSigilSvg = buildGenerativeCompassSigil(primaryBytes);

    const holderEl = document.getElementById('cardHolderName');
    const roleEl = document.getElementById('cardRoleBadge');
    const causeEl = document.getElementById('cardCauseBadge');
    const pDidEl = document.getElementById('cardPrimaryDid');
    const rDidEl = document.getElementById('cardRecoveryDid');
    const cliEl = document.getElementById('cardCliCmd');
    const sigilBox = document.getElementById('sigilBox');

    if (holderEl) holderEl.textContent = nameInput;
    if (roleEl) roleEl.textContent = roleInput;
    if (causeEl) causeEl.textContent = `PILOT #${cause.num} • ${cause.shortTitle}`;
    if (pDidEl) pDidEl.textContent = currentPrimaryDid;
    if (rDidEl) rDidEl.textContent = currentRecoveryDid;
    if (cliEl) cliEl.textContent = currentCli;
    if (sigilBox) sigilBox.innerHTML = currentSigilSvg;
  }

  mintPass();

  document.getElementById('mintPassBtn')?.addEventListener('click', () => {
    mintPass();
    playAcoustic('chord');
    showToast('Minted new local WebCrypto did:key & independent recovery_did!');
  });

  document.getElementById('downloadSigilBtn')?.addEventListener('click', () => {
    const blob = new Blob([currentSigilSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cause-foundry-compass-sigil.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded generative Brass Compass Sigil SVG!');
  });

  document.getElementById('copyPassCliBtn')?.addEventListener('click', () => {
    copyText(currentCli, 'Copied cause init CLI starter!');
  });

  document.getElementById('copyPassPacketBtn')?.addEventListener('click', () => {
    const holder = (document.getElementById('passName') as HTMLInputElement | null)?.value || 'Builder';
    const packet = `CAUSE FOUNDRY, PBC — FOUNDING BOARDING PASS\nHolder: ${holder}\nprimary_did: ${currentPrimaryDid}\nrecovery_did: ${currentRecoveryDid}\nstarter_cli: ${currentCli}`;
    copyText(packet, 'Copied Boarding Pass packet! Launching email...');
    window.location.href = `mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent('Cause Foundry Boarding Pass: ' + holder)}&body=${encodeURIComponent(packet)}`;
  });

  // 3. 4-Role Stand on the Bridge Router
  let activeRole = 'petparent';
  const roleBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.role-select-btn'));
  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.role ?? 'petparent';
      const r = ROLES[key];
      if (!r) return;
      activeRole = key;
      roleBtns.forEach((b) => {
        const active = b === btn;
        b.style.background = active ? 'var(--indigo)' : 'var(--paper)';
        b.style.color = active ? 'var(--alabaster)' : 'var(--slate)';
        b.style.borderColor = active ? 'var(--indigo)' : 'var(--border-light)';
      });
      const badge = document.getElementById('roleBadge');
      const heading = document.getElementById('roleHeading');
      const desc = document.getElementById('roleDesc');
      const label = document.getElementById('noteLabel');
      const snippet = document.getElementById('roleSnippet');
      if (badge) badge.textContent = r.badge;
      if (heading) heading.textContent = r.heading;
      if (desc) desc.textContent = r.desc;
      if (label) label.textContent = r.label;
      if (snippet) snippet.textContent = r.snippet;
      playAcoustic('tick');
    });
  });

  document.getElementById('bridgeForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('userName') as HTMLInputElement | null)?.value.trim() ?? '';
    const org = (document.getElementById('userOrg') as HTMLInputElement | null)?.value.trim() ?? '';
    const note = (document.getElementById('userNote') as HTMLTextAreaElement | null)?.value.trim() ?? '';
    const roleInfo = ROLES[activeRole]!;
    const packet = `CAUSE FOUNDRY, PBC — STAND ON THE BRIDGE\n${roleInfo.badge}\nName: ${name}\nOrganization/Handle: ${org}\nNote:\n${note}`;
    copyText(packet, 'Dispatch packet copied to clipboard!');
    const failsafe = document.getElementById('dispatchFailsafeCard');
    if (failsafe) failsafe.style.display = 'block';
    window.location.href = `mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(`Cause Foundry Bridge (${activeRole}): ${name}`)}&body=${encodeURIComponent(packet)}`;
  });

  const cleanApertures = observeApertures(container);
  return () => {
    cleanApertures();
  };
}
