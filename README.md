# Kos Tanggal Tua: Bertahan Sampai Gajian

Game web (PWA) dari serial **Cerita Pak RT**. Pemain jadi penghuni baru kos dan harus bertahan 10 hari sampai gajian.
Untuk 13 tahun ke atas. Tanpa login, tanpa iklan, tanpa server.

## Yang perlu diisi
Semua ada di `js/config.js`:
- `produk.url` : link satu produk (misal Tantangan Hemat 30 Hari) yang tampil di layar akhir. Kosong = tidak tampil.
- `episode.*` : link video per tema kartu (boleh kosong, otomatis pakai link kanal)
- `ga4` : ID pengukuran Google Analytics 4 (contoh `G-ABC123XYZ`). Kosong = GA tidak dimuat.

Tombol yang link-nya kosong otomatis disembunyikan.

## Setelah mengubah file
Naikkan `VERSI` di `sw.js` (misal `kos-v1.0.1`) supaya pemain mendapat versi baru.

## Isi
- `js/data.js` : 40 kartu, akibat berantai, kenangan tokoh, 8 akhir cerita
- `js/engine.js` : aturan game (dipakai juga oleh simulasi)
- `tools/simulasi.mjs` : simulasi ribuan permainan, jalankan `node tools/simulasi.mjs 5000`

## Event GA4
`run_start` (mode), `run_end` (ending, day, menang, mode), `share` (jenis, cara, ending), `challenge_open`, `klik_akun`, `klik_episode`, `klik_produk`.
