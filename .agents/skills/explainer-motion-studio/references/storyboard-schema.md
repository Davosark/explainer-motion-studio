# Storyboard JSON Schema & Visual Presets

Simpan di `episodes/<episode_id>/storyboard.json`.

## Struktur Root

```json
{
  "episodeId": "ep-001",
  "accountId": "nalarmuda",
  "title": "Judul Episode",
  "hook": "Kalimat hook utama",
  "cta": "Kalimat CTA penutup",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "scenes": [ ... ]
}
```

## Pilihan Properti per Scene (`scenes[]`)

| Field | Pilihan Valid | Keterangan |
| :--- | :--- | :--- |
| `pose` | `sitting-desk`, `standing-explain`, `standing-excited`, `sitting-popcorn`, `holding-tablet`, `holding-book`, `thinking`, `waving-cta` | Pose karakter voxel 3D |
| `expression` | `neutral`, `happy`, `amazed`, `thinking`, `serious` | Ekspresi mata & alis |
| `prop` | `none`, `laptop`, `tv-screen`, `bar-chart`, `book`, `atom`, `chip-blueprint`, `lantern`, `capsule-icons` | Objek 3D di samping/meja karakter |
| `card.type` | `title-hook`, `checklist`, `comparison`, `stat-highlight`, `steps-installer`, `quote-moral`, `cta-follow` | Kartu UI 2.5D di area atas-tengah |

## Tips Keseimbangan Visual
- **Scene 1 (Hook)**: Gunakan `pose: "sitting-desk"` atau `"standing-excited"`, `prop: "laptop"` atau prop khas akun (`atom`, `chip-blueprint`, `lantern`), dan `card.type: "title-hook"`.
- **Scene Tengah (Penjelasan/Data)**: Variasikan pose (`standing-explain`, `holding-tablet`, `thinking`) + `bar-chart` / `tv-screen` + `checklist` (maksimal 3–4 baris agar tidak menutupi wajah karakter).
- **Scene Akhir (CTA)**: Gunakan `pose: "waving-cta"` dan `expression: "happy"` agar karakter melambai ramah dengan mata `^ ^`.
