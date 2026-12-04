import { playAcoustic } from '../utils/acoustics';
import { escapeHtml } from '../utils/escape';

export interface HardwareLayer {
  name: string;
  badge: string;
  desc: string;
  specs: string[];
  color: string;
}

export interface FieldDeviceSpec {
  id: string;
  tabLabel: string;
  bom: string;
  title: string;
  badge: string;
  summary: string;
  layers: HardwareLayer[];
}

export const FIELD_DEVICES: FieldDeviceSpec[] = [
  {
    id: 'beacontower',
    tabLabel: 'Solar BeaconTower ($34)',
    bom: '$34 BOM • 96h Zero-Sun',
    title: 'Dual-Use Solar LoRa BeaconTower (Pilot #03 + #04)',
    badge: 'CONVERGENCE NODE • CERN-OHL-S-2.0 + AGPL-3.0-ONLY',
    summary:
      'Dual-use sub-GHz LoRa relay keeping EMS disaster crews connected through 96-hour zero-solar blackouts while listening for Silent Whistle lost-pet collar pings.',
    layers: [
      {
        name: '01 • MONOCRYSTALLINE SOLAR CANOPY',
        badge: 'LAYER 01 • TOP CANOPY',
        desc: 'Weather-sealed 5V trickle solar lid maintaining a 96-hour zero-solar LiFePO4 reserve.',
        specs: ['• Blackout Survival: >=96h zero-sun', '• BOM Allocation: $7.20', '• License: CERN-OHL-S-2.0 CAD'],
        color: '#C89B3C',
      },
      {
        name: '02 • IP67 HURRICANE ENCLOSURE',
        badge: 'LAYER 02 • WEATHER SHELL',
        desc: 'UV-stabilized gasket housing with tool-free pole straps for rapid EMS or shelter mounting.',
        specs: ['• Ingress Rating: IP67 storm sealed', '• Mount: Pole, roof, or shelter fence', '• Open STL/STEP files'],
        color: '#94A3B8',
      },
      {
        name: '03 • HEALING OLIVE SENSOR & POWER PCB',
        badge: 'LAYER 03 • POWER & WATCHDOG PCB',
        desc: '4-layer KiCad board with cold-weather LiFePO4 charging and ultra-low quiescent watchdog.',
        specs: ['• Hardware brownout recovery', '• Receives Silent Whistle pings', '• Open KiCad Gerbers'],
        color: '#10B981',
      },
      {
        name: '04 • SX1262 SUB-GHZ LORA TRANSCEIVER',
        badge: 'LAYER 04 • SUB-GHZ RADIO',
        desc: '915/868 MHz LoRa transceiver running at 2.22% duty cycle with 100% Class-1 SOS at 30% RF loss.',
        specs: ['• Duty Cycle: 2.22% (<=10% FCC/EU)', '• Target Cap: <=4.0x BOM ($115)', '• Zero cellular subscription'],
        color: '#E2BE6E',
      },
      {
        name: '05 • AGPL-3.0 CRDT + LORA FIRMWARE',
        badge: 'LAYER 05 • OPEN FIRMWARE',
        desc: 'Auto-spliced [Hybrid #1] firmware merging PR #14 Merkle-CRDT (1.22 MB RAM) and PR #19 LoRa MAC.',
        specs: ['• Partition Heal: 4.53 ms', '• CRDT RAM: 1.22 MB', '• License: AGPL-3.0-only'],
        color: '#A78BFA',
      },
    ],
  },
  {
    id: 'silent-whistle',
    tabLabel: 'Silent Whistle Suite ($1.25–$28)',
    bom: '$1.25 / $9 / $28 • $0/mo Forever',
    title: '3-Tier "Silent Whistle" Collar Suite (Zero Monthly Cell Fees)',
    badge: 'PILOT #04 COLLAR HARDWARE • TAMPER-CUT TRACE • $0/MO',
    summary:
      'Modular collar beacons pairing with Pilot #03 BeaconTowers: $1.25 QR/NFC tag -> $9 BOM LoRa/BLE with tamper-cut trace -> $28 BOM Pro GNSS-LoRa.',
    layers: [
      {
        name: '01 • TIER 1: $1.25 QR/NFC BRASS PASSPORT TAG',
        badge: 'TIER 01 • $1.25 PASSIVE TAG',
        desc: 'Laser-etched brass & epoxy NFC tag linking offline to Sovereign Pet Passport + masked Copper Shield relay.',
        specs: ['• BOM Cost: $1.25', '• Battery Required: None', '• Works with any smartphone'],
        color: '#C89B3C',
      },
      {
        name: '02 • TIER 2: $9 BOM LORA/BLE + TAMPER-CUT TRACE',
        badge: 'TIER 02 • $9 BOM BEACON',
        desc: 'Sub-GHz LoRa + BLE beacon with conductive tamper-cut collar trace that fires an instant alert if cut off.',
        specs: ['• BOM Cost: $9.00', '• Multi-month coin/LiPo life', '• Tamper-cut trace alarm'],
        color: '#10B981',
      },
      {
        name: '03 • TIER 3: $28 BOM PRO GNSS-LORA COLLAR',
        badge: 'TIER 03 • $28 PRO BEACON',
        desc: 'Adds low-power burst GNSS wake-on-lost-mode reporting coarse H3 coordinates over Pilot #03 mesh.',
        specs: ['• BOM Cost: $28.00', '• Monthly Fee: $0.00 forever', '• Coarse-H3 privacy lock'],
        color: '#38BDF8',
      },
      {
        name: '04 • SEALED SILICONE COLLAR SLEEVE',
        badge: 'LAYER 04 • IP68 SLEEVE',
        desc: 'Lightweight 14g splash-and-mud sleeve sized for small dogs and cats without snagging.',
        specs: ['• Weight: ~14g (Tier 2)', '• Rounded pet-safe chamfer', '• Open mold STEP files'],
        color: '#94A3B8',
      },
      {
        name: '05 • MASKED BEACONPAW RELAY BINDING',
        badge: 'LAYER 05 • ZERO-SURVEILLANCE FIRMWARE',
        desc: 'Broadcasts rotating ephemeral IDs only when marked lost—zero continuous movement tracking.',
        specs: ['• Ephemeral rotating keys', '• Zero vendor cloud lock-in', '• AGPL-3.0-only'],
        color: '#A78BFA',
      },
    ],
  },
  {
    id: 'shadow-print',
    tabLabel: 'Shadow-Print Bridge ($20)',
    bom: '$20 BOM • <3s Ctrl+P Sync',
    title: '$20 Shadow-Print Bridge (Zero Software Rip-Outs)',
    badge: 'LEGACY COUNTY PC ADAPTER • ZERO MIGRATION',
    summary:
      'Plug-and-play virtual print appliance for ancient county shelter PCs: staff press Ctrl+P on kennel cards as usual, syncing PII-scrubbed pets in <3 seconds.',
    layers: [
      {
        name: '01 • USB / ETHERNET PRINT SPOOLER TAP',
        badge: 'LAYER 01 • ZERO-TOUCH INPUT',
        desc: 'Emulates a standard generic USB thermal/laser printer so Chameleon, PetPoint, or Excel need zero plugins.',
        specs: ['• BOM Cost: $20.00', '• Setup Time: <5 minutes', '• Works on Windows 7/10/11'],
        color: '#C89B3C',
      },
      {
        name: '02 • ON-DEVICE PII REDACTION FILTER',
        badge: 'LAYER 02 • PRIVACY BOUNDARY',
        desc: 'Strips owner phone numbers and home street addresses locally before any kennel card leaves the building.',
        specs: ['• Zero raw PII egress', '• Keeps animal ID, age, hold expiry', '• Deterministic regex + OCR'],
        color: '#10B981',
      },
      {
        name: '03 • PASS-THROUGH TO PHYSICAL PRINTER',
        badge: 'LAYER 03 • PAPER WORKFLOW INTACT',
        desc: 'Prints the physical kennel cage card immediately so front-desk routines never slow down by a single second.',
        specs: ['• Zero lost print jobs', '• Offline queue buffer', '• <3s OAWP JSON sync'],
        color: '#A78BFA',
      },
    ],
  },
  {
    id: 'acoustic-puck',
    tabLabel: 'Kennel Stress Puck ($15)',
    bom: '$15 BOM • Non-Identifying Audio',
    title: '$15 Acoustic Kennel-Stress Puck',
    badge: 'ON-DEVICE dB & BARK-SPIKE MONITOR • ZERO VOICE RECORDING',
    summary:
      'Edge DSP puck measuring kennel decibel surges and nighttime distress spikes without ever recording or transmitting human speech.',
    layers: [
      {
        name: '01 • CLIP-ON ACOUSTIC HOUSING',
        badge: 'LAYER 01 • KENNEL MOUNT',
        desc: 'Wash-safe clip housing mounted above kennel rows to track environmental stress waves.',
        specs: ['• BOM Cost: $15.00', '• IP65 hose-down resistant', '• USB-C or PoE powered'],
        color: '#94A3B8',
      },
      {
        name: '02 • ON-CHIP FFT & dB ENVELOPE DSP',
        badge: 'LAYER 02 • ZERO RAW AUDIO',
        desc: 'Computes SPL and bark-cluster cadence locally in RAM and discards raw audio samples every 20 ms.',
        specs: ['• Raw audio stored: 0 bytes', '• Flags overnight distress alerts', '• Guides quiet kennel pairing'],
        color: '#10B981',
      },
      {
        name: '03 • OAWP STRESS HEATMAP TELEMETRY',
        badge: 'LAYER 03 • TRANSFER PRIORITY',
        desc: 'Flags high-stress kennels for urgent micro-foster placement before behavioral decline sets in.',
        specs: ['• Feeds Micro-Foster Surge', '• AGPL-3.0 firmware', '• Zero cloud audio upload'],
        color: '#A78BFA',
      },
    ],
  },
  {
    id: 'microchip-wand',
    tabLabel: 'Intake Chip Wand ($30)',
    bom: '$30 BOM • ISO 11784/11785',
    title: '$30 Open Intake Microchip Wand',
    badge: '134.2 kHz OPEN READER • SOVEREIGN PET PASSPORT BRIDGE',
    summary:
      'Open-firmware 134.2 kHz FDX-B microchip scanner writing directly into Sovereign Pet Passports and checking masked cross-registry alerts.',
    layers: [
      {
        name: '01 • 134.2 kHz FERRITE COIL HEAD',
        badge: 'LAYER 01 • FDX-B ANTENNA',
        desc: 'Wide-sweep coil tuned for nervous strays so intake techs read chips on the first gentle pass.',
        specs: ['• BOM Cost: $30.00', '• ISO 11784 / 11785 compliant', '• Reads 15-digit chips cleanly'],
        color: '#C89B3C',
      },
      {
        name: '02 • OLED VERIFICATION & HAPTIC BUZZ',
        badge: 'LAYER 02 • FIELD READOUT',
        desc: 'Displays the 15-digit ID plus instant SHA-256 Sovereign Pet Passport match status offline.',
        specs: ['• Offline cache ready', '• USB-HID keyboard wedge', '• Zero proprietary lock-in'],
        color: '#10B981',
      },
      {
        name: '03 • MASKED BEACONPAW MATCH PING',
        badge: 'LAYER 03 • INSTANT REUNIFICATION',
        desc: 'Triggers masked Copper Shield owner verification in <500ms if the scanned chip matches an active lost alert.',
        specs: ['• Zero owner address leak', '• Auto-populates intake form', '• AGPL-3.0 firmware'],
        color: '#A78BFA',
      },
    ],
  },
  {
    id: 'crate-puck',
    tabLabel: 'Transport Crate Puck ($22)',
    bom: '$22 BOM • Relay Climate Guard',
    title: '$22 Transport Crate Climate & Tilt Puck',
    badge: '60-MIN RELAY SAFETY • TEMP, HUMIDITY & TILT LOGS',
    summary:
      'Clips onto rescue crates during 60-minute volunteer relays to log temperature, humidity, and sudden tilt while verifying safe leg handoffs.',
    layers: [
      {
        name: '01 • CRATE-DOOR CLIP & ACCEL SENSOR',
        badge: 'LAYER 01 • CLIMATE + IMU',
        desc: 'Monitors cabin temperature, heat-index alerts, and crate stability across multi-leg weekend transfers.',
        specs: ['• BOM Cost: $22.00', '• Temp/RH + 3-axis IMU', '• Clips onto any wire crate'],
        color: '#C89B3C',
      },
      {
        name: '02 • BLE HANDOFF CHECK-IN BEACON',
        badge: 'LAYER 02 • RELAY HANDOFF',
        desc: 'Logs signed volunteer leg handoffs cleanly without forcing drivers to type forms in parking lots.',
        specs: ['• 1-tap driver handoff', '• Feeds Pilot #06 cold-chain', '• Shared CVRPTW telemetry'],
        color: '#10B981',
      },
      {
        name: '03 • CABIN OVERHEAT BUZZER',
        badge: 'LAYER 03 • FAIL-SAFE ALARM',
        desc: 'Sounds an immediate local audible alert if cargo temperature climbs toward unsafe thresholds.',
        specs: ['• Works 100% offline', '• Audible + driver phone ping', '• AGPL-3.0 firmware'],
        color: '#F43F5E',
      },
    ],
  },
  {
    id: 'trail-cam',
    tabLabel: 'Quiet Trail-Cam ($35)',
    bom: '$35 BOM • PIR Verification',
    title: '$35 Quiet Verification Trail-Cam Station',
    badge: 'SOLAR PIR NODE • FEEDS COPPER SHIELD STAGE 1',
    summary:
      'Low-power solar PIR trail-cam placed at quiet feeding stations to verify shy lost pets without human crowding—feeding Copper Shield Stage 1.',
    layers: [
      {
        name: '01 • CAMO SOLAR PIR ENCLOSURE',
        badge: 'LAYER 01 • QUIET FEEDING STATION',
        desc: 'Weatherproof PIR motion housing mounted at scent/feeding stations so frightened pets return calmly.',
        specs: ['• BOM Cost: $35.00', '• Zero flash IR illumination', '• 14-day solar autonomy'],
        color: '#2E6F5E',
      },
      {
        name: '02 • LOW-BANDWIDTH LORA / SD THUMBNAIL',
        badge: 'LAYER 02 • EDGE VERIFICATION',
        desc: 'Sends compressed confirmation frames to geo-sleuths and Copper Shield without exposing landowner addresses.',
        specs: ['• Coarse H3 cell tag only', '• Auto-purges non-target frames', '• Feeds Copper Shield Stage 1'],
        color: '#C89B3C',
      },
      {
        name: '03 • HUMANE TRAP TRIGGER BRIDGE',
        badge: 'LAYER 03 • SAFE RETRIEVAL',
        desc: 'Optional magnetic reed sensor notifies the rescue team the instant a humane trap closes so no pet waits alone.',
        specs: ['• <5s closure alert', '• Prevents overnight trap stress', '• CERN-OHL + AGPL-3.0'],
        color: '#A78BFA',
      },
    ],
  },
];

