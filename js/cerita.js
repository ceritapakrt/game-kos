// "Cerita hidupmu versi Pak RT": ringkasan 10 hari pemain dari pilihannya sendiri, dengan gaya narator Pak RT.
import { KARTU, AKIBAT, TOKOH, AKHIR } from './data.js';

const rp = (ribu) => 'Rp' + Math.round(Math.abs(ribu) * 1000).toLocaleString('id-ID');
const TEMPAT = { teras: 'di teras', dapur: 'di dapur', jemuran: 'di jemuran', kamarmandi: 'di depan kamar mandi', warung: 'di warung', minimarket: 'di minimarket', gerbang: 'di gerbang', kamar: 'di kamar' };
const kartuId = (id) => KARTU.find((k) => k.id === id);
const pilihAcak = (arr, kunci) => arr[kunci % arr.length];

function siapa(t) { return t === 'pakrt' ? 'aku' : TOKOH[t].nama; }
function pembuka(k, i) {
  const s = siapa(k.t), tempat = TEMPAT[k.l] || '';
  if (k.t === 'pakrt') return pilihAcak([`${tempat}, aku menghampirimu`, `aku datang membawa urusan ${tempat}`], i);
  return pilihAcak([`${tempat}, ${s} menghampirimu`, `${s} datang membawa urusan ${tempat}`, `${s} mencegatmu ${tempat}`], i);
}

const SINDIR = {
  boros: ['Dompetmu masih trauma.', 'Aku mendengar dompetmu menangis.', 'Uang itu tidak akan kembali. Seperti mantan.'],
  borosTata: ['Romantis, tapi bodoh.', 'Cinta memang mahal. Tanya dompetmu.'],
  nekatOk: ['Aku masih tidak percaya.', 'Semesta sedang lengah.', 'Jangan biasakan.'],
  nekatGagal: ['Tentu saja.', 'Aku tertawa sampai jatuh dari atap.', 'Penghuni kos masih membicarakannya.'],
  makan: ['Perutmu berterima kasih. Kepalamu belum tentu.', 'Akhirnya kamu makan seperti manusia.'],
  malu: ['Penghuni kos mencatatnya.', 'Bu Tagih menulisnya di buku merah.', 'Grup kos ramai malam itu.'],
  untung: ['Uang masuk. Aku curiga dari mana.', 'Bisnis gelapmu berjalan lancar.'],
};

function kalimat(e, i) {
  const k = kartuId(e.id); if (!k) return null;
  const opsi = k[e.kunci], label = opsi && opsi.l ? `"${opsi.l.replace(/"/g, "'")}"` : 'sesuatu';
  const awal = `Hari ${e.hari} ${pembuka(k, i)}. Kamu ${e.kunci === 'x' ? 'nekat memilih' : 'memilih'} ${label}`;
  if (e.kunci === 'x' && e.berhasil != null) {
    const ok = e.berhasil;
    const akibat = e.d.s > 0 ? (ok ? `Berhasil, ${rp(e.d.s)} masuk.` : `Gagal, tapi entah kenapa ${rp(e.d.s)} masuk.`)
      : e.d.s < 0 ? (ok ? `Berhasil, walau ${rp(e.d.s)} tetap melayang.` : `Gagal, dan ${rp(e.d.s)} melayang.`)
      : e.d.n < 0 ? (ok ? `Berhasil, tapi nama baikmu turun ${Math.abs(e.d.n)}.` : `Gagal, dan nama baikmu turun ${Math.abs(e.d.n)}.`)
      : e.d.k > 0 ? (ok ? 'Berhasil, dan perutmu kenyang.' : 'Gagal, tapi perutmu tetap terisi.') : ok ? 'Berhasil.' : 'Gagal.';
    return `${awal}. ${akibat} ${pilihAcak(ok ? SINDIR.nekatOk : SINDIR.nekatGagal, i)}`;
  }
  if (e.d.s < 0) {
    const tipis = e.sebelum.s < 60 ? `, padahal saldo tinggal ${rp(e.sebelum.s)}` : '';
    const sindir = k.t === 'tata' ? SINDIR.borosTata : SINDIR.boros;
    return `${awal} dan ${rp(e.d.s)} melayang${tipis}. ${pilihAcak(sindir, i)}`;
  }
  if (e.d.s > 0) return `${awal} dan dapat ${rp(e.d.s)}. ${pilihAcak(SINDIR.untung, i)}`;
  if (e.d.n < 0) return `${awal}. Nama baikmu turun ${Math.abs(e.d.n)}. ${pilihAcak(SINDIR.malu, i)}`;
  if (e.d.k > 0) return `${awal}. ${pilihAcak(SINDIR.makan, i)}`;
  return `${awal}. Aku menyaksikannya tanpa berkomentar. Itu sudah komentar.`;
}

