// KARTU MINGGUAN dari episode Kos Tanggal Tua terbaru.
// Tambahkan kartu baru di dalam daftar di bawah. Pakai id mulai 1001, 1002, dst (tidak boleh kembar).
// Setelah menambah kartu: naikkan VERSI di sw.js supaya HP pemain mendapat kartu baru.
//
// Contoh satu kartu (salin, ganti isinya):
// {
//   id: 1001, t: 'dodo', e: 'kaget', l: 'warung', yt: 'hemat',   // t: butagih | dodo | pakirit | tata | pakrt
//   q: 'Kalimat tokoh di kartu.',                                  // e: biasa | senang | marah | kaget | curiga (Pak RT: santai | sinis | kaget)
//   a: { l: 'Pilihan kiri', s: -10, k: 15, n: 2, r: { dodo: 1 }, e: 'senang', h: 'Komentar Pak RT setelah memilih.' },
//   b: { l: 'Pilihan kanan', n: -3, e: 'curiga', h: 'Komentar Pak RT.' },
//   x: { l: 'Jurus Nekat', p: 0.5,                                  // p: peluang berhasil (0 sampai 1)
//     w: { s: 20, e: 'kaget', h: 'Kalau berhasil.' },
//     f: { s: -10, n: -8, e: 'marah', h: 'Kalau gagal.' } } },
//
// s = saldo dalam ribuan rupiah (s: -10 = -Rp10.000), k = Kenyang, n = Nama Baik, r = hubungan dengan tokoh.
// l (latar): teras | dapur | jemuran | kamarmandi | warung | minimarket | gerbang | kamar
// yt (opsional): tema yang memunculkan link YouTube, lihat js/config.js bagian episode.

export const KARTU_TAMBAHAN = [
];
