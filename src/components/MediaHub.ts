import {
  isValidYouTubeId,
  MEDIA_MANIFEST,
  type BriefingReportItem,
  type VideoExplainerItem,
} from '../config/mediaManifest';
import { playAcoustic } from '../utils/acoustics';
import { showToast } from '../utils/clipboard';
import { escapeHtml } from '../utils/escape';
import { renderEmailPair } from './CopyEmailButton';

const WAVE_HEIGHTS = [
  16, 26, 20, 34, 24, 38, 28, 18, 32, 40, 22, 30, 36, 26, 18, 35, 29, 21, 37, 25, 31, 19, 34, 24,
  28, 20, 26, 16,
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function downloadBriefMarkdown(report: BriefingReportItem): void {
  const md = [
    `# ${report.title}`,
    `Audience: ${report.audience} | Format: ${report.pages}`,
    '',
    report.summary,
    '',
    ...report.previewSections.flatMap((sec) => [`## ${sec.heading}`, sec.body, '']),
  ].join('\n');

  // Prefer a Blob URL; fall back to a data: URL where createObjectURL is unavailable.
  const canUseBlobUrl = typeof URL.createObjectURL === 'function' && typeof Blob !== 'undefined';
  const url = canUseBlobUrl
    ? URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }))
    : `data:text/markdown;charset=utf-8,${encodeURIComponent(md)}`;
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.id}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (canUseBlobUrl) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function renderMediaHub(): string {
  const { audioOverview, videoExplainers, briefingReports } = MEDIA_MANIFEST;
  const firstVideo = videoExplainers[0]!;

  return `
    <section id="media-hub" class="band-light" data-xray="SEC 1.1 • HOMEPAGE MEDIA & EXPLAINER HUB • src/config/mediaManifest.ts">
      <div class="wrap">
        <div class="kicker">Absorb the Vision in 3 Minutes • Listen, Watch, or Skim</div>
        <h2 class="sec-title">Start Here: Audio Overview, Video Explainers &amp; Executive Briefs</h2>
        <div class="gold-rule"></div>
        <p class="sec-sub">
          Whether you are driving to a shelter shift, reviewing a municipal grant, or evaluating our code architecture, choose the format that fits your hands.
        </p>

        <div class="media-hub-grid">
          <!-- A. Audio Overview Player ("Listen While You Drive") -->
          <article class="audio-card" data-xray="MEDIA-01 • AUDIO OVERVIEW PLAYER">
            <div>
              <div class="audio-head">
                <div>
                  <div class="kicker" style="margin-bottom:4px;">AUDIO OVERVIEW • LISTEN WHILE YOU DRIVE</div>
                  <h3 class="serif" style="margin:0;color:var(--indigo);font-size:1.35rem;">
                    ${escapeHtml(audioOverview.title)}
                  </h3>
                </div>
                <span class="status-chip ${audioOverview.ready ? 'status-chip--olive' : 'status-chip--gold'}">
                  ${audioOverview.ready ? 'AUDIO READY' : 'PREVIEW TRANSCRIPT MODE'}
                </span>
              </div>
              <p style="font-size:0.86rem;color:var(--muted);margin:8px 0 0;">
                ${escapeHtml(audioOverview.subtitle)}
              </p>

              <div id="waveformBars" class="waveform-bars" aria-hidden="true">
                ${WAVE_HEIGHTS.map(
                  (h, i) => `<span class="wave-bar" data-widx="${i}" style="height:${h}px;"></span>`,
                ).join('')}
              </div>

              <div class="audio-controls-row">
                <button type="button" id="audioPlayBtn" class="play-circle-btn" aria-label="Play or pause audio overview">
                  &#9654;
                </button>
                <input
                  type="range"
                  id="audioScrubber"
                  class="audio-scrubber"
                  min="0"
                  max="${audioOverview.durationSeconds}"
                  value="0"
                  aria-label="Audio playback position"
                />
                <span id="audioTimeDisplay" class="mono" style="font-size:0.74rem;color:var(--indigo);font-weight:600;">
                  0:00 / ${formatClock(audioOverview.durationSeconds)}
                </span>
                <div class="speed-group" role="group" aria-label="Playback speed">
                  <button type="button" class="speed-btn active" data-speed="1">1x</button>
                  <button type="button" class="speed-btn" data-speed="1.25">1.25x</button>
                  <button type="button" class="speed-btn" data-speed="1.5">1.5x</button>
                </div>
              </div>

              <div class="chapter-grid" role="group" aria-label="Audio chapter markers">
                ${audioOverview.chapters
                  .map(
                    (ch, idx) => `
                      <button
                        type="button"
                        class="chapter-btn${idx === 0 ? ' active' : ''}"
                        data-chapter-time="${ch.timeSec}"
                        data-chapter-idx="${idx}"
                      >
                        <span class="chapter-time">${escapeHtml(ch.label)}</span>
                        <span class="chapter-title">${escapeHtml(ch.title)}</span>
                      </button>
                    `,
                  )
                  .join('')}
              </div>
            </div>

            <div class="transcript-drawer">
              <button
                type="button"
                id="transcriptToggleBtn"
                class="transcript-toggle"
                aria-expanded="false"
                aria-controls="transcriptBody"
              >
                <span>&#9662; Expand Chapter Transcript</span>
                <span class="mono" style="font-size:0.68rem;color:var(--muted);">
                  (${audioOverview.ready ? 'Synced to MP3' : 'Drop MP3 at public/media/'})
                </span>
              </button>
              <div id="transcriptBody" class="transcript-body hidden">
                ${audioOverview.chapters
                  .map(
                    (ch, idx) => `
                      <div class="transcript-ch" data-tch="${idx}" style="margin-bottom:10px;padding:6px 8px;border-radius:6px;">
                        <strong class="mono" style="font-size:0.72rem;color:var(--olive);">[${escapeHtml(ch.label)}] ${escapeHtml(ch.title)}</strong>
                        <p style="margin:4px 0 0;font-size:0.83rem;">${escapeHtml(ch.transcript)}</p>
                      </div>
                    `,
                  )
                  .join('')}
              </div>
            </div>
          </article>

          <!-- B. Flagship Video Explainer Cinema Card ("Watch the 90-Second Vision") -->
          <article class="cinema-card" data-xray="MEDIA-02 • VIDEO EXPLAINER CINEMA">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <span class="kicker" style="margin:0;">VIDEO EXPLAINERS • ZERO AUTOPLAY NOISE</span>
                <span id="videoStatusChip" class="status-chip ${firstVideo.ready || firstVideo.youtubeEmbedId ? 'status-chip--olive' : 'status-chip--gold'}">
                  ${firstVideo.ready || firstVideo.youtubeEmbedId ? 'VIDEO READY' : 'STORYBOARD PREVIEW'}
                </span>
              </div>

              <div class="reel-tabs" role="tablist" aria-label="Select video explainer">
                ${videoExplainers
                  .map(
                    (v, idx) => `
                      <button
                        type="button"
                        role="tab"
                        aria-selected="${idx === 0}"
                        class="reel-tab${idx === 0 ? ' active' : ''}"
                        data-video-id="${escapeHtml(v.id)}"
                      >
                        ${escapeHtml(v.tabLabel)} (${escapeHtml(v.duration)})
                      </button>
                    `,
                  )
                  .join('')}
              </div>

              <div class="video-poster">
                <span id="posterTag" class="mono" style="font-size:0.68rem;letter-spacing:0.12em;color:var(--gold-light);margin-bottom:10px;">
                  ${escapeHtml(firstVideo.tag)} • ${escapeHtml(firstVideo.duration)}
                </span>
                <button type="button" id="openVideoModalBtn" class="video-play-btn" aria-label="Open video explainer player">
                  &#9654;
                </button>
                <h3 id="posterTitle" class="serif" style="margin:0 0 6px;color:var(--alabaster);font-size:1.35rem;">
                  ${escapeHtml(firstVideo.title)}
                </h3>
                <p id="posterSummary" style="margin:0;font-size:0.82rem;color:rgba(248,245,238,0.82);max-width:420px;">
                  ${escapeHtml(firstVideo.summary)}
                </p>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border-light);">
              <span class="mono" style="font-size:0.71rem;color:var(--muted);">
                NotebookLM Video Explainers • 90-Mile Bridge • Still Point Commons
              </span>
              <button type="button" id="openVideoModalSecondaryBtn" class="btn-outline-dark">
                Open Cinema Player &rarr;
              </button>
            </div>
          </article>
        </div>

        <!-- C. Executive Briefing Reports Shelf ("Skim or Share") -->
        <div style="margin-bottom:14px;display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <h3 class="serif" style="margin:0;color:var(--indigo);font-size:1.38rem;">
            Executive Briefing Reports Shelf (&ldquo;Skim or Share&rdquo;)
          </h3>
          <span class="mono" style="font-size:0.72rem;color:var(--olive);">
            INLINE PREVIEW + DIRECT DOWNLOAD
          </span>
        </div>

        <div class="grid-3">
          ${briefingReports
            .map(
              (r) => `
                <article class="brief-card" data-xray="BRIEF • ${escapeHtml(r.id)}">
                  <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                      <span class="mono" style="font-size:0.68rem;font-weight:700;color:var(--olive);">${escapeHtml(r.pages)}</span>
                      <span class="status-chip ${r.ready ? 'status-chip--olive' : 'status-chip--gold'}">
                        ${r.ready ? 'PDF READY' : 'PREVIEW + MD'}
                      </span>
                    </div>
                    <h4 class="serif" style="margin:0 0 6px;font-size:1.22rem;color:var(--indigo);">${escapeHtml(r.title)}</h4>
                    <div class="mono" style="font-size:0.70rem;color:var(--muted);margin-bottom:8px;">For: ${escapeHtml(r.audience)}</div>
                    <p style="font-size:0.86rem;color:var(--slate);margin:0;">${escapeHtml(r.summary)}</p>
                  </div>
                  <div class="brief-actions">
                    <button type="button" class="btn-outline-dark" data-preview-brief="${escapeHtml(r.id)}">
                      Preview Brief
                    </button>
                    ${
                      r.ready
                        ? `<a href="${escapeHtml(r.pdfSrc)}" download class="btn-primary" style="padding:7px 12px;font-size:0.78rem;">Download PDF &darr;</a>`
                        : `<button type="button" class="btn-primary" data-download-brief="${escapeHtml(r.id)}" style="padding:7px 12px;font-size:0.78rem;">Download Brief (.md)</button>`
                    }
                  </div>
                </article>
              `,
            )
            .join('')}
        </div>
      </div>

      <!-- Inline Media / Brief Preview Modal -->
      <div id="mediaModalBackdrop" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mediaModalTitle">
        <div class="modal-card">
          <button type="button" id="mediaModalCloseBtn" class="modal-close-btn" aria-label="Close media preview">&times;</button>
          <div id="mediaModalKicker" class="kicker"></div>
          <h3 id="mediaModalTitle" class="serif" style="margin:0 0 12px;color:var(--indigo);font-size:1.65rem;"></h3>
          <div class="gold-rule" style="margin-bottom:18px;"></div>
          <div id="mediaModalBody"></div>
        </div>
      </div>
    </section>
  `;
}

