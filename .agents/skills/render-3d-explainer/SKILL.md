---
name: render-3d-explainer
description: >-
  Pipeline preview dan rendering video 3D motion grafik (Remotion + Three.js)
  menjadi MP4 1080x1920 siap upload. Gunakan skill ini untuk preview frame cepat
  atau menjalankan Check-Up 4 (Render 3D Final) setelah Voice Over disetujui user.
---

# Render 3D Explainer Video

Skill ini mengubah `account.json` + `storyboard.json` + `voice/vo.mp3` +
`voice/captions.json` menjadi video vertikal 3D MP4 (1080x1920, H.264).

## Prasyarat
- `episodes/<episode_id>/storyboard.json` sudah ada dan disetujui.
- `episodes/<episode_id>/voice/vo.mp3` dan `captions.json` sudah terbentuk dan disetujui user.

## Audio, SFX & BGM Otomatis
Setiap render 3D otomatis menyertakan:
- **SFX Transisi & UI** (`public/sfx/whoosh.wav`, `pop.wav`, `ding.wav`) yang sinkron dengan pergantian scene dan kemunculan kartu/checklist.
- **BGM Ambient Sesuai Tema Akun** (`public/sfx/bgm-<environment>.wav`), atau gunakan file musik khusus dengan menaruh `episodes/<episode_id>/voice/bgm.mp3`.
- Dapat dimatikan kapan saja lewat `"sfxEnabled": false` atau `"bgmEnabled": false` di `storyboard.json`.

## 1. Storyboard Bergambar Otomatis (Check-Up 2)
Untuk langsung menghasilkan 1 lembar grid panel visual berisi preview semua scene + narasi:
```powershell
node .agents/skills/render-3d-explainer/scripts/generate_storyboard_sheet.mjs --episode episodes/<episode_id>
```
Hasilnya tersimpan di `episodes/<episode_id>/output/storyboard_sheet.png`.

## 2. Preview Frame Cepat (Opsional sebelum Render Penuh)
Untuk mengecek tampilan visual di frame tertentu (misalnya frame 15 dan frame 90):
```powershell
node .agents/skills/render-3d-explainer/scripts/render_episode.mjs --episode episodes/<episode_id> --preview-only --frames 15,90
```
Hasil PNG disimpan di `episodes/<episode_id>/output/preview_frame_*.png`.

## 3. Render Video 3D Final & Auto-Upload Google Drive (Check-Up 4)
Hanya jalankan setelah user menyetujui hasil Voice Over:
```powershell
node .agents/skills/render-3d-explainer/scripts/render_episode.mjs --episode episodes/<episode_id>
```
Hasil akhir lokal tersimpan di `episodes/<episode_id>/output/<episode_id>.mp4`.

**Aturan Wajib Setelah Render Selesai — Upload ke Google Drive:**
1. Buka/akses folder Google Drive utama proyek:
   - **Folder ID**: `1rLK-FgGWF3Rde62xEvjIIAUZTcIIsFlh`
   - **URL**: `https://drive.google.com/drive/folders/1rLK-FgGWF3Rde62xEvjIIAUZTcIIsFlh?usp=sharing`
2. Cari subfolder dengan nama `<account_id>` (contoh: `nalarmuda`, `anatomitechno`, `faktadimensi`, `suaradongengkita`, `kapsulpintar`) di dalam folder utama tersebut.
3. Jika subfolder `<account_id>` belum ada, **buat foldernya terlebih dahulu**.
4. Upload `<episode_id>.mp4` ke dalam subfolder `<account_id>` menggunakan plugin **Google Drive** (`antigravity-plugins-official/plugin/gdrive`).

## 4. Membuka Studio Preview Interaktif
Untuk pratinjau langsung di browser oleh tim:
```powershell
npm run studio
```
