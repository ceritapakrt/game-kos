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

## Menambah 5 kartu baru tiap minggu
1. Buka `js/kartu-tambahan.js`.
2. Salin contoh kartu di bagian atas file, tempel di dalam `KARTU_TAMBAHAN = [ ... ]`, lalu ganti isinya.
3. Pakai `id` mulai 1001 dan jangan ada yang kembar.
4. Naikkan `VERSI` di `sw.js`.

Kartu baru otomatis ikut diacak di Main Bebas, Tantangan Hari Ini, dan Akhir Bulan Kering.

## Mode
- **Tantangan Hari Ini:** kartu sama untuk semua orang hari itu, plus satu kondisi harian yang mengubah aturan (16 kondisi, di `js/kartu-baru.js` bagian `KONDISI`).
- **Main Bebas:** kartu acak, tanpa kondisi.
- **Akhir Bulan Kering:** Rp100.000 untuk 14 hari. Terbuka setelah lolos sekali.
- Di awal tiap permainan, pemain memilih 1 dari 3 jurus (`JURUS`). Jurus baru terbuka dari akhir cerita dan kisah yang dituntaskan.

## Isi
- `js/data.js` : 40 kartu dasar, akibat berantai, kenangan tokoh, 8 akhir cerita
- `js/kartu-baru.js` : 5 kisah berantai (22 kartu), 10 kartu langka, 8 kartu biasa, kondisi harian, jurus
- `js/kartu-tambahan.js` : kartu mingguan dari episode baru
- `js/engine.js` : aturan game (dipakai juga oleh simulasi)
- `tools/simulasi.mjs` : simulasi ribuan permainan, jalankan `node tools/simulasi.mjs 5000`

## Event GA4
`run_start` (mode, kondisi, jurus, sulit), `run_end` (ending, day, menang, mode, kondisi, jurus, sulit), `share` (jenis, cara, ending), `challenge_open`, `klik_akun`, `klik_episode`, `klik_produk`.

## Komik Kasus Kos (flipbook)
Alamat: `/komik/` (kos.littlefindsbylia.my.id/komik). Gratis, untuk 13 tahun ke atas. Ditautkan dari game lewat tombol "Baca Kasus Kos" di menu utama dan layar akhir (event GA4 `klik_komik` dengan `dari: menu/akhir`).
- Episode diisi dari Studio Episode, tab ⬆️ Ekspor → **Kirim ke flipbook**. Tidak perlu mengubah kode.
- Data semua episode ada di `komik/data/komik.json`: `volume[]` (no, judul, genre, deskripsi) → `episode[]` (id `v01e01`, no di dalam volume, judul, teaser, tanggal, rev, sampul, `halaman[]` berisi `src` dan `bonus: true` untuk halaman khusus flipbook).
- Gambar per episode di `komik/vol-01/ep-01/` (01.jpg, 02.jpg, …, sampul.jpg kecil untuk daftar).
- Service worker game sengaja tidak menyentuh `/komik/`, jadi episode baru langsung terlihat tanpa menaikkan `VERSI`.
- Event GA4: `komik_buka`, `komik_halaman` (halaman, bonus), `komik_tamat`, `komik_lanjut`, `share` (jenis komik), `klik_akun` dan `klik_main_game` dengan `sumber: komik`.