export function mountMediaHub(): () => void {
  const { audioOverview, videoExplainers, briefingReports } = MEDIA_MANIFEST;

  // --- Audio Overview Controller ---
  const playBtn = document.getElementById('audioPlayBtn') as HTMLButtonElement | null;
  const scrubber = document.getElementById('audioScrubber') as HTMLInputElement | null;
  const timeDisplay = document.getElementById('audioTimeDisplay');
  const waveform = document.getElementById('waveformBars');
  const transcriptToggle = document.getElementById('transcriptToggleBtn');
  const transcriptBody = document.getElementById('transcriptBody');
  const chapterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.chapter-btn'));
  const speedBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.speed-btn'));

  let currentTime = 0;
  let playbackRate = 1;
  let isPlaying = false;
  let simInterval: number | null = null;
  let audioEl: HTMLAudioElement | null = null;

  if (audioOverview.ready) {
    audioEl = new Audio(audioOverview.src);
    audioEl.preload = 'metadata';
  }

  function updateAudioUi(sec: number): void {
    const duration = audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : audioOverview.durationSeconds;

    currentTime = Math.min(duration, Math.max(0, sec));
    if (scrubber) {
      scrubber.max = String(Math.round(duration));
      scrubber.value = String(Math.round(currentTime));
    }
    if (timeDisplay) {
      timeDisplay.textContent = `${formatClock(currentTime)} / ${formatClock(duration)}`;
    }

    const ratio = duration > 0 ? currentTime / duration : 0;
    const bars = Array.from(document.querySelectorAll<HTMLElement>('.wave-bar'));
    bars.forEach((bar, idx) => {
      const barRatio = (idx + 1) / bars.length;
      bar.classList.toggle('played', barRatio <= ratio);
      bar.classList.toggle(
        'active',
        isPlaying && Math.abs(barRatio - ratio) < 0.08,
      );
    });

    let activeChapterIdx = 0;
    audioOverview.chapters.forEach((ch, idx) => {
      if (currentTime >= ch.timeSec) activeChapterIdx = idx;
    });
    chapterBtns.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === activeChapterIdx);
    });
    document.querySelectorAll<HTMLElement>('.transcript-ch').forEach((el, idx) => {
      el.style.background = idx === activeChapterIdx ? 'var(--gold-tint)' : 'transparent';
    });
  }

  function stopPlayback(): void {
    isPlaying = false;
    if (simInterval !== null) {
      window.clearInterval(simInterval);
      simInterval = null;
    }
    audioEl?.pause();
    if (playBtn) playBtn.innerHTML = '&#9654;';
    waveform?.classList.remove('playing');
    updateAudioUi(currentTime);
  }

  function startPlayback(): void {
    isPlaying = true;
    if (playBtn) playBtn.innerHTML = '&#10074;&#10074;';
    waveform?.classList.add('playing');

    if (audioEl) {
      audioEl.playbackRate = playbackRate;
      audioEl.currentTime = currentTime;
      // play() may throw synchronously or return undefined in older engines; normalise to a Promise.
      const el = audioEl;
      Promise.resolve()
        .then(() => el.play())
        .catch(() => {
          // Fallback smoothly to simulated transcript timer if file missing
          audioEl = null;
          startSimulatedTimer();
        });
    } else {
      startSimulatedTimer();
    }
  }

  function startSimulatedTimer(): void {
    if (simInterval !== null) window.clearInterval(simInterval);
    simInterval = window.setInterval(() => {
      const next = currentTime + 0.5 * playbackRate;
      if (next >= audioOverview.durationSeconds) {
        updateAudioUi(0);
        stopPlayback();
        return;
      }
      updateAudioUi(next);
    }, 500);
  }

  audioEl?.addEventListener('timeupdate', () => {
    if (audioEl) updateAudioUi(audioEl.currentTime);
  });
  audioEl?.addEventListener('ended', () => {
    updateAudioUi(0);
    stopPlayback();
  });

  playBtn?.addEventListener('click', () => {
    playAcoustic('tick');
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  });

  scrubber?.addEventListener('input', () => {
    const val = Number(scrubber.value);
    if (audioEl) audioEl.currentTime = val;
    updateAudioUi(val);
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playbackRate = Number(btn.dataset.speed ?? '1');
      if (audioEl) audioEl.playbackRate = playbackRate;
      speedBtns.forEach((b) => b.classList.toggle('active', b === btn));
      playAcoustic('tick');
    });
  });

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = Number(btn.dataset.chapterTime ?? '0');
      if (audioEl) audioEl.currentTime = t;
      updateAudioUi(t);
      playAcoustic('tick');
      if (!isPlaying) startPlayback();
    });
  });

  transcriptToggle?.addEventListener('click', () => {
    if (!transcriptBody) return;
    const hidden = transcriptBody.classList.toggle('hidden');
    transcriptToggle.setAttribute('aria-expanded', String(!hidden));
    playAcoustic('tick');
  });

  updateAudioUi(0);

  // --- Video Explainer & Briefing Modal Controller ---
  let activeVideo: VideoExplainerItem = videoExplainers[0]!;
  const modalBackdrop = document.getElementById('mediaModalBackdrop');
  const modalKicker = document.getElementById('mediaModalKicker');
  const modalTitle = document.getElementById('mediaModalTitle');
  const modalBody = document.getElementById('mediaModalBody');

  function closeMediaModal(): void {
    if (!modalBackdrop || !modalBody) return;
    modalBackdrop.classList.remove('open');
    modalBody.innerHTML = '';
  }

  function openVideoModal(video: VideoExplainerItem): void {
    if (!modalBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    modalKicker.textContent = `${video.tag} • ${video.duration}`;
    modalTitle.textContent = video.title;

    let playerHtml = '';
    if (isValidYouTubeId(video.youtubeEmbedId)) {
      playerHtml = `
        <div style="aspect-ratio:16/9;width:100%;border-radius:var(--radius);overflow:hidden;border:1px solid var(--gold-dim);background:#000;">
          <iframe
            width="100%"
            height="100%"
            src="https://www.youtube-nocookie.com/embed/${escapeHtml(video.youtubeEmbedId)}?rel=0"
            title="${escapeHtml(video.title)}"
            style="border:0;"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
      `;
    } else if (video.ready) {
      playerHtml = `
        <video controls playsinline preload="metadata" aria-label="${escapeHtml(video.title)}" style="width:100%;aspect-ratio:16/9;border-radius:var(--radius);background:#000;border:1px solid var(--gold-dim);">
          <source src="${escapeHtml(video.src)}" type="video/mp4" />
        </video>
      `;
    } else {
      playerHtml = `
        <div style="background:var(--indigo-deep);color:var(--alabaster);border-radius:var(--radius);padding:18px;border:1px solid var(--gold-dim);margin-bottom:14px;">
          <div class="mono" style="font-size:0.70rem;color:var(--gold-light);margin-bottom:8px;">
            SCENE-BY-SCENE PREVIEW • DROP MP4 AT public${escapeHtml(video.src)}
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${video.scenes
              .map(
                (sc) => `
                  <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(200,155,60,0.22);border-radius:8px;padding:10px 12px;">
                    <div class="mono" style="font-size:0.70rem;color:var(--obs-emerald);font-weight:700;">${escapeHtml(sc.time)} — ${escapeHtml(sc.visual)}</div>
                    <p style="margin:4px 0 0;font-size:0.86rem;color:rgba(248,245,238,0.88);">${escapeHtml(sc.narration)}</p>
                  </div>
                `,
              )
              .join('')}
          </div>
        </div>
      `;
    }

    modalBody.innerHTML = `
      ${playerHtml}
      <p style="font-size:0.90rem;color:var(--slate);margin:12px 0 14px;">${escapeHtml(video.summary)}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid var(--border-light);padding-top:12px;">
        <span class="mono" style="font-size:0.72rem;color:var(--olive);">Questions or pilot partnership?</span>
        ${renderEmailPair({ variant: 'light', subject: `Video Question: ${video.title}`, compact: true })}
      </div>
    `;
    modalBackdrop.classList.add('open');
    playAcoustic('tick');
  }

  function openBriefModal(report: BriefingReportItem): void {
    if (!modalBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    modalKicker.textContent = `EXECUTIVE BRIEF • ${report.pages} • FOR ${report.audience.toUpperCase()}`;
    modalTitle.textContent = report.title;
    modalBody.innerHTML = `
      <p style="font-size:0.94rem;color:var(--muted);margin:0 0 14px;">${escapeHtml(report.summary)}</p>
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px;">
        ${report.previewSections
          .map(
            (sec) => `
              <div style="background:var(--bg-elevated);border:1px solid var(--border-light);border-left:3px solid var(--gold);border-radius:var(--radius-sm);padding:12px 14px;">
                <h4 class="serif" style="margin:0 0 6px;color:var(--indigo);font-size:1.05rem;">${escapeHtml(sec.heading)}</h4>
                <p style="margin:0;font-size:0.88rem;color:var(--slate);">${escapeHtml(sec.body)}</p>
              </div>
            `,
          )
          .join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid var(--border-light);padding-top:12px;">
        ${
          report.ready
            ? `<a href="${escapeHtml(report.pdfSrc)}" download class="btn-primary">Download Full PDF &darr;</a>`
            : `<button type="button" id="modalDownloadMdBtn" class="btn-primary">Download Preview Brief (.md) &darr;</button>`
        }
        ${renderEmailPair({ variant: 'light', subject: `Briefing Request: ${report.title}`, compact: true })}
      </div>
    `;
    document.getElementById('modalDownloadMdBtn')?.addEventListener('click', () => {
      downloadBriefMarkdown(report);
      showToast(`Downloaded ${report.id}.md`);
    });
    modalBackdrop.classList.add('open');
    playAcoustic('tick');
  }

  document.querySelectorAll<HTMLButtonElement>('.reel-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const vid = videoExplainers.find((v) => v.id === tab.dataset.videoId);
      if (!vid) return;
      activeVideo = vid;
      document.querySelectorAll<HTMLButtonElement>('.reel-tab').forEach((t) => {
        const match = t === tab;
        t.classList.toggle('active', match);
        t.setAttribute('aria-selected', String(match));
      });
      const tagEl = document.getElementById('posterTag');
      const titleEl = document.getElementById('posterTitle');
      const summaryEl = document.getElementById('posterSummary');
      const statusEl = document.getElementById('videoStatusChip');
      if (tagEl) tagEl.textContent = `${vid.tag} • ${vid.duration}`;
      if (titleEl) titleEl.textContent = vid.title;
      if (summaryEl) summaryEl.textContent = vid.summary;
      if (statusEl) {
        const isReady = vid.ready || Boolean(vid.youtubeEmbedId);
        statusEl.textContent = isReady ? 'VIDEO READY' : 'STORYBOARD PREVIEW';
        statusEl.className = `status-chip ${isReady ? 'status-chip--olive' : 'status-chip--gold'}`;
      }
      playAcoustic('tick');
    });
  });

  document.getElementById('openVideoModalBtn')?.addEventListener('click', () => openVideoModal(activeVideo));
  document.getElementById('openVideoModalSecondaryBtn')?.addEventListener('click', () => openVideoModal(activeVideo));

  document.querySelectorAll<HTMLButtonElement>('[data-preview-brief]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const report = briefingReports.find((r) => r.id === btn.dataset.previewBrief);
      if (report) openBriefModal(report);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-download-brief]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const report = briefingReports.find((r) => r.id === btn.dataset.downloadBrief);
      if (report) {
        downloadBriefMarkdown(report);
        showToast(`Downloaded ${report.id}.md`);
      }
    });
  });

  document.getElementById('mediaModalCloseBtn')?.addEventListener('click', closeMediaModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeMediaModal();
  });

  return () => {
    stopPlayback();
    closeMediaModal();
  };
}
