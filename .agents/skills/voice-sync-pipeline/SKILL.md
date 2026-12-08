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

## Opsi A: AI Voice Over Gratis Mode Ekspresif (Edge TTS — Default)
Memecah narasi per frasa/tanda baca (`!`, `?`, `—`, `...`), memodulasi kecepatan &
pitch otomatis sesuai `expression` tiap scene (`amazed`, `happy`, `thinking`, `serious`),
menghilangkan jeda mati, menerapkan EQ vokal hangat + normalisasi (`-15 LUFS`),
dan menghasilkan `voice/captions.json` serta auto-sync `storyboard.json`.

```powershell
python .agents/skills/voice-sync-pipeline/scripts/tts_edge.py --episode episodes/<episode_id>
```

Tips agar hasil Edge TTS tidak datar:
- Gunakan tanda tanya `?`, tanda seru `!`, dan jeda `—` di `narration`.
- Variasikan `expression` di tiap scene (`amazed` / `happy` / `thinking` / `serious`).

## Opsi B: AI Voice Over Ultra-Natural via ElevenLabs SDK (`eleven_v4`) atau API Lainnya
Direkomendasikan jika ingin emosi & intonasi paling manusiawi atau voice cloning.
Script otomatis mencari `API_KEY.env` (maupun `.env`) di lokasi lintas komputer:
1. Flag `--env-file <path>` atau variabel `MOTION_ENV_FILE`
2. Root proyek (`./API_KEY.env`, `./.env.local`, `./.env`)
3. Folder induk proyek (`../API_KEY.env`)
4. Global per PC (`~/.motion-studio/API_KEY.env` atau `~/API_KEY.env`)

Untuk membuat/mengecek `API_KEY.env` & jumlah multi-key di PC baru (dari `API_KEY.env.example`):
```powershell
npm run setup-env
npm run setup-env -- --check
```

### Dukungan Multi-API Key ElevenLabs (Anti-Limit & Auto-Failover)
Mendukung banyak API key sekaligus di `API_KEY.env`:
- Pool bernomor: `ELEVENLABS_API_KEY_1`, `ELEVENLABS_API_KEY_2`, `ELEVENLABS_API_KEY_3`, dst. (atau `ELEVENLABS_API_KEYS=k1,k2,k3`).
- Khusus per akun sosmed: `ELEVENLABS_API_KEY_NALARMUDA`, `ELEVENLABS_API_KEY_FAKTADIMENSI`, dst. (diprioritaskan untuk akun tersebut dan otomatis failover ke pool jika kuota habis!).
- Cek sisa kuota gabungan seluruh key ElevenLabs:
  ```powershell
  node .agents/skills/voice-sync-pipeline/scripts/tts_elevenlabs.mjs --check-quota
  ```

Untuk **ElevenLabs (`@elevenlabs/elevenlabs-js`, model `eleven_v4` + Request Stitching)**:
```powershell
node .agents/skills/voice-sync-pipeline/scripts/tts_elevenlabs.mjs --episode episodes/<episode_id> --voice-id JBFqnCBsd6RMkjVDRZzb
```

Untuk provider API lainnya (MiniMax / OpenAI / Cartesia):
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
