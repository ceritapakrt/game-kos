// Pengaturan yang bisa Bapak isi sendiri. Kosongkan ('') kalau belum ada; tombolnya otomatis disembunyikan.
export const CONFIG = {
  akun: {
    instagram: 'https://www.instagram.com/littlefindsbylia',
    tiktok: 'https://www.tiktok.com/@littlefindsbyliaa',
    youtube: 'https://www.youtube.com/@kostanggaltua', // kanal YouTube "Kos Tanggal Tua"
    facebook: 'https://www.facebook.com/ceritapakrt', // Halaman Facebook "Cerita Pak RT"
  },
  // Link video YouTube per tema kartu. Kosong = memakai link kanal YouTube di atas.
  episode: {
    listrik: '', // kartu patungan listrik
    makan: '', // kartu traktir nasi padang
    hemat: '', // kartu mi promo dan kasbon warung
    gajian: '', // kartu malam terakhir sebelum gajian
  },
  // Satu produk yang tampil hanya di layar akhir. Kosongkan url = tidak tampil.
  // Isi dengan link satu produk (bukan link toko lynk.id utuh).
  produk: {
    url: '',
    teks: 'Mau jurus hemat beneran? Coba Tantangan Hemat 30 Hari',
  },
  // Laman utama, tampil di menu dan di kotak ikuti pada layar akhir. Kosongkan untuk menyembunyikannya.
  laman: 'https://littlefindsbylia.my.id/?utm_source=sampai_gajian&utm_medium=game',
  // Tombol "Traktir Pak RT" (Trakteer), hanya di layar akhir. Kosongkan untuk menyembunyikannya.
  traktir: 'https://trakteer.id/littlefindsbylia',
  // Link Short YouTube terbaru untuk tombol "Kirim kisahku ke Pak RT" dan pengingat kode rahasia.
  // Kosong = membuka kanal YouTube Kos Tanggal Tua.
  shortTerbaru: '',
  // KODE RAHASIA PAK RT: daftar kode per Short sekarang ada di js/kode.js (tiap kode punya Kartu Emas dan kartu warga
  // sendiri, sama dengan daftar di Studio Kos). Baris di bawah hanya untuk kode tambahan darurat: kode di sini
  // membuka Kartu Emas "Pak RT Turun Tangan" tanpa kartu warga. Huruf besar/kecil tidak berpengaruh.
  // Setelah mengubah file ini: naikkan VERSI di sw.js.
  kodeRahasia: [],
  // Hadiah silang: setelah lolos sampai gajian, pemain mendapat kode untuk game "Mampir Dulu!".
  // Baru ditampilkan mulai tanggal rilisnya. Kosongkan url untuk mematikannya.
  silang: { nama: 'Mampir Dulu!', url: 'https://warkop.littlefindsbylia.my.id/', kode: 'ANAKKOSLOLOS', mulai: '2026-12-26' },
  // ID pengukuran Google Analytics 4 (contoh 'G-ABC123XYZ'). Kosong = tidak ada yang dimuat.
  ga4: 'G-61YCQXQT6C',
  situs: 'https://kos.littlefindsbylia.my.id',
  handle: '@littlefindsbylia',
};
