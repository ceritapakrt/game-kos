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
  // Link Short YouTube terbaru untuk tombol "Kirim kisahku ke Pak RT" dan pengingat kode rahasia.
  // Kosong = membuka kanal YouTube Kos Tanggal Tua.
  shortTerbaru: '',
  // KODE RAHASIA PAK RT: satu kode per Short. Pemain mengetik kode ini di menu game,
  // lalu dapat Kartu Emas "Pak RT Turun Tangan" di permainan berikutnya dan bisa membuka akhir "Penghuni Legendaris".
  // Cara menambah: salin satu baris, ganti tulisan dalam tanda kutip dengan kode baru (huruf/angka, tanpa spasi).
  // Kode yang diawali "ISI-" diabaikan (contoh saja). Huruf besar/kecil tidak berpengaruh.
  // Setelah mengubah file ini: naikkan VERSI di sw.js.
  kodeRahasia: [
    'ISI-KODE-SHORT-1', // GANTI dengan kode yang Bapak tulis di komentar sematan Short 1
  ],
  // ID pengukuran Google Analytics 4 (contoh 'G-ABC123XYZ'). Kosong = tidak ada yang dimuat.
  ga4: 'G-61YCQXQT6C',
  situs: 'https://kos.littlefindsbylia.my.id',
  handle: '@littlefindsbylia',
};
