import { playAcoustic } from '../utils/acoustics';
import { escapeHtml } from '../utils/escape';

interface ShieldStageSpec {
  id: 'lookalike' | 'scam' | 'buffer';
  num: string;
  label: string;
  eventTitle: string;
  verdictBadge: string;
  verdictColor: string;
  rawInput: string;
  actionTaken: string;
  ownerPhoneState: string;
}

const SHIELD_STAGES: ShieldStageSpec[] = [
  {
    id: 'lookalike',
    num: 'STAGE 01',
    label: 'Look-Alike Suppression',
    eventTitle: 'Inbound Tip #418: Blurry dusk photo (0.6 mi away)',
    verdictBadge: 'SUPPRESSED • CLEARED LOOK-ALIKE',
    verdictColor: '#E2BE6E',
    rawInput:
      'Matches neighborhood resident shepherd already logged twice this week + Trail-Cam Station confirms collar mismatch.',
    actionTaken:
      'Auto-tagged "Cleared Look-Alike" in geo-sleuth log so repeat false alarms never wake the grieving owner at 11:30 PM.',
    ownerPhoneState: 'SILENT (Zero false-hope spike)',
  },
  {
    id: 'scam',
    num: 'STAGE 02',
    label: 'AI-Vet & 2FA Scam Firewall',
    eventTitle: 'Inbound Caller: "Emergency vet needs $680 prepayment + 6-digit code"',
    verdictBadge: 'BLOCKED • 2026 EXTORTION / 2FA SCAM',
    verdictColor: '#F43F5E',
    rawInput:
      'Spoofed clinic caller-ID demanding instant Zelle prepayment and requesting 6-digit Google Voice / 2FA verification code.',
    actionTaken:
      'Hard-blocked at masked relay edge. Clinic verification fails OAWP roster check; 2FA/payment requests are auto-quarantined and logged.',
    ownerPhoneState: 'PROTECTED (Zero scam ring-through)',
  },
  {
    id: 'buffer',
    num: 'STAGE 03',
    label: 'Trusted Buffer Human Relay',
    eventTitle: 'Inbound Sighting #421: Calm porch sighting with clear ear-notch photo',
    verdictBadge: 'ROUTED TO TRUSTED BUFFER -> VERIFIED',
    verdictColor: '#10B981',
    rawInput:
      'Geo-sleuth neighbor uploads non-chasing porch photo inside coarse H3 cell H3-17 with Quiet Verification timestamp.',
    actionTaken:
      'Trusted Buffer (sister/rescue volunteer) confirms markings in 90 seconds before gently alerting the owner with exact quiet-approach instructions.',
    ownerPhoneState: 'GENTLY NOTIFIED (Verified real lead)',
  },
];

interface ReflectionCard {
  id: string;
  title: string;
  body: string;
}

const REFLECTIONS: ReflectionCard[] = [
  {
    id: 'both-and',
    title: 'Holding Both Hope & Exhaustion',
    body: 'Ambiguous loss means you can prepare tonight’s scent station and still let your shoulders drop for sixty seconds. Caring deeply does not require burning yourself down.',
  },
  {
    id: 'no-blame',
    title: 'Tonight Without Self-Blame',
    body: 'If your dog bolted past a gate or slipped a harness, replaying the three seconds on loop will not bring them home faster. Steady steps tonight beat panic every time.',
  },
  {
    id: 'step-back',
    title: 'Letting the Trusted Buffer Carry Watch',
    body: 'Switch on Quiet Guardian Mode when you need two hours of real sleep. Your Trusted Buffer and coarse-H3 geo-sleuths stay awake so you do not have to stare at a screen alone.',
  },
];

