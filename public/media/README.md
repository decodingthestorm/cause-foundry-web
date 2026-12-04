# Media Drop-In Directory (`public/media/`)

Drop your finished audio, video, and PDF files into this folder, then open `src/config/mediaManifest.ts` and flip `ready: true` on the corresponding item (or add a `youtubeEmbedId`).

Expected filenames by default:
- `cause-foundry-overview.mp3` (or update `src` in `mediaManifest.ts` for `.m4a` / `.wav`)
- `vision-90s.mp4`
- `ninety-mile-bridge.mp4`
- `still-point-intro.mp4`
- `big-picture-brief.pdf`
- `shelter-director-1pager.pdf`
- `copper-shield-pet-parent-guide.pdf`

Until a file is marked `ready: true`, the Homepage Media Hub gracefully displays a working preview transcript, scene storyboard, or instant `.md` briefing preview/download with zero broken links.
