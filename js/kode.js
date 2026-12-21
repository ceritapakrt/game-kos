// KODE RAHASIA PER SHORT (v1.4). Satu kode per Short Kos Tanggal Tua, berlaku selamanya.
// Tiap kode membuka SATU Kartu Emas sesuai cerita Short-nya (muncul di hari 3-5 Main Bebas / Akhir Bulan Kering),
// dan saat kartu itu dimainkan, satu kartu warga masuk ke Album Warga (sekali per permainan, karena hanya satu
// Kartu Emas per permainan). Album penuh = akhir rahasia "Kolektor Warga Gang Kenanga".
// Daftar ini SAMA dengan daftar di Studio Kos (azd-aamt, src/kos/data.js KODE_GAME). Setelah menambah kode:
// naikkan VERSI di sw.js. Kode AMPLOP tetap memakai Kartu Emas lama "Pak RT Turun Tangan" (id 900).
export const KODE_SHORT = [
  { kode: 'AMPLOP', kartu: 900, short: 'Bu Tagih dan kertas tanpa nama',
    warga: { id: 'butagih', ikon: '🧾', nama: 'Bu Tagih', gelar: 'Penagih Paling Rajin Se-Gang', teks: 'Menagih dengan suara lantang, menolong dengan diam-diam.' } },
  { kode: 'PARKIR', kartu: 901, short: 'Parkir Dodo yang tidak pernah ditagih',
    warga: { id: 'pakparkir', ikon: '🅿️', nama: 'Pak Parkir', gelar: 'Muncul Saat Kamu Mau Pulang', teks: 'Tidak pernah terlihat saat kamu datang, selalu ada saat kamu pergi.' } },
  { kode: 'RAMAI', kartu: 902, short: 'Konter tutup tiap Sabtu, gang malah ramai',
    warga: { id: 'bangkonter', ikon: '📱', nama: 'Bang Konter', gelar: 'Penjaga Sinyal Gang Kenanga', teks: 'Tutup tiap Sabtu, tapi gang justru paling ramai di hari itu.' } },
  { kode: 'KERUPUK', kartu: 903, short: 'Mbah Kapan pasang tenda hajatan',
    warga: { id: 'mbahkapan', ikon: '🍘', nama: 'Mbah Kapan', gelar: 'Penjaga Kaleng Kerupuk', teks: 'Tinggal sendiri, tapi tendanya selalu muat untuk satu gang.' } },
  { kode: 'SENTER', kartu: 904, short: 'Pak Hansip menyorot jalan kosong',
    warga: { id: 'pakhansip', ikon: '🔦', nama: 'Pak Hansip', gelar: 'Penyorot Jalan Kosong', teks: 'Senternya menyorot yang tidak kamu lihat, sampai kamu ikut melihatnya.' } },
  { kode: 'PUTARBALIK', kartu: 905, short: 'Salah jalan, warga yang dimarahi',
    warga: { id: 'lawanarah', ikon: '🛵', nama: 'Si Lawan Arah', gelar: 'Pengendara Paling Percaya Diri', teks: 'Salah arah, tapi yakinnya melebihi rambu.' } },
];