function renderExplodedSvg(device: FieldDeviceSpec): string {
  const count = device.layers.length;
  const startY = count === 3 ? 110 : 84;
  const stepY = count === 3 ? 50 : 34;

  return device.layers
    .map((layer, idx) => {
      const y = startY + idx * stepY;
      return `
        <g
          class="hw-layer-group"
          data-hw-layer="${idx}"
          tabindex="0"
          role="button"
          aria-label="${escapeHtml(layer.name)}"
          style="cursor:pointer;transition:transform 0.28s cubic-bezier(0.22,1,0.36,1);"
        >
          <polygon
            points="270,${y} 436,${y + 42} 270,${y + 84} 104,${y + 42}"
            fill="rgba(17,24,39,0.92)"
            stroke="${layer.color}"
            stroke-width="2"
          />
          <text
            x="270"
            y="${y + 46}"
            text-anchor="middle"
            fill="#F8F5EE"
            font-family="JetBrains Mono"
            font-size="10"
            font-weight="600"
          >${escapeHtml(layer.name)}</text>
        </g>
      `;
    })
    .join('');
}

export function renderFieldHardwareBench(sectionId = 'hardware-bench'): string {
  const activeDevice = FIELD_DEVICES[0]!;
  const initialLayer = activeDevice.layers[0]!;

  return `
    <section id="${escapeHtml(sectionId)}" class="band-obs" data-xray="SEC 2.4 • 7-DEVICE EXPLODED FIELD HARDWARE BENCH">
      <div class="wrap">
        <div class="kicker">Open Hardware Suite • CERN-OHL-S-2.0 &amp; AGPL-3.0-only • &le;4.0&times; Cap</div>
        <h2 class="sec-title">Exploded-View Field Hardware Bench (All 7 Open Devices)</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Select any device across our field suite—from the Dual-Use Solar LoRa BeaconTower and 3-Tier Silent Whistle Collar Suite to the $20 Shadow-Print Bridge—and drag the depth slider to inspect every layer.
        </p>

        <div class="hw-device-tabs" role="tablist" aria-label="Select field hardware device">
          ${FIELD_DEVICES.map(
            (d, idx) => `
              <button
                type="button"
                role="tab"
                aria-selected="${idx === 0}"
                class="hw-device-btn${idx === 0 ? ' active' : ''}"
                data-hw-device="${escapeHtml(d.id)}"
              >
                ${escapeHtml(d.tabLabel)}
              </button>
            `,
          ).join('')}
        </div>

        <div class="split-2" style="align-items:center;">
          <div class="card-obs" style="background:var(--obs-surface);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
              <label for="explodeSlider" class="mono" style="font-size:0.74rem;color:var(--gold-light);">2.5D EXPLODED DEPTH</label>
              <span id="explodePct" class="mono" style="font-size:0.76rem;color:var(--obs-emerald);font-weight:700;">45%</span>
            </div>
            <input type="range" id="explodeSlider" min="0" max="100" value="45" style="width:100%;accent-color:var(--gold);margin-bottom:12px;" />

            <svg id="hwExplodedSvg" viewBox="0 0 540 340" width="100%" fill="none" aria-label="2.5D Exploded Hardware Bench">
              ${renderExplodedSvg(activeDevice)}
            </svg>
          </div>

          <div class="card-obs" style="border-color:var(--gold-dim);">
            <div id="hwDeviceBadge" class="mono" style="font-size:0.68rem;color:var(--gold-light);margin-bottom:4px;">
              ${escapeHtml(activeDevice.badge)}
            </div>
            <h3 id="hwDeviceTitle" class="serif" style="margin:0 0 8px;color:var(--alabaster);font-size:1.38rem;">
              ${escapeHtml(activeDevice.title)}
            </h3>
            <p id="hwDeviceSummary" style="margin:0 0 14px;font-size:0.86rem;color:var(--obs-muted);">
              ${escapeHtml(activeDevice.summary)}
            </p>

            <div style="background:var(--obs-surface);border:1px solid var(--obs-border);border-radius:8px;padding:14px;">
              <div id="hwLayerBadge" class="mono" style="font-size:0.70rem;color:var(--obs-emerald);font-weight:700;">
                ${escapeHtml(initialLayer.badge)}
              </div>
              <div id="hwLayerTitle" class="serif" style="font-size:1.12rem;color:var(--alabaster);font-weight:700;margin:4px 0;">
                ${escapeHtml(initialLayer.name)}
              </div>
              <p id="hwLayerDesc" style="margin:0 0 10px;font-size:0.82rem;color:var(--obs-muted);">
                ${escapeHtml(initialLayer.desc)}
              </p>
              <div id="hwLayerSpecs" class="mono" style="font-size:0.73rem;color:#6EE7B7;line-height:1.65;">
                ${initialLayer.specs.map((s) => `<div>${escapeHtml(s)}</div>`).join('')}
              </div>
            </div>

            <div id="hwLayerQuickBtns" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
              ${activeDevice.layers
                .map(
                  (_, idx) =>
                    `<button type="button" class="btn-ghost hw-pick-btn" data-hw-layer-pick="${idx}" style="padding:4px 10px;font-size:0.72rem;">Layer 0${idx + 1}</button>`,
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- 3-Tier Silent Whistle Collar Suite Strip -->
        <div class="hw-tier-grid">
          <article class="card-obs" style="border-top:3px solid var(--gold);padding:16px;">
            <div class="mono" style="font-size:0.68rem;color:var(--gold-light);">SILENT WHISTLE TIER 1</div>
            <h4 class="serif" style="margin:4px 0;color:var(--alabaster);font-size:1.1rem;">$1.25 QR/NFC Passport Tag</h4>
            <p style="margin:0;font-size:0.80rem;color:var(--obs-muted);">Zero batteries. Offline Sovereign Pet Passport + masked Copper Shield relay for every family.</p>
          </article>
          <article class="card-obs" style="border-top:3px solid var(--obs-emerald);padding:16px;">
            <div class="mono" style="font-size:0.68rem;color:var(--obs-emerald);">SILENT WHISTLE TIER 2</div>
            <h4 class="serif" style="margin:4px 0;color:var(--alabaster);font-size:1.1rem;">$9 BOM LoRa/BLE + Tamper-Cut</h4>
            <p style="margin:0;font-size:0.80rem;color:var(--obs-muted);">Multi-month collar beacon with conductive tamper-cut trace talking to Pilot #03 BeaconTowers.</p>
          </article>
          <article class="card-obs" style="border-top:3px solid var(--obs-sky);padding:16px;">
            <div class="mono" style="font-size:0.68rem;color:var(--obs-sky);">SILENT WHISTLE TIER 3</div>
            <h4 class="serif" style="margin:4px 0;color:var(--alabaster);font-size:1.1rem;">$28 BOM Pro GNSS-LoRa ($0/mo)</h4>
            <p style="margin:0;font-size:0.80rem;color:var(--obs-muted);">Burst GNSS wake-on-lost-mode over sub-GHz LoRa mesh—zero cellular SIM, $0/month forever.</p>
          </article>
        </div>
      </div>
    </section>
  `;
}

