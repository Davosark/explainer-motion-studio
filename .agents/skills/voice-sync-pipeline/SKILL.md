---
name: voice-sync-pipeline
description: >-
  Pipeline Voice Over dan sinkronisasi subtitle kata-per-kata (captions.json) untuk
  Check-Up 3. Mendukung AI TTS gratis (Edge TTS dengan suara Indonesia natural),
  API TTS opsional (MiniMax, Cartesia, ElevenLabs, OpenAI), serta pemrosesan audio
  rekaman manual user dengan auto-normalisasi dan auto-sync durasi scene.
---

# Voice Over & Auto-Sync Pipeline

Skill ini menangani **Check-Up 3** setelah user menyetujui Naskah & Storyboard.

## Opsi A: AI Voice Over Gratis (Edge TTS — Default)
Menghasilkan suara per scene, menyatukan dengan jeda natural, menormalisasi loudness
(`-16 LUFS`), menghasilkan `voice/captions.json` kata-per-kata dari `WordBoundary`,
dan otomatis memperbarui `startSec`/`endSec` di `storyboard.json`.

```powershell
python .agents/skills/voice-sync-pipeline/scripts/tts_edge.py --episode episodes/<episode_id>
```

Suara Indonesia bawaan Edge TTS:
- `id-ID-ArdiNeural` (Pria, natural & tegas)
- `id-ID-GadisNeural` (Wanita, hangat & jernih)

## Opsi B: AI Voice Over via API (MiniMax / Cartesia / ElevenLabs / OpenAI)
Pastikan API key tersedia di environment variable (`MINIMAX_API_KEY`, `CARTESIA_API_KEY`,
`ELEVENLABS_API_KEY`, atau `OPENAI_API_KEY`), lalu jalankan:

```powershell
python .agents/skills/voice-sync-pipeline/scripts/tts_api.py --episode episodes/<episode_id> --provider minimax --voice-id <id>
```

## Opsi C: Upload Voice Manual User
Jika user mengunggah atau menaruh file rekaman sendiri (`.mp3`, `.wav`, `.m4a`):
1. Jalankan script sinkronisasi:
   ```powershell
   python .agents/skills/voice-sync-pipeline/scripts/sync_manual_vo.py --episode episodes/<episode_id> --input "<path_audio>"
   ```
2. Script akan otomatis:
   - Memotong silence berlebih di awal & menormalisasi volume audio ke `voice/vo.mp3`.
   - Menyelaraskan kata-kata dari naskah resmi `storyboard.json` ke audio user (memakai `faster-whisper` jika terpasang, atau fallback `ffmpeg silencedetect` + bobot suku kata).
   - Memperbarui `startSec` dan `endSec` setiap scene agar animasi 3D tepat waktu.

## Output Wajib Sebelum Minta Persetujuan Render
Pastikan 3 file berikut sudah terbentuk di `episodes/<episode_id>/`:
- `voice/vo.mp3`
- `voice/captions.json`
- `voice/voice_meta.json`
Lalu tampilkan durasi total & ringkasan timing ke user dan **tunggu persetujuan sebelum render 3D**.
