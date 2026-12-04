import { observeApertures } from '../components/ApertureDivider';
import {
  mountBigPictureConstellation,
  renderBigPictureConstellation,
} from '../components/BigPictureConstellation';
import { renderEmailPair } from '../components/CopyEmailButton';
import { mountHeroAstrolabe, renderHeroAstrolabe } from '../components/HeroAstrolabe';
import { mountMediaHub, renderMediaHub } from '../components/MediaHub';
import { SITE_CONFIG } from '../config/siteConfig';
import { escapeHtml } from '../utils/escape';

export function renderHomeView(container: HTMLElement): () => void {
  container.innerHTML = `
    ${renderHeroAstrolabe()}
    ${renderMediaHub()}
    ${renderBigPictureConstellation()}

    <section class="band-indigo" data-xray="SEC 1.5 • STAND ON THE BRIDGE CALLOUT">
      <div class="wrap">
        <div class="split-2" style="align-items:center;">
          <div>
            <div class="kicker">Open Invitation • Shelters, Builders, Anchors &amp; Underwriters</div>
            <h2 class="sec-title">Stand in the Piece of the Bridge That Fits Your Hands</h2>
            <div class="gold-rule"></div>
            <p style="margin:0 0 18px;color:rgba(248,245,238,0.86);font-size:0.98rem;">
              Every shelter adapter, off-grid LoRa node, and local AI vault starts with a real frontline bottleneck—and stays free forever under AGPL-3.0-only.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="/join" data-route="/join" class="btn-primary">Mint Boarding Pass &amp; Join &rarr;</a>
              <a href="/shelter" data-route="/shelter" class="btn-ghost">Read Zero-Kill Essay</a>
              <a href="/observatory" data-route="/observatory" class="btn-ghost">Launch Observatory</a>
            </div>
          </div>

          <div class="card-obs" style="border-color:var(--gold-dim);">
            <div class="mono" style="font-size:0.72rem;color:var(--gold-light);margin-bottom:8px;">
              DIRECT HUMAN INBOX &amp; COMMUNITY CHANNELS
            </div>
            <p style="margin:0 0 12px;font-size:0.86rem;color:var(--obs-muted);">
              No gatekeeper contact forms or dead mailto links. Copy our canonical address in one click or explore our constitutional charter.
            </p>
            <div style="margin-bottom:14px;">
              ${renderEmailPair({ variant: 'dark', subject: 'Cause Foundry, PBC — Stand on the Bridge' })}
            </div>
            <div class="mono" style="font-size:0.74rem;color:var(--obs-emerald);">
              ${escapeHtml(SITE_CONFIG.telegramHubs.broadcast.name)} &bull; ${escapeHtml(SITE_CONFIG.telegramHubs.broadcast.status)}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const cleanHero = mountHeroAstrolabe();
  const cleanMedia = mountMediaHub();
  const cleanConst = mountBigPictureConstellation();
  const cleanApertures = observeApertures(container);

  return () => {
    cleanHero();
    cleanMedia();
    cleanConst();
    cleanApertures();
  };
}