const restu = (o) => ({ ...o, restu: true });
// Kartu Emas per Short (id 901-905). Memilih A, atau Jurus Nekat yang berhasil, memberi restu Pak RT
// (bertahan sampai gajian = akhir "Penghuni Legendaris"), sama seperti Kartu Emas pertama.
export const KARTU_EMAS_SHORT = [
  { id: 901, emas: true, warga: 'pakparkir', t: 'dodo', e: 'kaget', l: 'minimarket',
    q: 'Tukang parkir minimarket muncul tepat saat kamu mau pulang. "Mas anak kos depan, ya? Mau bantu jaga parkiran sampai magrib? Upahnya lumayan."',
    a: restu({ l: 'Bantu jaga parkiran', s: 35, n: 6, r: { dodo: 1, pakrt: 2 }, e: 'senang', h: 'Kamu meniup peluit sampai magrib. Uangnya cukup untuk tiga hari. Dari atap minimarket, aku mengangguk.' }),
    b: { l: 'Bayar Rp2.000 lalu kabur', s: -2, n: 2, e: 'biasa', h: 'Kamu membayar dan pergi. Tukang parkirnya menghilang lagi. Misteri parkir tetap misteri.' },
    x: { l: 'Tanya rahasia parkir gratis Dodo', p: 0.6,
      w: restu({ s: 45, r: { dodo: 2, pakrt: 2 }, e: 'senang', h: 'Dia tertawa dan bercerita. Kamu pulang membawa rahasia, dan amplop kecil dariku. Jangan bilang Dodo.' }),
      f: { n: -4, r: { dodo: -1 }, e: 'curiga', h: 'Dia pura-pura tidak dengar, lalu menghilang di balik pohon. Dodo menatapmu curiga seharian.' } } },
  { id: 902, emas: true, warga: 'bangkonter', t: 'tata', e: 'senang', l: 'gerbang',
    q: 'Konter tutup lagi, tapi gang malah ramai. Ada layar putih dibentang di depan pos ronda. Tata menyodorkan tikar: "Duduk sini, filmnya mau mulai."',
    a: restu({ l: 'Ikut nonton bareng warga', k: 25, n: 8, r: { tata: 2, pakrt: 2 }, e: 'senang', h: 'Ada kacang rebus, ada teh manis, ada tawa satu gang. Kenyangmu naik, dan aku duduk di pangkuanmu. Itu restu.' }),
    b: { l: 'Tidur, besok harus hemat', k: 4, e: 'biasa', h: 'Kamu tidur ditemani suara tawa dari luar. Hemat, tapi sepi.' },
    x: { l: 'Jualan kopi sachet ke penonton', p: 0.6,
      w: restu({ s: 45, n: 4, r: { tata: 1, pakrt: 2 }, e: 'kaget', h: 'Termosmu habis sebelum film selesai. Kamu pengusaha sekarang. Aku minta bagian, tapi kuberi restu dulu.' }),
      f: { s: -10, n: -3, e: 'marah', h: 'Kopinya kemanisan. Penonton protes. Modal Rp10.000 menguap bersama asap termos.' } } },
  { id: 903, emas: true, warga: 'mbahkapan', t: 'butagih', e: 'senang', l: 'warung',
    q: 'Mbah Kapan membagikan kerupuk dari kaleng besar. "Buat anak kos yang paling sering menolong," katanya sambil melirikmu, lalu melirik kursi-kursi tenda.',
    a: restu({ l: 'Terima, lalu bantu angkat kursi', k: 30, n: 8, r: { butagih: 1, pakrt: 2 }, e: 'senang', h: 'Kamu mengangkat dua puluh kursi dan pulang membawa sekantong kerupuk. Kenyang untuk berhari-hari. Aku bangga.' }),
    b: { l: 'Tolak halus, takut merepotkan', n: 3, e: 'biasa', h: 'Mbah Kapan tersenyum. Kerupuknya diberikan ke Dodo. Dodo menang lagi.' },
    x: { l: 'Minta resep kerupuk untuk dijual', p: 0.55,
      w: restu({ s: 35, k: 12, r: { pakrt: 2 }, e: 'kaget', h: 'Mbah Kapan memberi resep dan satu kaleng modal. Kamu calon juragan kerupuk. Aku jadi pencicip resmi.' }),
      f: { n: -3, e: 'kaget', h: 'Mbah Kapan pura-pura tidak dengar. Resep keluarga tidak dijual ke anak kos.' } } },
  { id: 904, emas: true, warga: 'pakhansip', t: 'pakrt', e: 'sinis', l: 'gerbang',
    q: 'Pak Hansip menyorotkan senter ke jalan kosong, lalu ke wajahmu. "Kamu yang sering pulang malam, kan? Mau ikut ronda? Ada nasi bungkus."',
    a: restu({ l: 'Ikut ronda semalam', s: 15, k: 15, n: 10, r: { pakrt: 3 }, e: 'santai', h: 'Kamu ronda sampai subuh. Nasi bungkus, uang lelah, dan nama baik. Aku ikut ronda juga. Aku kucing ronda.' }),
    b: { l: 'Langsung masuk kamar', n: -1, e: 'sinis', h: 'Kamu masuk kamar. Senternya menyorot pintumu sebentar. Rasanya seperti dinilai.' },
    x: { l: 'Pinjam senter, cari uang jatuh', p: 0.5,
      w: restu({ s: 55, r: { pakrt: 2 }, e: 'kaget', h: 'Di selokan ada lembaran yang terselip. Pak Hansip bilang itu rezeki penghuni yang rajin. Aku bilang itu uangku. Ambil saja.' }),
      f: { n: -5, e: 'sinis', h: 'Kamu menyorot selokan sejam. Yang ketemu cuma sandal Dodo. Pak Hansip menatapmu lama.' } } },
  { id: 905, emas: true, warga: 'lawanarah', t: 'butagih', e: 'marah', l: 'gerbang',
    q: 'Ada motor lawan arah masuk gang, tapi yang kena omel justru warga. Bu Tagih menunjukmu: "Kamu tadi lihat! Siapa yang salah?"',
    a: restu({ l: 'Jelaskan pelan-pelan dan sopan', s: 20, n: 10, r: { butagih: 2, pakrt: 2 }, e: 'senang', h: 'Kamu menjelaskan tanpa memihak. Ributnya reda. Bu Tagih menghapus satu baris utangmu. Aku mencatat namamu di buku restu.' }),
    b: { l: 'Diam, cari aman', n: -2, e: 'curiga', h: 'Kamu pura-pura sibuk dengan sandal. Bu Tagih mencatat diammu. Bu Tagih mencatat semuanya.' },
    x: { l: 'Jadi tukang atur jalan dadakan', p: 0.6,
      w: restu({ s: 35, n: 6, r: { butagih: 1, pakrt: 2 }, e: 'kaget', h: 'Kamu mengatur jalan seperti polisi. Semua motor menurut, termasuk yang lawan arah. Warga memberi tip.' }),
      f: { n: -6, r: { butagih: -1 }, e: 'marah', h: 'Peluitmu bikin dua motor bingung dan satu gerobak putar balik. Sekarang kamu yang dimarahi.' } } },
];
// Kartu Emas pertama (900) memberi kartu warga Bu Tagih.
export const WARGA_KARTU = Object.fromEntries(KODE_SHORT.map((x) => [x.kartu, x.warga.id]));
export const dataKode = (kode) => KODE_SHORT.find((x) => x.kode === kode) || null;