// Pilih 3-4 momen paling berkesan, urut menurut hari.
function momen(st) {
  const kartuLog = st.log.filter((e) => e.id != null && kartuId(e.id));
  const dipilih = new Map();
  const ambil = (e, alasan) => { if (e && !dipilih.has(e)) dipilih.set(e, alasan); };
  const emas = kartuLog.find((e) => kartuId(e.id).emas); ambil(emas, 'emas');
  ambil([...kartuLog].sort((p, q) => p.d.s - q.d.s)[0], 'boros');
  ambil(kartuLog.filter((e) => e.kunci === 'x').sort((p, q) => Math.abs(q.d.s) + Math.abs(q.d.n) - Math.abs(p.d.s) - Math.abs(p.d.n))[0], 'nekat');
  ambil([...kartuLog].sort((p, q) => p.d.n - q.d.n)[0], 'malu');
  ambil([...kartuLog].sort((p, q) => q.d.s - p.d.s)[0], 'untung');
  ambil([...kartuLog].sort((p, q) => q.d.k - p.d.k)[0], 'makan');
  let nekat = 0;
  const hasil = [...dipilih.keys()].filter((e) => e.kunci !== 'x' || ++nekat <= 2 || kartuId(e.id).emas);
  // Lengkapi sampai 3 momen dengan pilihan biasa yang paling berdampak.
  const besar = (e) => Math.abs(e.d.s) * 1.5 + Math.abs(e.d.n) + Math.abs(e.d.k) * 0.8;
  for (const e of kartuLog.filter((x) => x.kunci !== 'x' && !hasil.includes(x)).sort((p, q) => besar(q) - besar(p))) { if (hasil.length >= 3) break; if (besar(e) > 0) hasil.push(e); }
  return hasil.slice(0, 4).sort((p, q) => st.log.indexOf(p) - st.log.indexOf(q));
}

const PENUTUP = {
  pingsan: 'Kesimpulanku: kamu tidak kehabisan uang. Kamu kehabisan nasi. Itu beda.',
  diusirsaldo: 'Kesimpulanku: dompetmu menyerah lebih dulu darimu. Dompet yang bijak.',
  diusirnama: 'Kesimpulanku: uangmu masih ada, temanmu yang habis.',
  paspasan: 'Kesimpulanku: tidak heroik, tidak memalukan. Seperti nasi tanpa lauk. Mengenyangkan.',
  sultan: 'Kesimpulanku: kamu pelit, dan pelit itu menyelamatkanmu. Aku menghormatinya.',
  tata: 'Kesimpulanku: kamu datang untuk bertahan hidup, pulang membawa pacar. Efisien.',
  anakemas: 'Kesimpulanku: kamu menjilat Bu Tagih dengan sangat profesional. Aku iri.',
  nekat: 'Kesimpulanku: kamu bertahan dengan cara yang seharusnya tidak berhasil. Jangan diulangi. Kamu akan mengulanginya.',
  tamu: 'Kesimpulanku: datang karena ditantang, bertahan karena keras kepala. Selamat datang.',
  legendaris: 'Kesimpulanku: kamu bertahan dengan restuku. Jangan sombong. Aku bisa mencabutnya kapan saja.',
  kolektor: 'Kesimpulanku: kamu kenal semua warga gang ini. Bahkan aku belum. Aku kucing, aku malas.',
  pertapa: 'Kesimpulanku: tiga hari tanpa makan lalu bertahan sampai gajian. Aku tidak tahu harus kagum atau khawatir.',
};

export function nilaiPakRT(st) {
  const menang = st.hariAkhir > st.hariMaks;
  let v = menang ? 6 : Math.max(1, Math.round(5 * st.hariAkhir / st.hariMaks));
  if (menang && st.saldo >= 60) v++;
  if (menang && st.nama >= 60) v++;
  if (st.tuntas.length) v++;
  if (['legendaris', 'pertapa', 'kolektor'].includes(st.akhir)) v = 10;
  return Math.min(10, v);
}

export function buatCerita(st, nama = '') {
  const menang = st.hariAkhir > st.hariMaks;
  const lama = menang ? `${st.hariMaks} hari` : `${st.hariAkhir} hari`;
  const sapa = nama ? `${nama}, ini` : 'Ini';
  const buka = menang ? `${sapa} kisah ${lama}mu di kos, versi aku. Aku bercerita jujur. Maaf.` : `${sapa} kisahmu di kos. Cuma ${lama}. Singkat, seperti saldomu.`;
  const baris = momen(st).map((e, i) => (kartuId(e.id).emas ? `Hari ${e.hari} ${e.id === 900 ? 'aku turun tangan sendiri' : 'cerita dari Short-ku mampir ke kosmu'}. Kamu memilih "${kartuId(e.id)[e.kunci].l}". ${e.kunci === 'b' ? 'Harga dirimu tinggi. Aku mencatatnya.' : 'Jangan bilang siapa-siapa.'}` : kalimat(e, i + st.hari))).filter(Boolean);
  const kunciTutup = st.akhir === 'diusir' ? 'diusir' + (st.sebab === 'nama' ? 'nama' : 'saldo') : st.akhir;
  const tutup = PENUTUP[kunciTutup] || 'Kesimpulanku: kamu masih hidup. Itu cukup.';
  return { judul: nama ? `Kisah ${nama} versi Pak RT` : 'Kisahmu versi Pak RT', buka, baris, tutup, nilai: nilaiPakRT(st), akhir: AKHIR[st.akhir] ? AKHIR[st.akhir].judul : '' };
}

// Teks polos untuk disalin (kolom komentar YouTube tidak suka link, jadi tidak ada link).
export function teksCerita(c) {
  return [`${c.judul} (${c.akhir})`, '', c.buka, ...c.baris.map((b) => '• ' + b), '', c.tutup, `Nilai dari Pak RT: ${c.nilai}/10`, '', '#KosTanggalTua #BertahanSampaiGajian'].join('\n');
}