export function renderCopperShieldHarbor(): string {
  const firstStage = SHIELD_STAGES[0]!;
  const firstRef = REFLECTIONS[0]!;

  return `
    <section class="band-warm" data-xray="SEC 2.3 • COPPER SHIELD FIREWALL & HARBOR">
      <div class="wrap">
        <div class="kicker">Zero-Exploitation Protection • Copper Shield &amp; Harbor</div>
        <h2 class="sec-title">Protect the Grieving Family: Heartbreak Firewall &amp; Calm Storm Companion</h2>
        <div class="gold-rule"></div>

        <div class="split-2" style="align-items:stretch;">
          <!-- THE COPPER SHIELD: 3-Stage Heartbreak Firewall -->
          <article class="card-light" style="border-top:4px solid var(--gold);display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
                <div>
                  <div class="kicker" style="margin-bottom:4px;">THE COPPER SHIELD • 3-STAGE FIREWALL</div>
                  <h3 class="serif" style="margin:0;color:var(--indigo);font-size:1.35rem;">Heartbreak &amp; Scam Firewall Visualizer</h3>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" id="quietGuardianToggle" class="mode-pill-toggle" aria-pressed="true">
                    &#128737; Quiet Guardian: ON
                  </button>
                  <button type="button" id="vacationPassToggle" class="mode-pill-toggle" aria-pressed="false">
                    &#9992; Vacation Sitter Pass: OFF
                  </button>
                </div>
              </div>

              <p style="font-size:0.86rem;color:var(--muted);margin:0 0 14px;">
                A lost-pet post shouldn&rsquo;t turn a family&rsquo;s phone into a midnight target for false look-alike tips, 2FA hijackers, or AI vet extortion scams. Step through all 3 firewall stages:
              </p>

              <div class="shield-stage-grid" role="tablist" aria-label="Copper Shield firewall stages">
                ${SHIELD_STAGES.map(
                  (st, idx) => `
                    <button
                      type="button"
                      role="tab"
                      aria-selected="${idx === 0}"
                      class="shield-stage-btn${idx === 0 ? ' active' : ''}"
                      data-shield-stage="${st.id}"
                    >
                      <span class="shield-stage-num">${escapeHtml(st.num)}</span>
                      <strong style="font-size:0.78rem;">${escapeHtml(st.label)}</strong>
                    </button>
                  `,
                ).join('')}
              </div>

              <div class="firewall-feed-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  <span id="shieldVerdictBadge" class="mono" style="font-size:0.68rem;font-weight:700;color:${firstStage.verdictColor};">
                    ${escapeHtml(firstStage.verdictBadge)}
                  </span>
                  <span id="shieldModeNote" class="mono" style="font-size:0.66rem;color:var(--obs-muted);">
                    Quiet Guardian Active • Trusted Buffer Live
                  </span>
                </div>
                <div id="shieldEventTitle" class="serif" style="font-size:1.05rem;font-weight:700;color:var(--alabaster);margin-bottom:6px;">
                  ${escapeHtml(firstStage.eventTitle)}
                </div>
                <p id="shieldRawInput" style="font-size:0.80rem;color:var(--obs-muted);margin:0 0 8px;">
                  ${escapeHtml(firstStage.rawInput)}
                </p>
                <div id="shieldActionTaken" style="font-size:0.80rem;color:#E5E7EB;background:rgba(255,255,255,0.04);border-radius:6px;padding:8px 10px;margin-bottom:8px;">
                  ${escapeHtml(firstStage.actionTaken)}
                </div>
                <div class="mono" style="font-size:0.72rem;color:var(--obs-emerald);">
                  Owner Phone State: <span id="shieldPhoneState">${escapeHtml(firstStage.ownerPhoneState)}</span>
                </div>
              </div>
            </div>

            <div id="sitterPassBanner" class="mono" style="margin-top:12px;font-size:0.71rem;color:var(--olive);background:var(--alabaster);border:1px solid var(--border-light);border-radius:6px;padding:8px 10px;">
              Quiet Guardian Mode silences raw inbound alerts on the owner&rsquo;s handset while Trusted Buffers &amp; geo-sleuths verify sightings.
            </div>
          </article>

          <!-- HARBOR: Calm Ethical Storm Companion Preview -->
          <article class="harbor-card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                <div>
                  <div class="kicker" style="margin-bottom:4px;">HARBOR • CALM ETHICAL STORM COMPANION</div>
                  <h3 class="serif" style="margin:0;color:var(--indigo);font-size:1.35rem;">&ldquo;Both-And&rdquo; Steadiness &amp; 60s Paced Breathing</h3>
                </div>
                <span class="pill pill-live">NON-THERAPY PEER BRIDGE</span>
              </div>

              <!-- 60-Second Visual Paced-Breathing Ring -->
              <div class="harbor-ring-wrap">
                <svg class="harbor-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(20,33,61,0.12)" stroke-width="6" />
                  <circle
                    id="harborRingProgress"
                    class="harbor-ring-progress"
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#2E6F5E"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-dasharray="263.89"
                    stroke-dashoffset="263.89"
                    transform="rotate(-90 50 50)"
                  />
                  <text id="harborClockText" x="50" y="54" text-anchor="middle" fill="#14213D" font-family="JetBrains Mono" font-size="14" font-weight="700">60s</text>
                </svg>

                <div style="flex:1;min-width:170px;">
                  <div id="harborPhaseText" class="serif" style="font-size:1.05rem;font-weight:700;color:var(--indigo);">
                    Ready: 0.10 Hz Paced Breath (4s In / 6s Out)
                  </div>
                  <p style="font-size:0.78rem;color:var(--muted);margin:3px 0 10px;">
                    Six slow breaths per minute steadies heart-rate variability before you step outside or answer a sighting call.
                  </p>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" id="harborStartBtn" class="btn-primary" style="padding:6px 12px;font-size:0.74rem;">Start 60s Calm Breath</button>
                    <button type="button" id="harborResetBtn" class="btn-outline-dark" style="padding:6px 10px;font-size:0.74rem;">Reset</button>
                  </div>
                </div>
              </div>

              <!-- Both-And Reflection Switcher -->
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                ${REFLECTIONS.map(
                  (r, idx) => `
                    <button
                      type="button"
                      class="reel-tab harbor-ref-btn${idx === 0 ? ' active' : ''}"
                      data-ref-id="${escapeHtml(r.id)}"
                    >
                      ${escapeHtml(r.title)}
                    </button>
                  `,
                ).join('')}
              </div>
              <p id="harborReflectionBody" style="font-size:0.84rem;color:var(--slate);background:var(--paper);border:1px solid var(--border-light);border-radius:6px;padding:10px 12px;margin:0 0 12px;">
                ${escapeHtml(firstRef.body)}
              </p>
            </div>

            <div>
              <!-- Illinois WOPR Act (HB 1806) & CA AB 489 Legal Lock -->
              <div style="background:#FFF8EB;border:1px solid rgba(200,155,60,0.45);border-left:4px solid var(--gold);border-radius:6px;padding:10px 12px;font-size:0.76rem;color:var(--slate);">
                <strong>Illinois WOPR Act (HB 1806) &amp; California AB 489 Disclosure:</strong>
                Harbor is an AI peer storm navigator &amp; human-helpline bridge—<strong>NEVER therapy, licensed counseling, or clinical diagnosis.</strong> Real human support is one tap away:
              </div>

              <div class="helpline-grid">
                <a href="tel:988" class="helpline-link">
                  <strong class="mono" style="font-size:0.74rem;">988 Lifeline (24/7 Free)</strong>
                  <span style="font-size:0.72rem;color:var(--muted);">Call or text 988</span>
                </a>
                <a href="tel:+18773942273" class="helpline-link">
                  <strong class="mono" style="font-size:0.74rem;">Illinois C.A.R.E.</strong>
                  <span style="font-size:0.72rem;color:var(--muted);">(877) 394-2273 (Free)</span>
                </a>
                <a href="tel:+16072187457" class="helpline-link">
                  <strong class="mono" style="font-size:0.74rem;">Cornell Pet Loss</strong>
                  <span style="font-size:0.72rem;color:var(--muted);">607-218-7457</span>
                </a>
                <a href="tel:+15088397966" class="helpline-link">
                  <strong class="mono" style="font-size:0.74rem;">Tufts Pet Loss</strong>
                  <span style="font-size:0.72rem;color:var(--muted);">508-839-7966</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}

export function mountCopperShieldHarbor(): () => void {
  // --- Copper Shield Stage & Toggle State ---
  let quietGuardian = true;
  let vacationPass = false;

  const updateShieldToggles = () => {
    const qBtn = document.getElementById('quietGuardianToggle');
    const vBtn = document.getElementById('vacationPassToggle');
    const noteEl = document.getElementById('shieldModeNote');
    const bannerEl = document.getElementById('sitterPassBanner');

    if (qBtn) {
      qBtn.setAttribute('aria-pressed', String(quietGuardian));
      qBtn.innerHTML = `&#128737; Quiet Guardian: ${quietGuardian ? 'ON' : 'OFF'}`;
    }
    if (vBtn) {
      vBtn.setAttribute('aria-pressed', String(vacationPass));
      vBtn.innerHTML = `&#9992; Vacation Sitter Pass: ${vacationPass ? 'ACTIVE' : 'OFF'}`;
    }
    if (noteEl) {
      noteEl.textContent = `${quietGuardian ? 'Quiet Guardian Active' : 'Direct Alerts'} • ${vacationPass ? 'Sitter H3 Pass Scoped' : 'Trusted Buffer Live'}`;
    }
    if (bannerEl) {
      bannerEl.textContent = vacationPass
        ? 'Vacation Sitter Pass ACTIVE: Temporary coarse-H3 alert authority delegated to your pet sitter—zero master passport key exposure.'
        : quietGuardian
          ? 'Quiet Guardian Mode silences raw inbound alerts on the owner’s handset while Trusted Buffers & geo-sleuths verify sightings.'
          : 'Standard Alert Mode: Verified leads and direct buffer messages route normally with Scam Firewall active.';
    }
  };

  document.getElementById('quietGuardianToggle')?.addEventListener('click', () => {
    quietGuardian = !quietGuardian;
    updateShieldToggles();
    playAcoustic('tick');
  });

  document.getElementById('vacationPassToggle')?.addEventListener('click', () => {
    vacationPass = !vacationPass;
    updateShieldToggles();
    playAcoustic('tick');
  });

  const stageBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-shield-stage]'));
  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const stage = SHIELD_STAGES.find((s) => s.id === btn.dataset.shieldStage);
      if (!stage) return;
      stageBtns.forEach((b) => {
        const match = b === btn;
        b.classList.toggle('active', match);
        b.setAttribute('aria-selected', String(match));
      });
      const vBadge = document.getElementById('shieldVerdictBadge');
      const eTitle = document.getElementById('shieldEventTitle');
      const rInput = document.getElementById('shieldRawInput');
      const aTaken = document.getElementById('shieldActionTaken');
      const pState = document.getElementById('shieldPhoneState');

      if (vBadge) {
        vBadge.textContent = stage.verdictBadge;
        vBadge.style.color = stage.verdictColor;
      }
      if (eTitle) eTitle.textContent = stage.eventTitle;
      if (rInput) rInput.textContent = stage.rawInput;
      if (aTaken) aTaken.textContent = stage.actionTaken;
      if (pState) pState.textContent = stage.ownerPhoneState;
      playAcoustic(stage.id === 'scam' ? 'block' : 'tick');
    });
  });

  // --- Harbor 60s Breathing Ring & Reflection Switcher ---
  const CIRCUMFERENCE = 2 * Math.PI * 42; // 263.89
  let elapsedSec = 0;
  let running = false;
  let breathTimer: number | null = null;

  const startBtn = document.getElementById('harborStartBtn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('harborResetBtn') as HTMLButtonElement | null;
  const ring = document.getElementById('harborRingProgress');
  const clockEl = document.getElementById('harborClockText');
  const phaseEl = document.getElementById('harborPhaseText');

  const renderBreath = () => {
    const remaining = Math.max(0, 60 - elapsedSec);
    if (clockEl) clockEl.textContent = `${remaining}s`;
    if (ring) {
      const offset = CIRCUMFERENCE * (1 - elapsedSec / 60);
      ring.setAttribute('stroke-dashoffset', offset.toFixed(2));
    }
    if (phaseEl) {
      if (!running && elapsedSec === 0) {
        phaseEl.textContent = 'Ready: 0.10 Hz Paced Breath (4s In / 6s Out)';
      } else if (elapsedSec >= 60) {
        phaseEl.textContent = 'Complete — One steady breath at a time.';
      } else {
        const cycleSec = elapsedSec % 10;
        phaseEl.textContent =
          cycleSec < 4
            ? `Inhale slowly through nose... (${4 - cycleSec}s)`
            : `Exhale gently, drop shoulders... (${10 - cycleSec}s)`;
      }
    }
  };

  const stopBreath = () => {
    running = false;
    if (breathTimer !== null) {
      window.clearInterval(breathTimer);
      breathTimer = null;
    }
    if (startBtn) startBtn.textContent = elapsedSec > 0 && elapsedSec < 60 ? 'Resume 60s Breath' : 'Start 60s Calm Breath';
  };

  startBtn?.addEventListener('click', () => {
    playAcoustic('tick');
    if (running) {
      stopBreath();
      renderBreath();
      return;
    }
    if (elapsedSec >= 60) elapsedSec = 0;
    running = true;
    startBtn.textContent = 'Pause Breath';
    renderBreath();
    breathTimer = window.setInterval(() => {
      elapsedSec += 1;
      if (elapsedSec >= 60) {
        elapsedSec = 60;
        stopBreath();
        playAcoustic('chord');
      }
      renderBreath();
    }, 1000);
  });

  resetBtn?.addEventListener('click', () => {
    stopBreath();
    elapsedSec = 0;
    renderBreath();
    playAcoustic('tick');
  });

  document.querySelectorAll<HTMLButtonElement>('.harbor-ref-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ref = REFLECTIONS.find((r) => r.id === btn.dataset.refId);
      if (!ref) return;
      document.querySelectorAll<HTMLButtonElement>('.harbor-ref-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      const bodyEl = document.getElementById('harborReflectionBody');
      if (bodyEl) bodyEl.textContent = ref.body;
      playAcoustic('tick');
    });
  });

  return () => {
    stopBreath();
  };
}
