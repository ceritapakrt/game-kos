# Kos Tanggal Tua: Bertahan Sampai Gajian

Game web (PWA) dari serial **Cerita Pak RT**. Pemain jadi penghuni baru kos dan harus bertahan 10 hari sampai gajian.
Untuk 13 tahun ke atas. Tanpa login, tanpa iklan, tanpa server.

## Yang perlu diisi
Semua ada di `js/config.js`:
- `produk.url` : link satu produk (misal Tantangan Hemat 30 Hari) yang tampil di layar akhir. Kosong = tidak tampil.
- `laman` : alamat laman utama, tampil di menu dan di bagian ikuti pada layar akhir. Kosong = tidak tampil.
- `traktir` : link Trakteer untuk tombol "Traktir Pak RT" di layar akhir. Kosong = tidak tampil. Gambarnya di `js/traktir.js`.
- `episode.*` : link video per tema kartu (boleh kosong, otomatis pakai link kanal)
- `ga4` : ID pengukuran Google Analytics 4 (contoh `G-ABC123XYZ`). Kosong = GA tidak dimuat.
- `kodeRahasia` : daftar kode rahasia, satu per Short (sekarang: `AMPLOP` untuk Short 1). Tambah satu baris untuk tiap Short baru; kode lama tetap berlaku. Kode berawalan `ISI-` diabaikan.
- `shortTerbaru` : link Short terbaru, untuk tombol "Kirim ke Pak RT" dan ajakan cari kode. Kosong = kanal YouTube.

Tombol yang link-nya kosong otomatis disembunyikan.

## Kode bersama dengan Mampir Dulu! (v1.5)
Kode Short baru didaftarkan dari Studio Kos (langkah Kirim) ke `kode/daftar.json`. `js/kode-bersama.js` membacanya, memeriksa isinya, lalu membuat Kartu Emas dan kartu warga dengan hadiah yang besarnya sudah tetap. Tidak perlu menaikkan `VERSI` untuk kode baru. Tujuh kode awal di `js/kode.js` tetap menjadi syarat akhir Kolektor Warga, kartu warga dari Short baru tidak menambah syaratnya. Lolos sampai gajian memberi kode untuk Mampir Dulu! (`silang` di `js/config.js`), dan kode `JURAGANTERAS` didapat dari game itu.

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
- **Main Bebas:** kartu acak, diawali Roda Nasib (keadaan awal acak, `NASIB` di `js/kartu-v12.js`). Kartu yang muncul di 2 permainan terakhir didahulukan paling belakang, jadi jarang berulang.
- **Akhir Bulan Kering:** Rp100.000 untuk 14 hari. Terbuka setelah lolos sekali.
- Di awal tiap permainan, pemain memilih 1 dari 3 jurus (`JURUS`). Jurus baru terbuka dari akhir cerita dan kisah yang dituntaskan.

## Isi
- `js/data.js` : 40 kartu dasar, akibat berantai, kenangan tokoh, 8 akhir cerita
- `js/kartu-baru.js` : 5 kisah berantai (22 kartu), 10 kartu langka, 8 kartu biasa, kondisi harian, jurus
- `js/kartu-tambahan.js` : kartu mingguan dari episode baru
- `js/kartu-v12.js` : 40 kartu biasa v1.2, kartu Natal dan tahun baru (menurut tanggal perangkat, coba dengan `?uji_tgl=2026-12-24`), Kartu Emas Pak RT, kenangan lintas permainan, Roda Nasib, 2 akhir rahasia
- `js/musik.js` : musik latar dari kode (santai hari 1-7, tegang 3 hari terakhir)
- `js/cerita.js` : "Kisahmu versi Pak RT" di layar akhir
- `js/engine.js` : aturan game (dipakai juga oleh simulasi)
- `tools/simulasi.mjs` : simulasi ribuan permainan, jalankan `node tools/simulasi.mjs 5000`

## Event GA4
`run_start` (mode, kondisi, jurus, sulit, nasib, emas, memori), `run_end` (ending, day, menang, mode, kondisi, jurus, sulit), `share` (jenis, cara, ending), `challenge_open`, `klik_akun`, `klik_episode`, `klik_produk`, `roda_putar`, `kode_tukar` (hasil), `kartu_emas_muncul`, `cerita_bagikan`, `kisah_kirim`, `coba_lagi`, `klik_kode_ajak`.

## Akhir rahasia
- **Penghuni Legendaris:** masukkan kode dari Short, terima Kartu Emas Pak RT (pilihan kiri, atau Jurus Nekat yang berhasil), lalu bertahan sampai gajian.
- **Pertapa Tanggal Tua:** di hari 1-3 tolak semua tawaran makan (minimal 2 tawaran), lalu bertahan sampai gajian.

## Komik Kasus Kos (flipbook)
Alamat: `/komik/` (kos.littlefindsbylia.my.id/komik). Gratis, untuk 13 tahun ke atas. Ditautkan dari game lewat tombol "Baca Kasus Kos" di menu utama dan layar akhir (event GA4 `klik_komik` dengan `dari: menu/akhir`).
- Episode diisi dari Studio Episode, tab ⬆️ Ekspor → **Kirim ke flipbook**. Tidak perlu mengubah kode.
- Data semua episode ada di `komik/data/komik.json`: `volume[]` (no, judul, genre, deskripsi) → `episode[]` (id `v01e01`, no di dalam volume, judul, teaser, tanggal, rev, sampul, `halaman[]` berisi `src` dan `bonus: true` untuk halaman khusus flipbook).
- Gambar per episode di `komik/vol-01/ep-01/` (01.jpg, 02.jpg, …, sampul.jpg kecil untuk daftar).
- Service worker game sengaja tidak menyentuh `/komik/`, jadi episode baru langsung terlihat tanpa menaikkan `VERSI`.
- Event GA4: `komik_buka`, `komik_halaman` (halaman, bonus), `komik_tamat`, `komik_lanjut`, `share` (jenis komik), `klik_akun` dan `klik_main_game` dengan `sumber: komik`.

## v1.3
- Nama pemain ditanya sekali sebelum main pertama (bisa diubah lewat tombol 👤 di menu). Muncul di kisah versi Pak RT dan kartu hasil.
- 👤 juga berisi **Hapus semua data game** (dua kali ketuk). Nama, suara, dan kode yang sudah dipakai tetap.
- Ronde tersimpan otomatis setelah tiap langkah (`kosTanggalTua.run`); menu menampilkan **Lanjutkan permainan**.
- Tombol kembali di HP saat bermain memunculkan "Keluar dari permainan?"; kembali dua kali = keluar ke menu.
- Tombol **📲 Pasang di HP** muncul setelah satu ronde tamat (Android: dialog pasang; iPhone: petunjuk Bagikan → Tambahkan ke Layar Utama). Hilang bila sudah terpasang.
- Komik: rak sampul volume → halaman volume (`#vol-01`) → episode. Sampul volume dari `volume.sampul` di `komik/data/komik.json` (diisi tombol Dorong sampul volume di Studio Episode); tanpa itu memakai sampul episode pertama.
- GA baru: run_lanjut, run_keluar, nama_isi, data_reset, pasang, komik_volume.
