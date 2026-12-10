import { observeApertures, renderApertureDivider } from '../components/ApertureDivider';
import { openCauseDrawer } from '../components/CauseDrawer';
import {
  mountCopperShieldHarbor,
  renderCopperShieldHarbor,
} from '../components/CopperShieldHarbor';
import { renderEmailPair } from '../components/CopyEmailButton';
import {
  mountFieldHardwareBench,
  renderFieldHardwareBench,
} from '../components/FieldHardwareBench';
import { buildAlertTelemetry } from '../config/beaconPaw';
import { playAcoustic } from '../utils/acoustics';
import { escapeHtml } from '../utils/escape';

export function renderShelterView(container: HTMLElement): () => void {
  container.innerHTML = `
    <section class="band-indigo" data-xray="SEC 2.0 • PILOT #04 ZERO-KILL SHELTER BRIDGE">
      <div class="wrap">
        <div class="eyebrow">Pilot Cause #04 • Zero-FDA Civic Vanguard • AGPL-3.0-Only</div>
        <h1 class="serif" style="font-size:clamp(2.1rem,4.4vw,3.4rem);margin:0 0 14px;line-height:1.1;">
          Zero-Kill Shelter Bridge, BeaconPaw, Copper Shield &amp; Harbor
        </h1>
        <p class="sec-sub" style="margin-bottom:24px;">
          Zero software rip-outs for shelters. Zero credit-card paywalls for panicked families. Coarse H3 (res 6–7) zero-GPS privacy. Permanently $0.00 forever.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a href="#essay-room" id="jumpEssayBtn" class="btn-primary">Read the Founding Essay &darr;</a>
          <button type="button" id="shelterInspect04Btn" class="btn-ghost">Inspect 6 Disjoint Seams</button>
          <a href="/causes/ecvi-2027" data-route="/causes/ecvi-2027" class="btn-ghost">Jan 1, 2027 IL eCVI Guide &rarr;</a>
          <a href="/join" data-route="/join" class="btn-ghost">Get Free Pet Passport &rarr;</a>
        </div>
      </div>
    </section>

    <!-- 1. "Friday at 4:42 PM" Interactive Metro East 90-Mile Corridor Simulator -->
    <section class="band-light" data-xray="SEC 2.1 • METRO EAST 90-MILE CORRIDOR SIMULATOR">
      <div class="wrap">
        <div class="kicker">Interactive Proof • Pilot #04 Metro East 90-Mile Corridor</div>
        <h2 class="sec-title">Friday at 4:42 PM: Broken Silos vs. Open Bridge</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          112% county kennels sit behind disconnected CSVs and the <strong>January 1, 2027 Illinois IDOA mandatory electronic-only import CVI (eCVI)</strong> cutover while waiting adopters sit 90 miles away. Toggle below to bridge the corridor with our <strong>$20 <code>Ctrl+P</code> Shadow-Print Bridge</strong> and 60-minute relay legs.
        </p>

        <div class="card-obs" style="background:var(--indigo-deep);border-color:var(--gold-dim);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-bottom:1px solid var(--gold-dim);padding-bottom:16px;margin-bottom:20px;">
            <div>
              <div class="mono" style="font-size:0.72rem;color:var(--gold-light);">
                METRO EAST 90-MILE CORRIDOR • JAN 1, 2027 ILLINOIS eCVI CUTOVER READY
              </div>
              <div id="simHeadline" class="serif" style="font-size:1.28rem;font-weight:700;color:var(--alabaster);margin-top:4px;">
                Status Quo: 112% County Kennel, Disconnected CSVs &amp; Manual eCVI Bottleneck
              </div>
            </div>
            <div style="display:inline-flex;background:rgba(255,255,255,0.06);border:1px solid var(--gold-dim);border-radius:999px;padding:4px;" role="group" aria-label="Corridor simulation mode">
              <button type="button" id="btnModeBroken" class="btn-primary" style="border-radius:999px;padding:7px 14px;font-size:0.75rem;background:var(--obs-rose);border-color:var(--obs-rose);color:#fff;">
                1. Broken Silos (Today)
              </button>
              <button type="button" id="btnModeBridge" class="btn-ghost" style="border-radius:999px;padding:7px 14px;font-size:0.75rem;border-color:transparent;">
                2. Activate Open Bridge
              </button>
            </div>
          </div>

          <div class="constellation-grid">
            <div style="background:#070C17;border:1px solid var(--obs-border);border-radius:10px;padding:12px;">
              <svg viewBox="0 0 620 250" width="100%" fill="none" aria-label="Metro East 90-Mile Rescue Corridor Visualization">
                <path d="M0 62H620M0 125H620M0 188H620M155 0V250M310 0V250M465 0V250" stroke="rgba(255,255,255,0.05)" />
                <g id="svgBrokenWall">
                  <line x1="305" y1="20" x2="305" y2="230" stroke="#F43F5E" stroke-width="2.5" stroke-dasharray="6 6" />
                  <rect x="200" y="94" width="210" height="54" rx="8" fill="#2A0F18" stroke="#F43F5E" />
                  <text x="305" y="117" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="10">DISCONNECTED CSV WALL</text>
                  <text x="305" y="135" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="8.8">+ JAN 1, 2027 IL eCVI GAP</text>
                </g>
                <g id="svgLiveArcs" style="display:none;">
                  <path d="M164 66 Q 310 18 456 66" stroke="#10B981" stroke-width="3" class="flow-dash" />
                  <path d="M164 125 Q 310 125 456 125" stroke="#C89B3C" stroke-width="3" class="flow-dash" />
                  <path d="M164 184 Q 310 232 456 184" stroke="#10B981" stroke-width="3" class="flow-dash" />
                  <circle cx="310" cy="42" r="17" fill="#14213D" stroke="#C89B3C" />
                  <text x="310" y="46" text-anchor="middle" fill="#E2BE6E" font-family="JetBrains Mono" font-size="8.5">60m</text>
                  <circle cx="310" cy="125" r="22" fill="#2E6F5E" stroke="#C89B3C" />
                  <text x="310" y="129" text-anchor="middle" fill="#F8F5EE" font-family="JetBrains Mono" font-size="8.5">$20 SWP</text>
                  <circle cx="310" cy="208" r="17" fill="#14213D" stroke="#10B981" />
                  <text x="310" y="212" text-anchor="middle" fill="#6EE7B7" font-family="JetBrains Mono" font-size="8.5">eCVI</text>
                </g>

                <rect x="20" y="42" width="144" height="48" rx="8" fill="#111827" stroke="#F43F5E" id="nodeS1" />
                <text x="92" y="63" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">Metro East Kennel</text>
                <text x="92" y="79" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="9" id="txtS1">112% CAP • URGENT</text>

                <rect x="20" y="101" width="144" height="48" rx="8" fill="#111827" stroke="#F43F5E" id="nodeS2" />
                <text x="92" y="122" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">County Print Desk</text>
                <text x="92" y="138" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="9" id="txtS2">SILOED CSV / PDF</text>

                <rect x="20" y="160" width="144" height="48" rx="8" fill="#111827" stroke="#F43F5E" id="nodeS3" />
                <text x="92" y="181" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">IL Import eCVI</text>
                <text x="92" y="197" text-anchor="middle" fill="#FDA4AF" font-family="JetBrains Mono" font-size="9" id="txtS3">MANUAL PAPER FAX</text>

                <rect x="456" y="42" width="144" height="48" rx="8" fill="#111827" stroke="#C89B3C" />
                <text x="528" y="63" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">Waiting Family (90mi)</text>
                <text x="528" y="79" text-anchor="middle" fill="#E2BE6E" font-family="JetBrains Mono" font-size="9" id="txtD1">STALE LISTINGS</text>

                <rect x="456" y="101" width="144" height="48" rx="8" fill="#111827" stroke="#C89B3C" />
                <text x="528" y="122" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">Destination Rescue</text>
                <text x="528" y="138" text-anchor="middle" fill="#E2BE6E" font-family="JetBrains Mono" font-size="9" id="txtD2">EMPTY KENNELS</text>

                <rect x="456" y="160" width="144" height="48" rx="8" fill="#111827" stroke="#C89B3C" />
                <text x="528" y="181" text-anchor="middle" fill="#F8F5EE" font-family="Inter" font-size="11" font-weight="600">10-Day Micro-Foster</text>
                <text x="528" y="197" text-anchor="middle" fill="#E2BE6E" font-family="JetBrains Mono" font-size="9" id="txtD3">NEVER ALERTED</text>
              </svg>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(248,245,238,0.14);border-radius:8px;padding:14px;">
                <span id="statSync" class="serif" style="display:block;font-size:1.55rem;font-weight:700;color:var(--obs-rose);">72+ Hours</span>
                <span class="mono" style="font-size:0.70rem;color:rgba(248,245,238,0.75);">VISIBILITY LAG ON URGENT KENNELS</span>
              </div>
              <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(248,245,238,0.14);border-radius:8px;padding:14px;">
                <span id="statAdopt" class="serif" style="display:block;font-size:1.55rem;font-weight:700;color:var(--obs-rose);">Trapped</span>
                <span class="mono" style="font-size:0.70rem;color:rgba(248,245,238,0.75);">OUTCOME FOR TRANSFERRABLE PETS</span>
              </div>
              <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(248,245,238,0.14);border-radius:8px;padding:14px;">
                <span id="statAccess" class="serif" style="display:block;font-size:1.55rem;font-weight:700;color:var(--gold);">Paywalled Silos</span>
                <span class="mono" style="font-size:0.70rem;color:rgba(248,245,238,0.75);">ACCESS FOR SHELTERS &amp; FAMILIES</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    ${renderApertureDivider('BEACONPAW COARSE-H3 (RES 6–7) & PET PASSPORT', 'light-to-dark')}

    <!-- 2. BeaconPaw Coarse-H3 Privacy Hex Sandbox + 3D Flip Sovereign Pet Passport -->
    <section class="band-obs" data-xray="SEC 2.2 • BEACONPAW H3 (RES 6-7) + 3D SOVEREIGN PASSPORT">
      <div class="wrap">
        <div class="kicker">Zero Paywall ($0.00 Lock) • Coarse H3 (res 6–7) Zero-GPS Privacy</div>
        <h2 class="sec-title">BeaconPaw Privacy Hex Sandbox &amp; Offline Sovereign Pet Passport</h2>
        <div class="gold-rule"></div>

        <div class="split-2" style="align-items:stretch;">
          <!-- Left: Coarse H3 Hex Grid -->
          <div class="card-obs">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
              <span class="pill pill-live" style="background:rgba(16,185,129,0.2);color:#6EE7B7;">
                H3 RES 6–7 • $0.00 PAYWALL LOCK • ZERO GPS
              </span>
              <div style="display:inline-flex;gap:6px;" role="group" aria-label="Species protocol mode">
                <button type="button" id="modeDogBtn" class="btn-primary" style="padding:5px 10px;font-size:0.72rem;">Lost Dog</button>
                <button type="button" id="modeCatBtn" class="btn-ghost" style="padding:5px 10px;font-size:0.72rem;">Indoor Cat</button>
              </div>
            </div>

            <div class="mono" style="font-size:0.69rem;color:var(--gold-light);margin-bottom:10px;">
              CLICK ANY COARSE H3 CELL TO FIRE EXPANDING 1 &rarr; 3 &rarr; 5 &rarr; 10-MILE ALERT
            </div>
            <div id="hexGrid" class="hex-grid" style="margin-bottom:14px;"></div>

            <span id="hexStatus" class="mono" style="font-size:0.72rem;color:var(--obs-emerald);font-weight:700;display:block;margin-bottom:4px;">
              READY — CLICK ANY H3 (RES 6–7) CELL
            </span>
            <h3 id="hexSpeciesTitle" class="serif" style="margin:0 0 6px;color:var(--alabaster);font-size:1.18rem;">
              Lost Dog Protocol: Do Not Chase — Drop a Quiet Sighting Pin
            </h3>
            <p id="hexReadout" style="font-size:0.82rem;color:var(--obs-muted);margin:0 0 10px;">
              Broadcasts expanding 1 &rarr; 3 &rarr; 5 &rarr; 10-mile alerts through coarse neighborhood H3 (res 6–7) cells—never continuous GPS tracking, never paywalled.
            </p>
            <div id="hexTelemetry" class="mono" style="font-size:0.71rem;background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:10px;color:#6EE7B7;">
              ${escapeHtml(buildAlertTelemetry())}
            </div>
          </div>

          <!-- Right: 3D Flip Offline Sovereign Pet Passport -->
          <div class="card-obs" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="mono" style="font-size:0.70rem;color:var(--gold-light);margin-bottom:6px;">
                OFFLINE-RESILIENT MICROCHIP RECORD (CLICK OR ENTER TO FLIP)
              </div>
              <h3 class="serif" style="margin:0 0 8px;color:var(--alabaster);font-size:1.28rem;">
                3D-Flip Sovereign Pet Passport
              </h3>
              <p style="margin:0 0 14px;font-size:0.84rem;color:var(--obs-muted);">
                A microchipped pet should never become untraceable if a commercial registry shuts down. Flip the card to inspect the offline ISO 15-digit microchip &amp; vaccine SHA-256 relay.
              </p>

              <div id="passportScene" class="flip-scene" tabindex="0" role="button" aria-label="Flip Sovereign Pet Passport card" aria-pressed="false">
                <div class="flip-card-inner">
                  <div class="flip-face flip-front">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid var(--border-light);padding-bottom:10px;">
                      <div>
                        <span class="mono" style="font-size:0.65rem;font-weight:700;color:var(--olive);">SOVEREIGN PET PASSPORT • OAWP</span>
                        <h4 class="serif" style="margin:3px 0 0;color:var(--indigo);font-size:1.3rem;">Barnaby (Mixed Shepherd)</h4>
                      </div>
                      <span class="pill pill-live">VACCINES VERIFIED</span>
                    </div>
                    <div class="grid-2" style="gap:10px;margin:12px 0;">
                      <div style="background:var(--bg-canvas);padding:10px;border-radius:6px;font-size:0.78rem;">
                        <strong class="mono" style="display:block;font-size:0.65rem;color:var(--olive);">TEMPERAMENT</strong>
                        Shy around trucks; responds to calm kneeling
                      </div>
                      <div style="background:var(--bg-canvas);padding:10px;border-radius:6px;font-size:0.78rem;">
                        <strong class="mono" style="display:block;font-size:0.65rem;color:var(--olive);">RABIES / DHPP</strong>
                        Verified 2026-09-14 (Signed Vet Hash)
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:0.70rem;color:var(--indigo);">
                      <span>$0.00 Forever • Zero Lock-In</span>
                      <span style="background:var(--inv-bg);color:var(--alabaster);padding:4px 10px;border-radius:6px;">Flip for ISO Chip &rarr;</span>
                    </div>
                  </div>

                  <div class="flip-face flip-back">
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--obs-border);padding-bottom:10px;">
                      <span class="mono" style="font-size:0.66rem;color:var(--gold-light);">OFFLINE ISO 15-DIGIT MICROCHIP RELAY</span>
                      <span class="mono" style="font-size:0.66rem;color:var(--obs-emerald);">ZERO CLOUD REQUIRED</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:14px;margin:12px 0;">
                      <svg width="72" height="72" viewBox="0 0 80 80" style="background:#fff;padding:5px;border-radius:8px;flex-shrink:0;" aria-hidden="true">
                        <rect x="4" y="4" width="22" height="22" fill="#14213D" /><rect x="8" y="8" width="14" height="14" fill="#FFF" /><rect x="11" y="11" width="8" height="8" fill="#14213D" />
                        <rect x="54" y="4" width="22" height="22" fill="#14213D" /><rect x="58" y="8" width="14" height="14" fill="#FFF" /><rect x="61" y="11" width="8" height="8" fill="#14213D" />
                        <rect x="4" y="54" width="22" height="22" fill="#14213D" /><rect x="8" y="58" width="14" height="14" fill="#FFF" /><rect x="11" y="61" width="8" height="8" fill="#14213D" />
                        <rect x="34" y="10" width="8" height="8" fill="#14213D" /><rect x="34" y="26" width="14" height="8" fill="#2E6F5E" /><rect x="36" y="44" width="12" height="12" fill="#14213D" /><rect x="56" y="40" width="16" height="8" fill="#C89B3C" /><rect x="56" y="58" width="16" height="14" fill="#14213D" />
                      </svg>
                      <div class="mono" style="font-size:0.72rem;line-height:1.6;color:#6EE7B7;word-break:break-all;">
                        <div>ISO-11784: 981-0200-4489-1037</div>
                        <div style="color:var(--gold-light);">VAX_SHA256: sha256:4f92c8...b10e</div>
                        <div style="color:var(--obs-muted);">Masked relay routes scan to owner + Trusted Buffer—zero address leak.</div>
                      </div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:0.70rem;color:var(--gold-light);">
                      <span>Survives Any Registry Shutdown</span>
                      <span style="border:1px solid var(--gold);padding:4px 10px;border-radius:6px;">Flip Back &larr;</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    ${renderApertureDivider('THE COPPER SHIELD & HARBOR COMPANION', 'dark-to-light')}

    <!-- 3. The Copper Shield + Harbor -->
    ${renderCopperShieldHarbor()}

    ${renderApertureDivider('OPEN FIELD HARDWARE SUITE • 7 DEVICES', 'light-to-dark')}

    <!-- 4. Exploded-View Field Hardware Bench (7 Devices) -->
    ${renderFieldHardwareBench('shelter-hardware-bench')}

    ${renderApertureDivider('HUMAN RELAY SPLITTER & FOUNDING READING ROOM', 'dark-to-light')}

    <!-- 5. Human Relay Chain Splitter + Cinema-Grade Reading Room -->
    <section class="band-warm" data-xray="SEC 2.5 • HUMAN RELAY CHAIN SPLITTER">
      <div class="wrap">
        <div class="card-light" style="border-top:4px solid var(--olive);">
          <div class="split-2" style="align-items:center;">
            <div>
              <div class="kicker">CVRPTW Rescue Logistics • Ordinary Neighbors Complete the Last Mile</div>
              <h2 class="sec-title" style="margin-bottom:10px;">Human Relay Chain Distance Splitter</h2>
              <p style="font-size:0.90rem;color:var(--muted);margin:0 0 16px;">
                Drag the interstate haul distance below to see how Pilot #04 splits daunting drives into safe 60-minute Saturday volunteer segments with pre-filled Jan 1, 2027 Illinois electronic eCVIs and a 10-day micro-foster buffer.
              </p>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span class="mono" style="font-size:0.74rem;font-weight:700;color:var(--indigo);">INTERSTATE CORRIDOR</span>
                <span id="relayMilesVal" class="mono" style="background:var(--inv-bg);color:var(--gold-light);padding:4px 10px;border-radius:6px;font-size:0.78rem;font-weight:700;">240 Miles</span>
              </div>
              <input type="range" id="relaySlider" min="60" max="420" step="60" value="240" style="width:100%;accent-color:var(--gold);" aria-label="Rescue relay corridor distance" />
            </div>

            <div>
              <div id="relayChainNodes" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;"></div>
              <div id="relaySummary" class="mono" style="font-size:0.76rem;color:var(--indigo);background:var(--bg-canvas);border:1px solid var(--border-light);border-left:3px solid var(--olive);border-radius:6px;padding:12px;">
                4 Volunteer Drivers (60 min each) + Auto Electronic eCVI + 10-Day Micro-Foster Buffer &rarr; 94% Adoption Rate
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="essay-room" class="band-light" data-xray="SEC 2.6 • FOUNDING READING ROOM">
      <div class="wrap">
        <article class="essay-frame">
          <div class="kicker">Founding Launch Essay • Cause Foundry, Inc.</div>
          <h2 class="serif" style="font-size:clamp(1.9rem,4vw,2.75rem);color:var(--indigo);margin:0 0 8px;line-height:1.12;">
            The Dogs Who Are Still Wagging Their Tails
          </h2>
          <p class="serif" style="font-style:italic;font-size:1.18rem;color:var(--olive);margin:0 0 20px;">
            Why America Doesn&rsquo;t Have an Animal Crisis&mdash;We Have a Broken Bridge
          </p>
          <div class="gold-rule"></div>

          <div style="font-size:1.04rem;line-height:1.82;color:var(--slate);">
            <p class="drop-cap">
              It is 4:42 on a Friday afternoon inside a crowded county animal shelter. The concrete hallway echoes with fifty voices barking over the hum of fluorescent lights. In kennel nineteen sits a seven-month-old mixed-breed puppy. Every time a pair of boots walks past his gate, he scrambles to his feet, presses his black nose through the chain link, and thumps his tail against the cinderblock wall.
            </p>
            <p>
              He does not know that his seventy-two-hour stray hold expired at noon. He does not know that three more dogs came in off the highway after lunch, that every run is full, or that his name was typed onto a daily urgent list that went out twenty minutes ago as a blurry screenshot in a private social group. He just hears footsteps and thinks: <em>Maybe this one is mine.</em>
              <button type="button" class="btn-outline-dark essay-seam-btn" data-essay-seam="04" style="padding:2px 8px;font-size:0.70rem;margin-left:6px;vertical-align:middle;">&nearr; Seam 1: Shadow-Print OAWP</button>
            </p>
            <p>
              Ninety miles up the interstate, a mother and her eight-year-old son sit at their kitchen table looking at a laptop. They have a fenced yard, a soft blanket already folded in the corner of the living room, and a quiet kind of readiness that takes a family months to reach. They refresh a local adoption website that hasn&rsquo;t synced properly since Tuesday. Every young, kid-friendly dog listed within twenty miles is already marked &ldquo;pending.&rdquo;
              <button type="button" class="btn-outline-dark essay-seam-btn" data-essay-seam="04" style="padding:2px 8px;font-size:0.70rem;margin-left:6px;vertical-align:middle;">&nearr; Seam 2: Lifestyle Match</button>
            </p>
            <div class="pull-quote">
              Two hearts, ninety miles apart. One waiting to be chosen. One waiting to choose. Neither of them ever knew the other existed.
            </div>
            <p>
              In 2025, <strong>597,000 dogs and cats</strong> lost their lives inside U.S. animal shelters&mdash;even though more than 10 million Americans actively consider bringing a pet home every single year. That is <strong>17 waiting homes for every shelter life lost</strong>, and when a dog or cat simply gets moved from an overcrowded county kennel to a destination rescue, <strong>94% get adopted</strong>.
              <button type="button" class="btn-outline-dark essay-seam-btn" data-essay-seam="04" style="padding:2px 8px;font-size:0.70rem;margin-left:6px;vertical-align:middle;">&nearr; Seam 3: 60-Min Relay Solver</button>
            </p>
            <p>
              We do not have a shortage of love. We have <strong>13,712 shelters and rescues</strong> trapped across incompatible legacy software, manual interstate eCVI health-certificate bottlenecks, and commercial platforms that lock missing-pet alerts behind credit-card paywalls.
            </p>
            <p>
              A grieving family should never have to swipe a credit card to mobilize their own neighborhood. And a beloved companion wearing a microchip should never be euthanized as a stray because a private database went dark.
              <button type="button" class="btn-outline-dark essay-seam-btn" data-essay-seam="04" style="padding:2px 8px;font-size:0.70rem;margin-left:6px;vertical-align:middle;">&nearr; Seam 5: BeaconPaw H3 &amp; Copper Shield</button>
            </p>
            <p>
              That is why we are building <strong>Cause Foundry, Inc.</strong> under one non-negotiable standard: <strong>&ldquo;Be a problem solver, not a problem creator.&rdquo;</strong> Through our free, open-source <strong>Open Shelter Exchange</strong>, $20 Shadow-Print county bridges, 60-minute volunteer relays, and zero-paywall <strong>BeaconPaw</strong> alerts, we are tearing down the wall between overloaded kennels and waiting homes&mdash;forever.
            </p>
            <p class="serif" style="font-size:1.2rem;font-weight:700;color:var(--indigo);margin-bottom:0;">
              Those dogs haven&rsquo;t given up on us. Let&rsquo;s build the bridge home.
            </p>
          </div>

          <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            ${renderEmailPair({ variant: 'light', subject: 'Pilot #04 — Zero-Kill Shelter Bridge', compact: true })}
            <a href="/join" data-route="/join" class="btn-primary">Stand on This Bridge &rarr;</a>
          </div>
        </article>
      </div>
    </section>
  `;

  document.getElementById('jumpEssayBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('essay-room')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('shelterInspect04Btn')?.addEventListener('click', () => {
    openCauseDrawer('04');
  });

  document.querySelectorAll<HTMLButtonElement>('.essay-seam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCauseDrawer(btn.dataset.essaySeam ?? '04');
    });
  });

  // 1. Metro East Corridor Simulator
  const btnBroken = document.getElementById('btnModeBroken') as HTMLButtonElement | null;
  const btnBridge = document.getElementById('btnModeBridge') as HTMLButtonElement | null;

  function setBridgeMode(isLive: boolean): void {
    if (btnBroken) {
      btnBroken.style.background = isLive ? 'transparent' : 'var(--obs-rose)';
      btnBroken.style.borderColor = isLive ? 'transparent' : 'var(--obs-rose)';
      btnBroken.style.color = isLive ? 'rgba(248,245,238,0.8)' : '#ffffff';
    }
    if (btnBridge) {
      btnBridge.style.background = isLive ? 'var(--obs-emerald)' : 'transparent';
      btnBridge.style.borderColor = isLive ? 'var(--obs-emerald)' : 'transparent';
      btnBridge.style.color = isLive ? '#052E16' : 'rgba(248,245,238,0.8)';
    }

    const wall = document.getElementById('svgBrokenWall');
    const arcs = document.getElementById('svgLiveArcs');
    const headline = document.getElementById('simHeadline');
    if (wall) wall.style.display = isLive ? 'none' : 'block';
    if (arcs) arcs.style.display = isLive ? 'block' : 'none';
    if (headline) {
      headline.textContent = isLive
        ? 'Open Bridge Active: $20 Shadow-Print Sync, Auto IL eCVI & 60-Min Relay Legs'
        : 'Status Quo: 112% County Kennel, Disconnected CSVs & Manual eCVI Bottleneck';
    }

    ['nodeS1', 'nodeS2', 'nodeS3'].forEach((id) => {
      document.getElementById(id)?.setAttribute('stroke', isLive ? '#10B981' : '#F43F5E');
    });

    const updates: [string, string][] = [
      ['txtS1', isLive ? 'MATCHED IN 4m' : '112% CAP • URGENT'],
      ['txtS2', isLive ? '$20 SHADOW-PRINT' : 'SILOED CSV / PDF'],
      ['txtS3', isLive ? 'AUTO IL eCVI READY' : 'MANUAL PAPER FAX'],
      ['txtD1', isLive ? '94% ADOPTED' : 'STALE LISTINGS'],
      ['txtD2', isLive ? '60m RELAY INBOUND' : 'EMPTY KENNELS'],
      ['txtD3', isLive ? '10d SURGE BUFFER' : 'NEVER ALERTED'],
    ];
    updates.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    });

    const sSync = document.getElementById('statSync');
    const sAdopt = document.getElementById('statAdopt');
    const sAccess = document.getElementById('statAccess');
    if (sSync) {
      sSync.textContent = isLive ? '< 3s Shadow-Print' : '72+ Hours';
      sSync.style.color = isLive ? 'var(--obs-emerald)' : 'var(--obs-rose)';
    }
    if (sAdopt) {
      sAdopt.textContent = isLive ? '94% Adopted' : 'Trapped';
      sAdopt.style.color = isLive ? 'var(--obs-emerald)' : 'var(--obs-rose)';
    }
    if (sAccess) {
      sAccess.textContent = isLive ? '$0.00 Forever' : 'Paywalled Silos';
      sAccess.style.color = isLive ? 'var(--obs-emerald)' : 'var(--gold)';
    }
    playAcoustic(isLive ? 'chord' : 'block');
  }

  btnBroken?.addEventListener('click', () => setBridgeMode(false));
  btnBridge?.addEventListener('click', () => setBridgeMode(true));

  // 2. BeaconPaw Coarse H3 (res 6-7) Hex Grid
  const hexGrid = document.getElementById('hexGrid');
  let speciesMode: 'dog' | 'cat' = 'dog';

  function triggerHexAlert(origin: number): void {
    const r0 = Math.floor(origin / 5);
    const c0 = origin % 5;
    document.querySelectorAll<HTMLButtonElement>('.hex-cell').forEach((cell) => {
      const idx = Number(cell.dataset.idx);
      const dist = Math.hypot(Math.floor(idx / 5) - r0, (idx % 5) - c0);
      cell.className =
        'hex-cell' +
        (dist === 0 ? ' origin' : dist <= 1.5 ? ' ring1' : dist <= 2.6 ? ' ring2' : '');
    });

    const status = document.getElementById('hexStatus');
    const telemetry = document.getElementById('hexTelemetry');
    if (status) status.textContent = `ALERT LIVE IN COARSE H3 CELL H3-${10 + origin} (RES 6–7)`;
    if (telemetry) {
      telemetry.textContent = buildAlertTelemetry({ cellLabel: `H3-${10 + origin}`, species: speciesMode });
    }
    playAcoustic('tick');
  }

  if (hexGrid) {
    hexGrid.innerHTML = Array.from({ length: 15 }, (_, i) => {
      return `<button type="button" class="hex-cell" data-idx="${i}">H3-${10 + i}</button>`;
    }).join('');
    hexGrid.querySelectorAll<HTMLButtonElement>('.hex-cell').forEach((cell) => {
      cell.addEventListener('click', () => triggerHexAlert(Number(cell.dataset.idx)));
    });
  }

  const modeDogBtn = document.getElementById('modeDogBtn');
  const modeCatBtn = document.getElementById('modeCatBtn');
  const setSpecies = (mode: 'dog' | 'cat') => {
    speciesMode = mode;
    const titleEl = document.getElementById('hexSpeciesTitle');
    const readoutEl = document.getElementById('hexReadout');
    if (titleEl && readoutEl) {
      if (mode === 'dog') {
        titleEl.textContent = 'Lost Dog Protocol: Do Not Chase — Drop a Quiet Sighting Pin';
        readoutEl.textContent =
          'Broadcasts expanding 1->3->5->10-mile alerts through coarse neighborhood H3 (res 6–7) cells—never continuous GPS tracking, never paywalled.';
      } else {
        titleEl.textContent = 'Indoor Cat Protocol: Search Within 3 Doors & Dusk Quiet Hours';
        readoutEl.textContent =
          'Displaced indoor cats hide silently within 1–3 houses. BeaconPaw targets immediate adjacent H3 (res 6–7) micro-cells with humane yard-check cards at $0.00.';
      }
    }
    if (modeDogBtn && modeCatBtn) {
      modeDogBtn.className = mode === 'dog' ? 'btn-primary' : 'btn-ghost';
      modeCatBtn.className = mode === 'cat' ? 'btn-primary' : 'btn-ghost';
      modeDogBtn.style.padding = '5px 10px';
      modeCatBtn.style.padding = '5px 10px';
      modeDogBtn.style.fontSize = '0.72rem';
      modeCatBtn.style.fontSize = '0.72rem';
    }
    playAcoustic('tick');
  };

  modeDogBtn?.addEventListener('click', () => setSpecies('dog'));
  modeCatBtn?.addEventListener('click', () => setSpecies('cat'));

  // 3. 3D Flip Sovereign Pet Passport
  const passportScene = document.getElementById('passportScene');
  const togglePassport = () => {
    if (!passportScene) return;
    const flipped = passportScene.classList.toggle('flipped');
    passportScene.setAttribute('aria-pressed', String(flipped));
    playAcoustic('tick');
  };
  passportScene?.addEventListener('click', togglePassport);
  passportScene?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      togglePassport();
    }
  });

  // 4. Human Relay Chain Splitter
  const relaySlider = document.getElementById('relaySlider') as HTMLInputElement | null;
  const renderRelayChain = (miles: number) => {
    const legs = Math.max(1, Math.round(miles / 60));
    const valEl = document.getElementById('relayMilesVal');
    const nodesEl = document.getElementById('relayChainNodes');
    const sumEl = document.getElementById('relaySummary');
    if (valEl) valEl.textContent = `${miles} Miles`;
    if (nodesEl) {
      nodesEl.innerHTML = Array.from({ length: legs }, (_, i) => {
        const legBadge = `<span class="mono" style="background:var(--inv-bg);color:var(--alabaster);padding:6px 10px;border-radius:6px;font-size:0.72rem;">Leg ${i + 1}: 60m Driver</span>`;
        return i < legs - 1 ? `${legBadge}<span class="mono" style="color:var(--olive);font-weight:700;">&rarr;</span>` : legBadge;
      }).join('');
    }
    if (sumEl) {
      sumEl.textContent = `${legs} Volunteer ${legs === 1 ? 'Driver' : 'Drivers'} (60 min each) + Auto Electronic eCVI + 10-Day Micro-Foster Buffer -> 94% Adoption Rate`;
    }
  };
  relaySlider?.addEventListener('input', () => {
    renderRelayChain(Number(relaySlider.value));
  });
  renderRelayChain(240);

  // 5. Mount Copper Shield + Harbor + Field Hardware Bench + Apertures
  const cleanHarbor = mountCopperShieldHarbor();
  const cleanHardware = mountFieldHardwareBench();
  const cleanApertures = observeApertures(container);

  return () => {
    cleanHarbor();
    cleanHardware();
    cleanApertures();
  };
}
