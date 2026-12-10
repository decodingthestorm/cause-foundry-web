import { SITE_CONFIG } from '../config/siteConfig';
import { navigateTo } from '../router';
import { escapeHtml } from '../utils/escape';

interface AstrolabeNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: 'gold' | 'emerald' | 'violet';
}

export function renderHeroAstrolabe(): string {
  return `
    <section class="hero" data-xray="SEC 1.0 • HERO ASTROLABE CANVAS • RESIZEOBSERVER + PARALLAX">
      <canvas id="heroAstrolabeCanvas" class="hero-canvas" aria-hidden="true"></canvas>
      <div class="wrap hero-inner">
        <div class="hero-grid">
          <div>
            <div class="eyebrow">
              <span class="pulse-dot" aria-hidden="true"></span>
              <span>${escapeHtml(SITE_CONFIG.orgName)} • ${escapeHtml(SITE_CONFIG.legalStatus)}</span>
            </div>

            <h1>
              America doesn&rsquo;t have a shortage of love or talent&mdash;we have <em>broken bridges.</em>
            </h1>

            <p class="hero-lead">
              AI made writing code 10&times; faster, yet life-saving public tools still die in disconnected software silos, predatory paywalls, and closed patent vaults. We unite AI builders, hardware makers, and frontline workers to ship benchmark-verified public goods that stay free forever.
            </p>

            <div class="hero-actions">
              <a href="#media-hub" id="heroAbsorbBtn" class="btn-primary">
                Absorb in 3 Minutes &darr;
              </a>
              <button type="button" id="heroMissionsBtn" class="btn-ghost">
                Explore Live Missions &rarr;
              </button>
            </div>

            <div class="hero-motto-bar">
              <span style="color:var(--gold);font-weight:700;">CONSTITUTIONAL MOTTO:</span>
              <span>&ldquo;${escapeHtml(SITE_CONFIG.motto)}&rdquo;</span>
            </div>
          </div>

          <div class="telemetry-card" data-xray="AST-01 • LIVING BRASS TELEMETRY">
            <svg width="100%" height="232" viewBox="0 0 320 320" fill="none" aria-label="Cause Foundry Brass Drafting Compass Emblem">
              <g class="spin-cw">
                <circle cx="160" cy="160" r="142" stroke="#C89B3C" stroke-width="1" stroke-dasharray="4 6" />
                <circle cx="160" cy="18" r="4.5" fill="#C89B3C" />
                <circle cx="160" cy="302" r="4.5" fill="#10B981" />
                <circle cx="18" cy="160" r="4.5" fill="#C89B3C" />
                <circle cx="302" cy="160" r="4.5" fill="#A78BFA" />
              </g>
              <g class="spin-ccw">
                <circle cx="160" cy="160" r="106" stroke="#C89B3C" stroke-width="1.2" />
                <line x1="160" y1="40" x2="160" y2="280" stroke="rgba(200,155,60,0.34)" stroke-width="0.9" />
                <line x1="40" y1="160" x2="280" y2="160" stroke="rgba(200,155,60,0.34)" stroke-width="0.9" />
                <polygon points="160,54 166,70 154,70" fill="#C89B3C" />
              </g>
              <circle cx="160" cy="160" r="68" fill="#14213D" stroke="#C89B3C" stroke-width="1.7" />
              <path d="M160 112L129 202M160 112L191 202M136 172H184" stroke="#F8F5EE" stroke-width="3.2" stroke-linecap="round" />
              <circle cx="160" cy="150" r="8.5" fill="#2E6F5E" stroke="#C89B3C" stroke-width="2" />
            </svg>

            <div class="tele-grid">
              <div class="tele-pill">
                <strong>80 / 15 / 5</strong>
                <span>Charter Treasury Split</span>
              </div>
              <div class="tele-pill">
                <strong>&le; 4.0&times; CAP</strong>
                <span>Verified Cost-Plus Ceiling</span>
              </div>
              <div class="tele-pill">
                <strong>2/3 SUPERMAJORITY</strong>
                <span>805 ILCS 40 Mission Guardrails</span>
              </div>
              <div class="tele-pill">
                <strong>ZERO TOKENS</strong>
                <span>AGPL-3.0-Only Commons</span>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-metrics">
          <div>
            <div class="metric-val">597,000</div>
            <div class="metric-lbl">U.S. SHELTER LIVES LOST (2025)</div>
          </div>
          <div>
            <div class="metric-val">17 to 1</div>
            <div class="metric-lbl">WAITING HOMES PER LIFE LOST</div>
          </div>
          <div>
            <div class="metric-val">9 Causes</div>
            <div class="metric-lbl">SELF-SUSTAINING COMMONS PORTFOLIO</div>
          </div>
          <div>
            <div class="metric-val">$0 Forever</div>
            <div class="metric-lbl">SHELTERS, SCHOOLS &amp; CITIZENS</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function mountHeroAstrolabe(): () => void {
  const canvas = document.getElementById('heroAstrolabeCanvas') as HTMLCanvasElement | null;
  const heroSection = canvas?.closest<HTMLElement>('.hero') ?? null;

  document.getElementById('heroAbsorbBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('media-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('heroMissionsBtn')?.addEventListener('click', () => {
    navigateTo('/missions');
  });

  if (!canvas || !heroSection) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMotionQuery.matches;
  let width = 0;
  let height = 0;
  let lastValidW = 0;
  let lastValidH = 0;
  let rafId: number | null = null;
  let nodes: AstrolabeNode[] = [];

  const targetPointer = { x: 0.5, y: 0.5 };
  const smoothPointer = { x: 0.5, y: 0.5 };

  function seedNodes(w: number, h: number): void {
    const tones: AstrolabeNode['tone'][] = ['gold', 'gold', 'emerald', 'violet'];
    nodes = Array.from({ length: 36 }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34,
      r: Math.random() * 1.9 + 1.2,
      tone: tones[idx % tones.length] ?? 'gold',
    }));
  }

  function resize(): void {
    if (!canvas || !heroSection || !ctx) return;
    const rect = heroSection.getBoundingClientRect();
    const measuredW = Math.floor(rect.width || canvas.offsetWidth || 0);
    const measuredH = Math.floor(rect.height || canvas.offsetHeight || 0);
    if (measuredW <= 0 || measuredH <= 0) {
      if (lastValidW > 0 && lastValidH > 0) {
        width = lastValidW;
        height = lastValidH;
      }
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lastValidW = measuredW;
    lastValidH = measuredH;
    width = measuredW;
    height = measuredH;
    canvas.width = Math.floor(measuredW * dpr);
    canvas.height = Math.floor(measuredH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (nodes.length === 0) {
      seedNodes(width, height);
    } else {
      nodes.forEach((n) => {
        n.x = Math.min(width, Math.max(0, n.x));
        n.y = Math.min(height, Math.max(0, n.y));
      });
    }
    drawFrame(false);
  }

  function drawFrame(advance: boolean): void {
    if (!ctx || width <= 0 || height <= 0) return;
    ctx.clearRect(0, 0, width, height);

    if (prefersReduced) {
      smoothPointer.x = 0.5;
      smoothPointer.y = 0.5;
    } else {
      smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.08;
      smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.08;
    }

    const parallaxX = prefersReduced ? 0 : (smoothPointer.x - 0.5) * 28;
    const parallaxY = prefersReduced ? 0 : (smoothPointer.y - 0.5) * 20;
    const cx = width * 0.76 + parallaxX;
    const cy = height * 0.46 + parallaxY;
    const maxRadius = Math.min(width, 520) * 0.56;

    // Concentric astrolabe drafting rings & degree meridian ticks
    [1, 0.72, 0.46].forEach((scale, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius * scale, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 1 ? 'rgba(200, 155, 60, 0.14)' : 'rgba(200, 155, 60, 0.08)';
      ctx.lineWidth = idx === 1 ? 1.2 : 1;
      ctx.stroke();
    });

    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const inner = maxRadius * (deg % 45 === 0 ? 0.92 : 0.96);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * maxRadius, cy + Math.sin(rad) * maxRadius);
      ctx.strokeStyle = 'rgba(226, 190, 110, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const pointerPxX = smoothPointer.x * width;
    const pointerPxY = smoothPointer.y * height;
    const nodeParallaxX = parallaxX * 0.35;
    const nodeParallaxY = parallaxY * 0.35;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]!;
      if (advance && !prefersReduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      const drawX = n.x + nodeParallaxX;
      const drawY = n.y + nodeParallaxY;
      const md = Math.hypot(drawX - pointerPxX, drawY - pointerPxY);
      const nearCursor = !prefersReduced && md < 145;

      ctx.beginPath();
      ctx.arc(drawX, drawY, nearCursor ? n.r + 1.1 : n.r, 0, Math.PI * 2);
      ctx.fillStyle =
        n.tone === 'emerald'
          ? 'rgba(16, 185, 129, 0.72)'
          : n.tone === 'violet'
            ? 'rgba(167, 139, 250, 0.68)'
            : 'rgba(200, 155, 60, 0.62)';
      ctx.fill();

      if (nearCursor) {
        ctx.beginPath();
        ctx.moveTo(drawX, drawY);
        ctx.lineTo(pointerPxX, pointerPxY);
        ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - md / 145) * 0.28})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j]!;
        const mx = m.x + nodeParallaxX;
        const my = m.y + nodeParallaxY;
        const d = Math.hypot(drawX - mx, drawY - my);
        if (d < 145) {
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(mx, my);
          ctx.strokeStyle = `rgba(200, 155, 60, ${(1 - d / 145) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function loop(): void {
    drawFrame(true);
    if (!prefersReduced && !document.hidden) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  const onPointerMove = (event: { clientX: number; clientY: number }): void => {
    const rect = heroSection.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    targetPointer.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    targetPointer.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
  };

  const onVisibilityChange = (): void => {
    if (!document.hidden) {
      resize();
      if (!prefersReduced && rafId === null) {
        rafId = window.requestAnimationFrame(loop);
      }
    }
  };

  const onMotionPrefChange = (e: MediaQueryListEvent): void => {
    prefersReduced = e.matches;
    if (prefersReduced && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      drawFrame(false);
    } else if (!prefersReduced && rafId === null && !document.hidden) {
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(heroSection);
  heroSection.addEventListener('pointermove', onPointerMove);
  heroSection.addEventListener('mousemove', onPointerMove);
  document.addEventListener('visibilitychange', onVisibilityChange);
  reducedMotionQuery.addEventListener('change', onMotionPrefChange);

  resize();
  if (!prefersReduced && !document.hidden) {
    rafId = window.requestAnimationFrame(loop);
  }

  return () => {
    resizeObserver.disconnect();
    heroSection.removeEventListener('pointermove', onPointerMove);
    heroSection.removeEventListener('mousemove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    reducedMotionQuery.removeEventListener('change', onMotionPrefChange);
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}