export function mountFieldHardwareBench(): () => void {
  let currentDevice = FIELD_DEVICES[0]!;
  let explodePct = 45;

  const slider = document.getElementById('explodeSlider') as HTMLInputElement | null;
  const pctEl = document.getElementById('explodePct');
  const svgEl = document.getElementById('hwExplodedSvg');

  function applyExplode(pct: number): void {
    explodePct = pct;
    if (pctEl) pctEl.textContent = `${pct}%`;
    const groups = Array.from(document.querySelectorAll<SVGGElement>('.hw-layer-group'));
    const mid = (groups.length - 1) / 2;
    groups.forEach((g, idx) => {
      const offset = ((idx - mid) * 18 * pct) / 100;
      g.style.transform = `translateY(${offset.toFixed(1)}px)`;
    });
  }

  function selectLayer(idx: number): void {
    const layer = currentDevice.layers[idx] ?? currentDevice.layers[0];
    if (!layer) return;
    const badgeEl = document.getElementById('hwLayerBadge');
    const titleEl = document.getElementById('hwLayerTitle');
    const descEl = document.getElementById('hwLayerDesc');
    const specsEl = document.getElementById('hwLayerSpecs');
    if (badgeEl) badgeEl.textContent = layer.badge;
    if (titleEl) titleEl.textContent = layer.name;
    if (descEl) descEl.textContent = layer.desc;
    if (specsEl) {
      specsEl.innerHTML = layer.specs.map((s) => `<div>${escapeHtml(s)}</div>`).join('');
    }
    playAcoustic('tick');
  }

  function bindLayerInteractions(): void {
    document.querySelectorAll<SVGGElement>('.hw-layer-group').forEach((g) => {
      const idx = Number(g.dataset.hwLayer ?? '0');
      g.addEventListener('click', () => selectLayer(idx));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectLayer(idx);
        }
      });
    });

    document.querySelectorAll<HTMLButtonElement>('[data-hw-layer-pick]').forEach((btn) => {
      btn.addEventListener('click', () => selectLayer(Number(btn.dataset.hwLayerPick ?? '0')));
    });
  }

  function selectDevice(deviceId: string): void {
    const found = FIELD_DEVICES.find((d) => d.id === deviceId);
    if (!found) return;
    currentDevice = found;

    document.querySelectorAll<HTMLButtonElement>('[data-hw-device]').forEach((btn) => {
      const match = btn.dataset.hwDevice === deviceId;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', String(match));
    });

    const dBadge = document.getElementById('hwDeviceBadge');
    const dTitle = document.getElementById('hwDeviceTitle');
    const dSummary = document.getElementById('hwDeviceSummary');
    const quickBtns = document.getElementById('hwLayerQuickBtns');

    if (dBadge) dBadge.textContent = found.badge;
    if (dTitle) dTitle.textContent = found.title;
    if (dSummary) dSummary.textContent = found.summary;
    if (svgEl) svgEl.innerHTML = renderExplodedSvg(found);
    if (quickBtns) {
      quickBtns.innerHTML = found.layers
        .map(
          (_, idx) =>
            `<button type="button" class="btn-ghost hw-pick-btn" data-hw-layer-pick="${idx}" style="padding:4px 10px;font-size:0.72rem;">Layer 0${idx + 1}</button>`,
        )
        .join('');
    }

    bindLayerInteractions();
    applyExplode(explodePct);
    selectLayer(0);
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw-device]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.hwDevice) selectDevice(btn.dataset.hwDevice);
    });
  });

  slider?.addEventListener('input', () => applyExplode(Number(slider.value)));

  bindLayerInteractions();
  applyExplode(45);

  return () => {};
}
