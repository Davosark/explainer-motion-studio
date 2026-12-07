# Episode Directory Structure

Setiap video baru dibuat di dalam `episodes/<episode_id>/` menggunakan:

```powershell
node .agents/skills/render-3d-explainer/scripts/new_episode.mjs --account <account_id> --idea "<Ide>"
```

Isi folder per episode:
- `brief.json` — Catatan ide awal & status 4 checkpoint
- `storyboard.json` — Naskah & konfigurasi scene 3D
- `voice/vo.mp3` — Audio Voice Over (AI TTS atau hasil normalisasi manual)
- `voice/captions.json` — Timestamp kata-per-kata untuk subtitle dinamis
- `voice/voice_meta.json` — Metadata durasi & metode suara
- `output/<episode_id>.mp4` — Video 3D MP4 final 1080x1920
