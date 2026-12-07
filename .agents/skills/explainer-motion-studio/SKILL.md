---
name: explainer-motion-studio
description: >-
  Orkestrator utama untuk membuat video eksplainer motion grafik 3D vertikal (9:16)
  multi-akun dengan sistem 4 Titik Check-Up wajib: (1) Input Ide & Akun,
  (2) Naskah & Storyboard (tunggu persetujuan user), (3) Voice Over AI atau Upload
  Manual + auto-sync subtitle (tunggu persetujuan user), dan (4) Render 3D final MP4.
  Gunakan skill ini setiap kali user mengirim ide atau perintah membuat video eksplainer
  untuk akun sosmed manapun (mis. faktadimensi, nalarmuda, anatomitechno,
  suaradongengkita, kapsulpintar, atau akun baru).
---

# Explainer Motion Studio (4-Checkpoint Workflow)

Skill ini memandu pembuatan video eksplainer motion grafik 3D dari ide singkat
hingga render MP4 1080x1920, dengan **titik check-up wajib** agar user tetap memegang
kendali penuh di setiap tahap penting.

> **ATURAN WAJIB CHECKPOINT:**
> JANGAN PERNAH melompati titik check-up! Setelah menyelesaikan Check-Up 2
> (Naskah & Storyboard) dan Check-Up 3 (Voice Over), **BERHENTI dan tunggu
> persetujuan eksplisit dari user** sebelum melangkah ke tahap berikutnya.

---

## Alur Kerja 4 Titik Check-Up

### CHECK-UP 1: Input Ide & Pilih Akun
1. Baca daftar akun dari [accounts/registry.json](../../../accounts/registry.json).
2. Pastikan dua hal dari perintah user:
   - **Akun target** (misal: `faktadimensi`, `nalarmuda`, `anatomitechno`, `suaradongengkita`, `kapsulpintar`). Jika belum disebut, tanyakan atau sarankan akun yang paling cocok dengan topiknya.
   - **Ide / topik video** (bisa berupa 1 kalimat singkat, poin-poin, atau link/referensi).
3. Muat profil akun dari `accounts/<account_id>/account.json` untuk mengambil:
   - Gaya bahasa (`toneOfVoice`, `hookFormula`, `ctaFormula`)
   - Karakter konsisten (`character.name` & visual)
   - Tema studio (`environment`, `palette`)
   - Preset suara (`voice`)
4. Inisialisasi folder episode baru:
   ```powershell
   node .agents/skills/render-3d-explainer/scripts/new_episode.mjs --account <account_id> --idea "<ringkasan ide>"
   ```

---

### CHECK-UP 2: Naskah & Storyboard (TITIK HENTI #1)
1. Susun naskah berdurasi ideal **35–60 detik** (~90–145 kata) sesuai persona akun:
   - **Scene 1 (Hook, 0–5 detik)**: Kalimat pembuka kuat sesuai `hookFormula`.
   - **Scene 2–5 (Isi Terstruktur)**: 2–4 scene penjelasan padat dengan analogi/angka/langkah.
   - **Scene Terakhir (CTA, ~5 detik)**: Penutup interaktif sesuai `ctaFormula`.
2. Susun file `episodes/<episode_id>/storyboard.json` mengikuti schema di
   [storyboard-schema.md](./references/storyboard-schema.md).
3. Tampilkan ringkasan **Naskah Lengkap + Tabel Storyboard per Scene** kepada user secara rapi:
   - Nomor & judul scene (`topicPill`)
   - Teks narasi Voice Over
   - Pose & ekspresi karakter 3D
   - Properti 3D & teks kartu UI on-screen
4. **BERHENTI DI SINI.** Akhiri respons dengan pertanyaan konfirmasi:
   - Apakah naskah & storyboard sudah **SETUJU**, atau ada bagian yang ingin direvisi?
   - Setelah setuju, apakah untuk tahap berikutnya ingin **Voice Over AI otomatis** (Edge TTS / API) atau **Upload Voice Manual**?

---

### CHECK-UP 3: Voice Over — AI atau Upload Manual (TITIK HENTI #2)
Jalankan tahap ini **hanya setelah user menyetujui Naskah & Storyboard**.
Ikuti detail teknis di skill `voice-sync-pipeline`:
- **Jika user pilih AI Voice (Default: Edge TTS gratis)**:
  ```powershell
  python .agents/skills/voice-sync-pipeline/scripts/tts_edge.py --episode episodes/<episode_id>
  ```
  (Atau gunakan `tts_api.py` jika user memilih MiniMax / Cartesia / ElevenLabs / OpenAI.)
- **Jika user pilih Upload Voice Manual**:
  Minta user meletakkan/mengirim file audio (`.mp3`/`.wav`/`.m4a`), lalu jalankan:
  ```powershell
  python .agents/skills/voice-sync-pipeline/scripts/sync_manual_vo.py --episode episodes/<episode_id> --input <path_audio_user>
  ```
- **Verifikasi Check-Up 3**:
  Laporkan kepada user:
  - Lokasi file audio hasil proses (`episodes/<episode_id>/voice/vo.mp3`)
  - Total durasi video terdeteksi & jumlah kata tersinkronisasi (`captions.json`)
  - Timeline durasi per scene hasil auto-sync di `storyboard.json`
  - (Opsional cepat) Render 1–2 preview frame PNG via `--preview-only` agar user bisa lihat komposisi visualnya sebelum render penuh.
- **BERHENTI DI SINI.** Minta user mendengarkan audio VO (`vo.mp3`) dan memberi konfirmasi **"Setuju render 3D"** (atau ganti suara/revisi kecepatan bicara).

---

### CHECK-UP 4: Render Video 3D Final
Jalankan tahap ini **hanya setelah user menyetujui Voice Over**.
Ikuti skill `render-3d-explainer`:
1. Jalankan render penuh:
   ```powershell
   node .agents/skills/render-3d-explainer/scripts/render_episode.mjs --episode episodes/<episode_id>
   ```
2. Verifikasi file output `episodes/<episode_id>/output/<episode_id>.mp4` ada dan berdurasi sesuai `voice_meta.json`.
3. Laporkan path lengkap video MP4 final kepada user!
