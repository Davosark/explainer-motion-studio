# Motion Explainer Studio — Aturan Kerja Tim & Agent

Proyek ini adalah studio produksi video eksplainer motion grafik 3D vertikal (9:16)
multi-akun berbasis **Remotion + Three.js + Python TTS/Sync** dengan sistem skill
yang bisa dibagikan ke seluruh tim.

## ATURAN WAJIB 4 TITIK CHECK-UP (JANGAN DILANGKAHI)

Setiap kali user meminta pembuatan video baru (cukup dari 1 ide/perintah singkat),
**wajib aktifkan skill `explainer-motion-studio`** dan ikuti 4 titik check-up ini secara ketat:

1. **CHECK-UP 1 — Input Ide & Akun**
   - Identifikasi akun target (`faktadimensi`, `nalarmuda`, `anatomitechno`, `suaradongengkita`, `kapsulpintar`, atau akun lain di `accounts/registry.json`).
   - Buat folder episode baru dengan `new_episode.mjs`.

2. **CHECK-UP 2 — Naskah & Storyboard Bergambar (BERHENTI & TUNGGU PERSETUJUAN)**
   - Tulis naskah lengkap + `storyboard.json` sesuai gaya bahasa & karakter konsisten akun.
   - **WAJIB generate Storyboard Bergambar** otomatis dengan `generate_storyboard_sheet.mjs` (`output/storyboard_sheet.png`) dan tampilkan/tautkan hasilnya bersama ringkasan naskah per scene kepada user.
   - **WAJIB BERHENTI**: Jangan buat voice over dan jangan render MP4 sebelum user menyatakan **SETUJU** pada naskah & storyboard bergambar, serta memilih opsi Voice Over (AI atau Upload Manual).

3. **CHECK-UP 3 — Voice Over AI / Upload Manual (BERHENTI & TUNGGU PERSETUJUAN)**
   - Jika AI: jalankan `tts_edge.py` (atau `tts_api.py` sesuai pilihan).
   - Jika Manual: jalankan `sync_manual_vo.py` dengan file audio dari user.
   - Laporkan file audio hasil proses, total durasi, dan hasil sinkronisasi scene.
   - **WAJIB BERHENTI**: Tunggu user mendengarkan/mengecek dan menyatakan **SETUJU RENDER 3D**.

4. **CHECK-UP 4 — Render 3D Final & Auto-Upload Google Drive**
   - Jalankan `render_episode.mjs` untuk merender MP4 1080x1920.
   - **WAJIB AUTO-UPLOAD KE GOOGLE DRIVE**:
     - Folder Utama Drive: `1rLK-FgGWF3Rde62xEvjIIAUZTcIIsFlh` (`https://drive.google.com/drive/folders/1rLK-FgGWF3Rde62xEvjIIAUZTcIIsFlh?usp=sharing`).
     - Cek apakah subfolder sesuai ID akun (`<account_id>`, misal `nalarmuda`, `anatomitechno`, `faktadimensi`, `suaradongengkita`, `kapsulpintar`) sudah ada di dalam folder Drive utama tersebut. Jika belum ada, **buat dulu foldernya**.
     - Upload file `.mp4` hasil render ke dalam subfolder `<account_id>` tersebut (menggunakan plugin Google Drive Antigravity atau tool Drive yang aktif).
   - Laporkan lokasi file `.mp4` lokal beserta tautan/status upload Google Drive hasil akhir.
