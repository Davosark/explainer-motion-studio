---
name: account-theme-manager
description: >-
  Kelola akun media sosial, tema visual 3D, palet warna, preset suara, dan karakter
  voxel yang konsisten. Gunakan skill ini ketika user ingin melihat daftar akun,
  mengubah tampilan/warna/karakter akun tertentu, atau menambah akun sosmed baru
  ke dalam proyek.
---

# Account & Theme Manager

Setiap akun memiliki identitas konsisten yang tersimpan di `accounts/<account_id>/account.json`
dan terdaftar di [accounts/registry.json](../../../accounts/registry.json).

## Akun Bawaan Proyek
1. `faktadimensi` (`@faktadimensi`) — Tema `cosmic-lab`, Karakter: Raka Dimensi (visor + headset cyan)
2. `nalarmuda` (`@nalarmuda`) — Tema `warm-studio`, Karakter: Bima Nalar (hoodie navy, studio hangat)
3. `anatomitechno` (`@anatomitechno`) — Tema `cyber-workshop`, Karakter: Teno (kacamata kotak + headset)
4. `suaradongengkita` (`@suaradongengkita`) — Tema `storybook-library`, Karakter: Sora (cardigan sage + syal)
5. `kapsulpintar` (`@kapsulpintar`) — Tema `pop-minimal`, Karakter: Kapi (topi & jaket ungu-kuning)

## Menambah Akun Baru
Jalankan script berikut untuk membuat konfigurasi akun baru sekaligus mendaftarkannya
ke `accounts/registry.json` dan `src/accounts/loader.ts`:

```powershell
node .agents/skills/account-theme-manager/scripts/create_account.mjs `
  --id "namaakun" `
  --name "Nama Tampilan" `
  --niche "Topik Akun" `
  --env "warm-studio" `
  --voice "id-ID-ArdiNeural"
```

Pilihan `--env`: `cosmic-lab`, `warm-studio`, `cyber-workshop`, `storybook-library`, `pop-minimal`.
Pilihan `--hairStyle`: `spiky`, `neat`, `tech-cut`, `wavy-bob`, `casual-cap`.
Pilihan `--glasses`: `none`, `round`, `square`, `visor`.
Pilihan `--accessory`: `none`, `headset`, `scarf`, `lanyard`, `cap`.

## Mengedit Tema atau Karakter Akun yang Ada
1. Edit langsung file `accounts/<account_id>/account.json` (warna `palette`, `character`, `voice`, atau `toneOfVoice`).
2. Untuk melihat hasil visual karakter & tema akun tersebut dalam 1 gambar PNG:
   ```powershell
   npx remotion still src/index.ts Preview-<account_id> accounts/<account_id>/preview.png --frame=25
   ```
