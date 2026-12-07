# Motion Explainer Studio (Multi-Akun 3D)

Proyek produksi video eksplainer motion grafik 3D vertikal (**1080x1920**) untuk banyak akun media sosial dengan **tema visual & karakter voxel konsisten**, dikemas menjadi **Antigravity Skills** agar mudah dipakai ulang dan dibagikan ke tim lain.

## Daftar Akun & Persona Bawaan

| ID Akun | Handle | Niche | Karakter & Tema 3D |
| :--- | :--- | :--- | :--- |
| `faktadimensi` | `@faktadimensi` | Fakta Unik, Sains & Ruang/Waktu | **Raka Dimensi** — Cosmic Lab (biru gelap + cyan) |
| `nalarmuda` | `@nalarmuda` | Logika Kritis, Psikologi & Finansial | **Bima Nalar** — Warm Studio (krem hangat + biru) |
| `anatomitechno` | `@anatomitechno` | Bedah Teknologi, AI & Software | **Teno** — Cyber Workshop (blueprint biru + mint) |
| `suaradongengkita` | `@suaradongengkita` | Dongeng Moral & Cerita Rakyat | **Sora** — Storybook Library (hangat + sage/amber) |
| `kapsulpintar` | `@kapsulpintar` | Micro-learning 60 Detik & Tips | **Kapi** — Pop Minimalist (ungu + kuning cerah) |

Untuk menambah akun baru:
```powershell
npm run new-account -- --id "akunbaru" --name "Akun Baru" --niche "Topik" --env "warm-studio"
```

## Cara Pakai (Cukup Kirim Ide!)

Contoh perintah ke AI di Antigravity:
> *"Buatkan video untuk akun **nalarmuda** tentang kenapa cicilan kecil sering terasa ringan padahal totalnya mahal."*

AI akan otomatis menjalankan **4 Titik Check-Up**:
1. **Check-Up 1 (Ide)**: Membuat folder episode baru.
2. **Check-Up 2 (Naskah & Storyboard)**: Menyusun naskah & storyboard 3D lalu **berhenti menunggu persetujuan Anda**.
3. **Check-Up 3 (Voice Over)**: Mengisi suara via **AI (Edge TTS gratis / API)** atau memproses **rekaman suara manual Anda** + auto-sync subtitle, lalu **berhenti menunggu persetujuan Anda**.
4. **Check-Up 4 (Render 3D)**: Merender video MP4 3D 1080x1920 siap upload!

## Berbagi Proyek dengan Tim Lain

Seluruh skill dan aturan sudah tertanam di dalam folder proyek:
- `.agents/skills/` & `.agents/skills.json`
- `AGENTS.md` & `GEMINI.md`
- `accounts/`

Cukup bagikan folder proyek ini (via Git atau ZIP). Saat rekan tim membuka folder ini di Antigravity dan menjalankan `npm install` + `pip install edge-tts`, semua skill, karakter, tema, dan alur check-up langsung aktif otomatis.
