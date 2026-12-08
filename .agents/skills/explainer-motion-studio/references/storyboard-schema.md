# Storyboard JSON Schema, Templates & Visual Presets

Simpan di `episodes/<episode_id>/storyboard.json`.

## Struktur Root

```json
{
  "episodeId": "ep-001",
  "accountId": "anatomitechno",
  "title": "Judul Episode",
  "hook": "Kalimat hook utama",
  "cta": "Kalimat CTA penutup",
  "characterMode": "none",
  "defaultTemplate": "hardware-diagram",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "scenes": [ ... ]
}
```

## 1. Pilihan Mode Karakter, Multi-POV & Penempatan Lintas Template
- `"stylized-3d"` — **Karakter 3D Chibi Designer-Toy** konsisten milik akun (Bima, Raka, Teno, Sora, Kapi) dengan layar wajah glossy, *Persona Crest* unik (`idea-bulb`, `planet-orbit`, `cyber-antenna`, `story-sprout`, `lightning-capsule`), serta pencahayaan 3-titik sinematik.
- `"voxel"` — Karakter Voxel 3D konsisten milik akun (Raka, Bima, Teno, Sora, Kapi).
- `"stickman"` — Karakter Stickman SVG beranimasi halus (cocok untuk sketsa, cerita, & edukasi cepat).
- `"none"` — **Tanpa orang / karakter!** Fokus 100% penuh pada objek, diagram teknis, data, atau tipografi.

Pilihan sudut pandang **`characterPov`** (untuk `"stylized-3d"`):
- `"hero-3q-left"` (3/4 menghadap kanan-depan), `"hero-3q-right"` (3/4 menghadap kiri-depan), `"front"`, `"profile-left"`, `"profile-right"`, `"back"`, `"close-up"`.

Pilihan **`characterPlacement`** (lintas Template A, B, C):
- `"center"` — Panggung utama (`host-explainer`, `storybook-scene`, `social-cta-card`).
- `"corner-left"` / `"corner-right"` — Mode Co-Host di bawah kartu (`kinetic-typography`, `phone-ui-mockup`, `receipt-breakdown`, `timeline-steps`, `split-comparison`, `data-infographic`).

## 2. Sebelas Template Animasi (`template` per scene)
Setiap scene dalam satu video **boleh berganti template dan lokasi** sesuai kebutuhan cerita:

| `template` | Kegunaan Terbaik | Payload Tambahan |
| :--- | :--- | :--- |
| `host-explainer` | Presenter/Host bicara dengan kartu UI & properti 3D | `card` |
| `hardware-diagram` | Explainer sistem/teknologi tanpa orang (`ram-flow`, `ai-pipeline`, `system-flow`, `custom-nodes`) | `diagram` |
| `storybook-scene` | Dongeng, cerita rakyat, atau kisah inspiratif dengan latar tempat berganti | `story` + `location` |
| `stickman-skit` | Animasi stickman solo/duo dengan papan tulis atau gelembung pikiran | `stickmanSkit` |
| `kinetic-typography` | Hook kuat, fakta mengejutkan, atau pesan moral dengan teks besar | `kinetic` |
| `data-infographic` | Grafik batang (`bars`) atau lingkaran persentase (`rings`) beranimasi | `infographic` |
| `timeline-steps` | Urutan langkah, kronologi sejarah, atau proses bertahap | `timeline` |
| `split-comparison` | Perbandingan Sebelum/Sesudah, Mitos/Fakta, atau dua teknologi | `comparison` |
| `phone-ui-mockup` | Simulasi layar smartphone/checkout/promo modern ala Gen-Z | `phoneMockup` |
| `receipt-breakdown` | Struk tagihan fintech + meter porsi gaji + stempel neo-brutalist | `receipt` |
| `social-cta-card` | Kartu profil kreator modern + topik akun + tombol Follow interaktif | `socialCta` |

## 3. Dua Belas Lokasi / Dunia Dinamis (`location` per scene)
- `"studio"` — Ruang studio 3D konsisten akun (default untuk `voxel`)
- `"story-room"` — Ruang cerita hangat berpencahayaan sinematik (dinding plester hangat + panel kayu *mahogany wainscoting* + lantai papan kayu perspektif + sorot jendela diagonal)
- `"editorial-grid"` — Kertas editorial modern + dot-matrix grid & aksen neo-brutalist (ideal untuk konten anak muda tanpa voxel)
- `"dark-spotlight"` — Kanvas bento gelap modern dengan sorotan warna kontras tinggi
- `"forest"` — Hutan dongeng + kunang-kunang
- `"village"` — Desa tradisional + gunung + jalan setapak
- `"palace"` — Istana kerajaan + pilar + lentera
- `"night-sky"` — Malam berbintang + bulan sabit
- `"space"` — Luar angkasa + planet bercincin
- `"ocean"` — Ombak laut + gelembung
- `"cyber-grid"` — Grid sirkuit futuristik bergerak (ideal untuk `anatomitechno`)
- `"minimal-stage"` — Latar bersih gradient + bentuk geometris lembut

## 4. Pose & Ekspresi Karakter
- `pose`: `sitting-desk`, `standing-explain`, `standing-excited`, `sitting-popcorn`, `holding-tablet`, `holding-book`, `thinking`, `waving-cta`, `walking`, `running`, `pointing-board`, `shocked`, `celebrating`
- `expression`: `neutral`, `happy`, `amazed`, `thinking`, `serious`
- `prop` (untuk `voxel`): `none`, `laptop`, `tv-screen`, `bar-chart`, `book`, `atom`, `chip-blueprint`, `lantern`, `capsule-icons`
