# Motion Explainer Studio (Multi-Akun 3D & Multi-Template)

Studio produksi video eksplainer motion grafik vertikal (**1080×1920 / 9:16**) berbasis **Remotion + Three.js + Python/Node TTS & Auto-Sync**, dirancang untuk mengelola banyak akun media sosial dengan **tema visual & karakter konsisten**, **11 template animasi**, **11 dunia latar dinamis**, serta **4 Titik Check-Up wajib** yang dikemas sebagai **Antigravity Workspace Skills** agar siap dibagikan ke seluruh tim via GitHub.

---

## Daftar Isi
1. [Fitur Utama](#1-fitur-utama)
2. [Alur Kerja Wajib 4 Titik Check-Up](#2-alur-kerja-wajib-4-titik-check-up)
3. [Daftar Akun & Persona Bawaan](#3-daftar-akun--persona-bawaan)
4. [Mode Karakter, 11 Template Motion & 11 Lokasi](#4-mode-karakter-11-template-motion--11-lokasi)
5. [Instalasi di Komputer Baru (Git Clone)](#5-instalasi-di-komputer-baru-git-clone)
6. [Konfigurasi `API_KEY.env` Lintas Komputer](#6-konfigurasi-api_keyenv-lintas-komputer)
7. [Daftar Perintah Cepat (NPM & CLI)](#7-daftar-perintah-cepat-npm--cli)
8. [Struktur Folder Proyek](#8-struktur-folder-proyek)

---

## 1. Fitur Utama
- **Multi-Akun Konsisten**: Setiap akun memiliki palet warna, environment 3D, gaya bahasa (`hookFormula`, `ctaFormula`), preset suara, dan karakter sendiri di `accounts/<id>/account.json`.
- **3 Mode Karakter (`characterMode`)**:
  - `voxel` — Karakter Voxel 3D ekspresif (kedip mata, lip-sync, 13 pose, kacamata/headset/topi/syal).
  - `stickman` — Karakter Stickman SVG beranimasi halus (solo maupun dialog berdua / `duo`).
  - `none` — **100% Tanpa Orang**, fokus penuh ke simulasi hardware, diagram sistem, grafik data, UI smartphone, atau tipografi kinetik.
- **Storyboard Bergambar Otomatis (`storyboard_sheet.png`)**: Setiap selesai menulis naskah di Check-Up 2, sistem otomatis merender lembar panel visual `1920×1280` untuk ditinjau sebelum masuk ke tahap suara.
- **4 Jalur Voice Over + Word-Level Karaoke Captions**:
  1. **Edge TTS Gratis (Mode Ekspresif)** — tanpa API key, modulasi intonasi otomatis per ekspresi scene.
  2. **ElevenLabs SDK (`eleven_v4` + Request Stitching)** — suara ultra-natural berkesinambungan antar scene.
  3. **Multi-Provider API TTS** — mendukung **MiniMax** (`speech-02-hd`), **OpenAI** (`gpt-4o-mini-tts`), **Cartesia** (`sonic-2`), dan **ElevenLabs REST**.
  4. **Upload Suara Manual** — mendukung 1 file utuh (`--input`) maupun klip per scene (`--scene-clips`), lengkap dengan normalisasi `-15 LUFS` dan auto-sync durasi scene.
- **SFX & BGM Otomatis**: Efek suara transisi (`whoosh`, `pop`, `ding`) dan musik latar ambient sesuai tema akun otomatis menyatu saat render.

---

## 2. Alur Kerja Wajib 4 Titik Check-Up

Saat Anda mengirim ide singkat ke AI di Antigravity (misal: *"Buatkan video untuk `anatomitechno` tentang cara kerja RAM tanpa muncul orang"*), AI wajib mengikuti 4 gerbang persetujuan di `AGENTS.md`:

1. **Check-Up 1 — Input Ide & Akun**: Memilih profil akun & membuat folder `episodes/<episode_id>/`.
2. **Check-Up 2 — Naskah & Storyboard Bergambar *(BERHENTI & TUNGGU SETUJU)***: Menyusun `storyboard.json` dan merender `output/storyboard_sheet.png`, lalu **berhenti** menunggu persetujuan naskah & pilihan mode suara Anda.
3. **Check-Up 3 — Voice Over & Auto-Sync *(BERHENTI & TUNGGU SETUJU)***: Menghasilkan/menyinkronkan `voice/vo.mp3` + `voice/captions.json`, lalu **berhenti** menunggu Anda mendengarkan audio dan menyatakan **"Setuju render 3D"**.
4. **Check-Up 4 — Render 3D Final & Auto-Upload Google Drive**: Merender video `output/<episode_id>.mp4` (`1080×1920`, H.264 + AAC) lalu otomatis mengunggahnya ke subfolder `<account_id>` di Google Drive tim (`1rLK-FgGWF3Rde62xEvjIIAUZTcIIsFlh`, membuatkan folder akun secara otomatis bila belum ada).

---

## 3. Daftar Akun & Persona Bawaan

| ID Akun | Handle | Niche | Karakter & Tema Studio 3D |
| :--- | :--- | :--- | :--- |
| `faktadimensi` | `@faktadimensi` | Fakta Unik, Sains & Ruang/Waktu | **Raka Dimensi** — `cosmic-lab` (Indigo + Cyan) |
| `nalarmuda` | `@nalarmuda` | Logika Kritis, Psikologi & Finansial | **Bima Nalar** — `warm-studio` (Krem Hangat + Biru) |
| `anatomitechno` | `@anatomitechno` | Bedah Teknologi, AI & Hardware | **Teno** — `cyber-workshop` (Blueprint Biru + Mint) |
| `suaradongengkita` | `@suaradongengkita` | Dongeng Moral & Cerita Rakyat | **Sora** — `storybook-library` (Hangat + Sage/Amber) |
| `kapsulpintar` | `@kapsulpintar` | Micro-learning 60 Detik & Tips | **Kapi** — `pop-minimal` (Ungu + Kuning Cerah) |

Menambah akun baru:
```bash
npm run new-account -- --id "akunbaru" --name "Akun Baru" --niche "Topik" --env "warm-studio"
```

---

## 4. Mode Karakter, 11 Template Motion & 11 Lokasi

Setiap scene di `storyboard.json` dapat memakai kombinasi template dan latar yang berbeda:

| Template (`scene.template`) | Kegunaan Utama |
| :--- | :--- |
| `host-explainer` | Presenter Voxel 3D / Stickman bicara dengan kartu UI & properti 3D |
| `hardware-diagram` | Simulasi sistem/hardware tanpa orang (`ram-flow`, `ai-pipeline`, `system-flow`, `custom-nodes`) |
| `storybook-scene` | Dongeng/cerita dengan latar tempat yang berubah tiap bab/scene |
| `stickman-skit` | Sketsa stickman solo atau dialog berdua (`duo`) + papan tulis / gelembung pikiran |
| `kinetic-typography` | Tipografi besar bertenaga + ikon hero untuk hook / penekanan fakta |
| `data-infographic` | Grafik batang (`bars`) atau cincin persentase (`rings`) beranimasi |
| `timeline-steps` | Urutan langkah atau kronologi vertikal progresif |
| `split-comparison` | Perbandingan dua sisi (Sebelum vs Sesudah / Mitos vs Fakta) |
| `phone-ui-mockup` | Simulasi layar aplikasi smartphone / checkout / notifikasi |
| `receipt-breakdown` | Rincian struk finansial + indikator porsi pengeluaran |
| `social-cta-card` | Kartu profil akun + topik utama + tombol ajakan Follow |

**Pilihan Lokasi (`scene.location`)**: `studio`, `editorial-grid`, `dark-spotlight`, `forest`, `village`, `palace`, `night-sky`, `space`, `ocean`, `cyber-grid`, `minimal-stage`.

Detail lengkap skema JSON tersedia di `.agents/skills/explainer-motion-studio/references/storyboard-schema.md`.

---

## 5. Instalasi di Komputer Baru (`git clone`)

Prasyarat: **Node.js LTS (v20+)**, **Python (3.10+)**, dan **FFmpeg** (jika FFmpeg belum ada di PATH, script otomatis memakai FFmpeg bawaan Remotion atau WinGet).

```bash
# 1. Clone repositori dari GitHub
git clone <URL_REPO_GITHUB_ANDA>
cd Motion

# 2. Pasang paket Node.js (Remotion, Three.js, ElevenLabs SDK)
npm install

# 3. Pasang paket Python untuk Edge TTS gratis
pip install -r requirements.txt

# 4. Unduh Chromium Headless Shell untuk render lokal Remotion (cukup 1x per PC)
npx remotion browser ensure

# 5. Siapkan file API_KEY.env (opsional jika memakai ElevenLabs / MiniMax / OpenAI / Cartesia)
npm run setup-env
```

---

## 6. Konfigurasi `API_KEY.env` Lintas Komputer

Demi keamanan di GitHub, file `API_KEY.env` **diabaikan oleh `.gitignore`** agar API key rahasia Anda tidak pernah ter-push ke publik. Sebagai gantinya, repositori menyertakan template resmi **`API_KEY.env.example`**.

Seluruh script (`tts_elevenlabs.mjs` & `tts_api.py`) otomatis mencari `API_KEY.env` di lokasi berikut secara berurutan — sehingga **bisa dipakai di mana saja**:

1. Flag CLI eksplisit `--env-file <path>` atau environment variable `MOTION_ENV_FILE`
2. Root folder proyek ini: `./API_KEY.env` (atau `./.env.local`, `./.env`)
3. Satu folder di atas proyek: `../API_KEY.env` *(praktis jika Anda punya banyak repo di satu folder kerja)*
4. **Global per Komputer (Cukup set 1x untuk seluruh PC)**:
   - Windows: `C:\Users\<NamaUser>\.motion-studio\API_KEY.env` (atau `C:\Users\<NamaUser>\API_KEY.env`)
   - macOS / Linux: `~/.motion-studio/API_KEY.env` (atau `~/.config/motion-studio/API_KEY.env`)

### Multi-API Key ElevenLabs (Anti-Limit & Auto-Failover!)
Karena proyek ini mengelola banyak akun sosmed, Anda bisa memasukkan **banyak API key ElevenLabs sekaligus** dari beberapa akun berbeda di dalam `API_KEY.env` agar tidak terkendala batas kuota karakter bulanan:

```dotenv
# Pool key bernomor (bebas tambah _1, _2, _3, _4, dst.)
ELEVENLABS_API_KEY_1=sk_...
ELEVENLABS_API_KEY_2=sk_...
ELEVENLABS_API_KEY_3=sk_...

# Opsional: Key khusus per akun sosmed (diprioritaskan untuk akun tsb, lalu auto-failover ke pool jika habis!)
ELEVENLABS_API_KEY_NALARMUDA=sk_...
ELEVENLABS_API_KEY_FAKTADIMENSI=sk_...
```

Cara kerja pintar:
1. Sebelum sintesis episode, script mengecek kebutuhan karakter naskah & memprioritaskan key khusus akun (jika ada) atau key di pool yang sisa kuotanya mencukupi.
2. Jika di tengah jalan suatu key habis kuota atau terkena rate-limit (`429`), script **otomatis berpindah (failover) ke key berikutnya** tanpa gagal!
3. Untuk mengecek sisa kuota karakter dari seluruh API key ElevenLabs Anda sekaligus:
   ```bash
   npm run tts-elevenlabs -- --check-quota
   ```

### Cara Cepat Membuat & Mengecek `API_KEY.env` di PC Baru
```bash
# Membuat ./API_KEY.env lokal di folder proyek dari template:
npm run setup-env

# ATAU membuat API_KEY.env GLOBAL di PC tersebut (otomatis terbaca dari folder mana saja):
npm run setup-env -- --global

# Mengecek apakah API key sudah terbaca dengan benar (aman, key disensor):
npm run setup-env -- --check
```

---

## 7. Daftar Perintah Cepat (NPM & CLI)

| Perintah | Fungsi |
| :--- | :--- |
| `npm run studio` | Membuka Remotion Studio interaktif di browser |
| `npm run setup-env` | Membuat / mengecek status `API_KEY.env` di komputer saat ini |
| `npm run new-account -- --id <id> --name "<Nama>"` | Menambah akun sosmed + karakter baru |
| `npm run new-episode -- --account <id> --idea "<Ide>"` | Membuat folder episode baru (Check-Up 1) |
| `npm run storyboard-sheet -- --episode episodes/<id>` | Merender `output/storyboard_sheet.png` (Check-Up 2) |
| `npm run tts-elevenlabs -- --episode episodes/<id>` | Generate VO ElevenLabs `eleven_v4` + auto-sync (Check-Up 3) |
| `python .agents/skills/voice-sync-pipeline/scripts/tts_edge.py --episode episodes/<id>` | Generate VO Edge TTS gratis ekspresif + auto-sync (Check-Up 3) |
| `python .agents/skills/voice-sync-pipeline/scripts/sync_manual_vo.py --episode episodes/<id> --input <file>` | Sinkronisasi VO manual (atau `--scene-clips <folder>`) |
| `npm run render -- --episode episodes/<id>` | Merender video MP4 `1080×1920` final (Check-Up 4) |
| `npm run typecheck` | Verifikasi TypeScript seluruh komponen (`tsc --noEmit`) |

---

## 8. Struktur Folder Proyek

```text
Motion/
├── AGENTS.md                  # Aturan wajib 4 Titik Check-Up untuk AI & tim
├── GEMINI.md                  # Instruksi workspace Antigravity
├── API_KEY.env.example        # Template resmi API_KEY.env (aman di GitHub)
├── package.json               # Script & dependensi Remotion + Three.js + ElevenLabs SDK
├── requirements.txt           # Dependensi Python (edge-tts)
├── .agents/
│   ├── skills.json            # Registrasi otomatis workspace skills untuk tim
│   └── skills/
│       ├── explainer-motion-studio/  # Orkestrator utama 4 Check-Up
│       ├── account-theme-manager/    # Pengelola profil akun, tema & karakter
│       ├── voice-sync-pipeline/      # Edge TTS, ElevenLabs SDK, Multi-API, Manual Sync & setup_env
│       └── render-3d-explainer/      # Generator Storyboard Sheet, SFX/BGM & Render MP4
├── accounts/                  # Konfigurasi 5+ akun sosmed (registry.json & account.json)
├── episodes/                  # Folder kerja per episode video (brief, storyboard, voice, output)
├── public/sfx/                # Paket SFX (whoosh, pop, ding) & BGM ambient per tema
└── src/                       # Mesin utama Remotion + Three.js + Stickman + 11 Template Motion
```
