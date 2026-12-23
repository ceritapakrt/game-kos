// Mesin game murni (tanpa DOM), dipakai di browser dan di simulasi Node.
import { KARTU, AKIBAT, KENANGAN, AKHIR, BUSUR, KONDISI, JURUS, NASIB, KARTU_EMAS } from './data.js';
import { KARTU_EMAS_SHORT, WARGA_KARTU } from './kode.js';

export const ATUR = {
  saldo0: 150, kenyang0: 70, nama0: 50, susut: 14, pulih: 1, maks: 100,
  sultan: 90, tata: 6, anakemas: 5, anakemasNama: 60, nekat: 10, tamuNama: 50,
  hari: 10, perHari: 3, peluangLangka: 0.07, busurPerMain: 2,
  sulit: { saldo0: 100, hari: 14, nekat: 13, sultan: 70 },
};

// Hash string ke 32-bit.
export function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return h1 >>> 0;
}
export function rng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hash(String(seed));
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lempar = (seed, key) => hash(seed + '|' + key) / 4294967296;
export const kartu = (id) => KARTU.find((k) => k.id === id);
export const kondisiHarian = (tanggal) => KONDISI[hash('kondisi|' + tanggal) % KONDISI.length];
export const kondisiById = (id) => KONDISI.find((k) => k.id === id) || null;
export const jurusById = (id) => JURUS.find((j) => j.id === id) || null;
export const nasibById = (id) => NASIB.find((j) => j.id === id) || null;

export const biasa = () => KARTU.filter((k) => !k.akhir && !k.busur && !k.langka && !k.kalender && !k.emas);
// Kartu kalender untuk tanggal 'YYYY-MM-DD' (dicocokkan bulan-hari).
export const kartuKalender = (tanggal) => { const md = String(tanggal || '').slice(5, 10); return md ? KARTU.filter((k) => k.kalender && k.kalender.includes(md)).map((k) => k.id) : []; };
// Tanggal tua beneran: tanggal 25 sampai akhir bulan sedikit lebih berat.
export const TANGGAL_TUA = { id: 'tanggaltua', ikon: '📅', nama: 'Tanggal Tua Beneran', ket: 'Hari ini memang tanggal tua. Semua pengeluaran 10% lebih mahal, perut lebih cepat lapar.', biaya: 1.1, susut: 1 };
export const tanggalTua = (tanggal) => +String(tanggal || '').slice(8, 10) >= 25;

// opsi.hindari: { id: tingkat } kartu yang baru dilihat (1 = dua permainan lalu, 2 = permainan terakhir) didahulukan paling belakang.
// opsi.kalender: id kartu kalender yang wajib masuk di hari 1-4. opsi.emas: sisipkan Kartu Emas Pak RT di hari 3-5.
export function susunDek(seed, hari = ATUR.hari, opsi = {}) {
  const r = rng('dek|' + seed);
  const total = hari * ATUR.perHari;
  const akhir = KARTU.find((k) => k.akhir);
  let pool = biasa();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  if (opsi.hindari) { const h = opsi.hindari; pool = pool.map((k, i) => [k, h[k.id] || 0, i]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map((p) => p[0]); }
  const slot = new Array(total).fill(null);
  slot[total - 1] = akhir;
  const pakai = pool.slice(0, total - 1);
  const terbatas = pakai.filter((k) => k.hari).sort((a, b) => a.hari[1] - b.hari[1]);
  const bebas = pakai.filter((k) => !k.hari);
  for (const k of terbatas) {
    const kos = [];
    for (let i = (k.hari[0] - 1) * 3; i < Math.min(k.hari[1] * 3, total - 1); i++) if (!slot[i]) kos.push(i);
    const i = kos.length ? kos[Math.floor(r() * kos.length)] : slot.indexOf(null);
    slot[i] = k;
  }
  for (const k of bebas) { const i = slot.indexOf(null); if (i >= 0) slot[i] = k; }
  // Awal kisah berantai: beberapa busur per permainan, dimulai di hari 1-4.
  const namaBusur = Object.keys(BUSUR);
  for (let i = namaBusur.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [namaBusur[i], namaBusur[j]] = [namaBusur[j], namaBusur[i]]; }
  const dipakai = new Set();
  for (const b of namaBusur.slice(0, ATUR.busurPerMain)) {
    const k1 = KARTU.find((k) => k.busur === b && k.step === 1);
    let i; do { i = Math.floor(r() * 12); } while (dipakai.has(i) || (slot[i] && slot[i].hari));
    dipakai.add(i); slot[i] = k1;
  }
  // Kartu langka
  for (const k of KARTU.filter((x) => x.langka)) {
    if (r() >= ATUR.peluangLangka) continue;
    let i, coba = 0; do { i = Math.floor(r() * (total - 1)); coba++; } while ((dipakai.has(i) || (slot[i] && slot[i].hari)) && coba < 50);
    if (coba < 50) { dipakai.add(i); slot[i] = k; }
  }
  // Kartu kalender (Natal, tahun baru) di hari 1-4, Kartu Emas di hari 3-5.
  const taruh = (k, dari, sampai) => {
    const kos = [];
    for (let i = dari; i <= Math.min(sampai, total - 2); i++) if (!dipakai.has(i) && !(slot[i] && slot[i].hari)) kos.push(i);
    if (!kos.length) return;
    const i = kos[Math.floor(r() * kos.length)]; dipakai.add(i); slot[i] = k;
  };
  for (const id of opsi.kalender || []) { const k = KARTU.find((x) => x.id === id); if (k) taruh(k, 0, 11); }
  // opsi.emas: true (Kartu Emas pertama, id 900) atau id Kartu Emas Short tertentu (901 dst)
  if (opsi.emas) taruh((typeof opsi.emas === 'number' && (KARTU_EMAS_SHORT.find((k) => k.id === opsi.emas) || KARTU.find((k) => k.emas && k.id === opsi.emas))) || KARTU_EMAS, 6, 14);
  return slot.map((k) => k.id);
}

// Dek dalam link tantangan: id basis 36, dua huruf per kartu.
export const kodeDek = (dek) => dek.map((id) => id.toString(36).padStart(2, '0')).join('');
export function bacaDek(teks, panjang) {
  if (!teks || !/^[0-9a-z]+$/.test(teks) || teks.length !== panjang * 2) return null;
  const ids = teks.match(/../g).map((x) => parseInt(x, 36));
  return ids.every((id) => kartu(id)) && kartu(ids[ids.length - 1]).akhir ? ids : null;
}

// Gabungkan efek kondisi harian dan jurus jadi satu set pengubah.
function gabung(daftar) {
  const m = { awal: { s: 0, k: 0, n: 0, rel: {} }, susut: 0, pulih: 0, biaya: 1, untung: 1, makan: 1, namaMin: 1, namaPlus: 1, pNekat: 0, nekatUntung: 1, rel: {} };
  for (const e of daftar.filter(Boolean)) {
    if (e.awal) { m.awal.s += e.awal.s || 0; m.awal.k += e.awal.k || 0; m.awal.n += e.awal.n || 0; for (const [t, v] of Object.entries(e.awal.rel || {})) m.awal.rel[t] = (m.awal.rel[t] || 0) + v; }
    m.susut += e.susut || 0; m.pulih += e.pulih || 0; m.pNekat += e.pNekat || 0;
    for (const f of ['biaya', 'untung', 'makan', 'namaMin', 'namaPlus', 'nekatUntung']) if (e[f] != null) m[f] *= e[f];
    for (const [t, v] of Object.entries(e.rel || {})) m.rel[t] = (m.rel[t] || 1) * v;
  }
  return m;
}

export function mulai(seed, opsi = {}) {
  const sulit = !!opsi.sulit;
  const hariMaks = sulit ? ATUR.sulit.hari : ATUR.hari;
  const kondisi = opsi.kondisi ? kondisiById(opsi.kondisi) : null;
  const jurus = opsi.jurus ? jurusById(opsi.jurus) : null;
  const nasib = opsi.nasib ? nasibById(opsi.nasib) : null;
  const tua = opsi.tanggal && tanggalTua(opsi.tanggal);
  const mod = gabung([kondisi, jurus && jurus.efek, nasib, tua && TANGGAL_TUA]);
  const kalender = kartuKalender(opsi.tanggal);
  const dek = (opsi.dek && opsi.dek.length === hariMaks * ATUR.perHari) ? opsi.dek.slice()
    : susunDek(seed, hariMaks, { hindari: opsi.hindari, kalender, emas: opsi.emas });
  const st = {
    seed: String(seed), mode: opsi.mode || 'bebas', tantangan: !!opsi.tantangan, sulit, hariMaks,
    kondisi: kondisi ? kondisi.id : null, jurus: jurus ? jurus.id : null, nasib: nasib ? nasib.id : null,
    tanggal: opsi.tanggal || '', tanggalTua: !!tua, memori: opsi.memori || null, mod,
    hari: 0, dek, antre: [], sisip: [],
    log: [], restu: false, tawaranMakan: 0, makanAwal: false, kurang: null,
    saldo: (sulit ? ATUR.sulit.saldo0 : ATUR.saldo0) + mod.awal.s,
    kenyang: Math.min(ATUR.maks, ATUR.kenyang0 + mod.awal.k), nama: Math.min(ATUR.maks, ATUR.nama0 + mod.awal.n),
    rel: { dodo: 0, tata: 0, butagih: 0, pakirit: 0, pakrt: 0 },
    tunda: [], kenangan: {}, hitung: { a: 0, b: 0, x: 0 }, nekatMenang: 0, kasbon: 0,
    busur: {}, tuntas: [], langka: [],
    bonusYT: false, selesai: false, akhir: null, sebab: null, hariAkhir: 0, riwayat: [],
    // Album Warga (v1.4): albumPunya = id kartu warga yang sudah dimiliki, albumTotal = jumlah semua kartu warga.
    // kolektor = album penuh (dari awal, atau lengkap di permainan ini) → bertahan = akhir "Kolektor Warga".
    albumPunya: Array.isArray(opsi.albumPunya) ? opsi.albumPunya.slice() : [], albumTotal: opsi.albumTotal || 0, wargaBaru: null, kolektor: !!opsi.kolektor,
  };
  for (const [t, v] of Object.entries(mod.awal.rel)) st.rel[t] += v;
  if (st.memori && AKIBAT[st.memori]) st.tunda.push({ hari: 2, id: st.memori });
  return st;
}

// Langkah berikutnya: {jenis:'hari'|'kartu'|'akibat'|'akhir', ...}
export function langkah(st) {
  if (st.selesai) return { jenis: 'akhir', akhir: st.akhir };
  if (st.antre.length) {
    const it = st.antre.shift();
    if (it.jenis === 'kartu') return { jenis: 'kartu', kartu: kartu(it.id) };
    return { jenis: 'akibat', id: it.id, akibat: AKIBAT[it.id] };
  }
  if (st.hari >= st.hariMaks) { tutup(st, true); return { jenis: 'akhir', akhir: st.akhir }; }
  st.hari++;
  let susut = 0;
  if (st.hari > 1) {
    susut = Math.max(2, ATUR.susut + st.mod.susut);
    if (st.kenyang - susut <= 0) st.kurang = { k: susut - st.kenyang };
    st.kenyang = Math.max(0, st.kenyang - susut);
    st.nama = Math.max(0, Math.min(ATUR.maks, st.nama + ATUR.pulih + st.mod.pulih));
  }
  const d = st.hari;
  const akibat = st.tunda.filter((t) => t.hari === d).map((t) => ({ jenis: 'akibat', id: t.id }));
  st.tunda = st.tunda.filter((t) => t.hari !== d);
  for (const k of KENANGAN) {
    if (k.hari !== d || st.kenangan[k.id]) continue;
    const v = st.rel[k.tokoh];
    if ((k.min != null && v >= k.min) || (k.max != null && v <= k.max)) { st.kenangan[k.id] = true; akibat.push({ jenis: 'akibat', id: k.id }); }
  }
  const ids = st.dek.slice((d - 1) * 3, d * 3);
  // Lanjutan kisah berantai menggantikan kartu biasa hari ini (kartu akhir tidak diganti).
  const sisipHari = st.sisip.filter((s) => s.hari === d);
  st.sisip = st.sisip.filter((s) => s.hari !== d);
  for (const s of sisipHari) {
    let i = ids.length - 1;
    while (i >= 0 && (kartu(ids[i]).akhir || kartu(ids[i]).busur || kartu(ids[i]).langka || kartu(ids[i]).kalender || kartu(ids[i]).emas)) i--;
    if (i >= 0) ids[i] = s.id; else if (d < st.hariMaks) st.sisip.push({ hari: d + 1, id: s.id });
  }
  st.antre = [...akibat.slice(0, 2), ...ids.map((id) => ({ jenis: 'kartu', id }))];
  let mati = null;
  if (st.kenyang <= 0) { tutup(st, false, 'pingsan'); mati = st.akhir; }
  return { jenis: 'hari', hari: d, susut, mati };
}

const bulat = (v) => Math.round(v * 2) / 2;

function terapkan(st, ef, nekatBerhasil) {
  const m = st.mod;
  let s = ef.s || 0, k = ef.k || 0, n = ef.n || 0;
  if (s < 0) s = bulat(s * m.biaya);
  else if (s > 0) s = bulat(s * m.untung * (nekatBerhasil ? m.nekatUntung : 1));
  if (k > 0) k = Math.round(k * m.makan);
  if (n < 0) n = Math.round(n * m.namaMin); else if (n > 0) n = Math.round(n * m.namaPlus);
  const d = { s, k, n };
  const kurangK = -(st.kenyang + k), kurangN = -(st.nama + n);
  st.saldo += s;
  if (ef.restu) st.restu = true;
  st.kenyang = Math.max(0, Math.min(ATUR.maks, st.kenyang + k));
  st.nama = Math.max(0, Math.min(ATUR.maks, st.nama + n));
  if (ef.r) for (const [t, v] of Object.entries(ef.r)) st.rel[t] = (st.rel[t] || 0) + (v > 0 ? Math.round(v * (m.rel[t] || 1)) : v);
  if (ef.kasbon) st.kasbon += ef.kasbon;
  if (ef.later) for (const l of ef.later) {
    const h = l.at === 'akhir' ? st.hariMaks : l.at != null ? l.at : st.hari + l.d;
    const hari = Math.min(h, st.hariMaks);
    if (hari > st.hari) st.tunda.push({ hari, id: l.id });
    else st.antre.splice(Math.max(0, st.antre.length - 1), 0, { jenis: 'akibat', id: l.id });
  }
  if (st.saldo <= 0) { st.kurang = { s: -st.saldo }; tutup(st, false, 'diusir', 'saldo'); }
  else if (st.kenyang <= 0) { st.kurang = { k: Math.max(0, kurangK) }; tutup(st, false, 'pingsan'); }
  else if (st.nama <= 0) { st.kurang = { n: Math.max(0, kurangN) }; tutup(st, false, 'diusir', 'nama'); }
  return d;
}

function tutup(st, selamat, akhir, sebab) {
  st.selesai = true; st.hariAkhir = st.hari;
  if (!selamat) { st.akhir = akhir; st.sebab = sebab || akhir; return; }
  st.hariAkhir = st.hariMaks + 1;
  const r = st.rel, batasNekat = st.sulit ? ATUR.sulit.nekat : ATUR.nekat, batasSultan = st.sulit ? ATUR.sulit.sultan : ATUR.sultan;
  if (st.kolektor) st.akhir = 'kolektor';
  else if (st.restu) st.akhir = 'legendaris';
  else if (pertapa(st)) st.akhir = 'pertapa';
  else if (st.tantangan && st.nama >= ATUR.tamuNama) st.akhir = 'tamu';
  else if (r.tata >= ATUR.tata) st.akhir = 'tata';
  else if (r.butagih >= ATUR.anakemas && st.nama >= ATUR.anakemasNama) st.akhir = 'anakemas';
  else if (st.hitung.x >= batasNekat) st.akhir = 'nekat';
  else if (st.saldo >= batasSultan) st.akhir = 'sultan';
  else st.akhir = 'paspasan';
}

// Akhir rahasia: di hari 1-3 ada minimal 3 tawaran makan, dan semuanya ditolak.
// Tawaran makan = kartu yang punya pilihan mengenyangkan dan pilihan yang tidak.
export const ATUR_PERTAPA = { hari: 3, tawaran: 2 };
export const pertapa = (st) => st.tawaranMakan >= ATUR_PERTAPA.tawaran && !st.makanAwal;
export const adaMakan = (o) => !!o && ((o.k || 0) > 0 || (o.w && (o.w.k || 0) > 0) || (o.f && (o.f.k || 0) > 0));
export const tawaranMakan = (k) => { const m = ['a', 'b', 'x'].map((c) => adaMakan(k[c])); return m.some(Boolean) && !m.every(Boolean); };

function selesaikan(st, pilihan, key, nekat) {
  if (pilihan.cek) {
    const ok = (st.rel[pilihan.cek.tokoh] || 0) >= pilihan.cek.min;
    return { ef: ok ? pilihan.w : pilihan.f, berhasil: ok };
  }
  if (pilihan.p == null) return { ef: pilihan, berhasil: null };
  const p = Math.max(0.05, Math.min(0.95, pilihan.p + (nekat ? st.mod.pNekat : 0)));
  const berhasil = lempar(st.seed, key) < p;
  return { ef: berhasil ? pilihan.w : pilihan.f, berhasil };
}

// Pemain memilih 'a' | 'b' | 'x' di sebuah kartu.
export function pilih(st, k, kunci) {
  const pilihan = k[kunci];
  st.hitung[kunci]++;
  if (k.langka && !st.langka.includes(k.id)) st.langka.push(k.id);
  const { ef, berhasil } = selesaikan(st, pilihan, `${k.id}:${kunci}:${st.hari}`, kunci === 'x');
  if (kunci === 'x' && berhasil !== false) st.nekatMenang++;
  // Kisah berantai: lanjut ke langkah berikutnya atau tuntas.
  if (k.busur) {
    if (ef.tuntas) { if (!st.tuntas.includes(k.busur)) st.tuntas.push(k.busur); }
    else if (ef.lanjut) {
      const nx = KARTU.find((c) => c.busur === k.busur && c.step === k.step + 1);
      const h = st.hari + ef.lanjut;
      if (nx && h <= st.hariMaks) { st.sisip.push({ hari: h, id: nx.id }); st.busur[k.busur] = k.step + 1; }
    }
  }
  // Kartu Emas: kartu warga masuk album saat kartunya dimainkan (pilihan apa pun)
  if (k.emas && WARGA_KARTU[k.id]) {
    const w = WARGA_KARTU[k.id]; if (!st.albumPunya) st.albumPunya = [];
    // kartu warga dari kode Short baru tidak ikut dihitung untuk akhir Kolektor Warga (syaratnya tetap tujuh warga awal)
    if (k.bersama) st.wargaBaru = w;
    else if (!st.albumPunya.includes(w)) { st.albumPunya.push(w); st.wargaBaru = w; if (st.albumTotal && st.albumPunya.length >= st.albumTotal) st.kolektor = true; }
  }
  const sebelum = { s: st.saldo, k: st.kenyang, n: st.nama };
  if (st.hari <= ATUR_PERTAPA.hari && tawaranMakan(k)) {
    st.tawaranMakan++;
    if ((ef.k || 0) > 0) st.makanAwal = true;
  }
  const d = terapkan(st, ef, kunci === 'x' && berhasil === true);
  st.riwayat.push(`${k.id}${kunci}${berhasil === null ? '' : berhasil ? '+' : '-'}`);
  st.log.push({ hari: st.hari, id: k.id, kunci, berhasil, d, sebelum, h: ef.h });
  return { d, berhasil, h: ef.h, e: ef.e || k.e, t: k.t, l: k.l, lanjut: !!(k.busur && ef.lanjut), tuntas: !!(k.busur && ef.tuntas) };
}

export function jalankanAkibat(st, id) {
  const a = AKIBAT[id];
  const { ef, berhasil } = selesaikan(st, a, `ak:${id}:${st.hari}`, false);
  const sebelum = { s: st.saldo, k: st.kenyang, n: st.nama };
  const d = terapkan(st, ef, false);
  st.log.push({ hari: st.hari, akibat: id, berhasil, d, sebelum, h: ef.h });
  return { d, berhasil, h: ef.h, e: ef.e || a.e, t: a.t, l: a.l };
}

export function bonusYoutube(st) {
  if (st.bonusYT || st.selesai) return null;
  st.bonusYT = true;
  return terapkan(st, { s: 5 }, false);
}

// Julukan dari gaya main, untuk kartu hasil.
export function julukan(st) {
  const h = st.hitung, tot = h.a + h.b + h.x || 1, r = st.rel;
  if (st.akhir === 'kolektor') return 'Sahabat Seluruh Gang';
  if (st.akhir === 'legendaris') return 'Murid Kesayangan Pak RT';
  if (st.akhir === 'pertapa') return 'Pertapa Sakti Kamar 3';
  if (st.akhir === 'pingsan') return 'Perut Karet Gagal';
  if (st.akhir === 'diusir' && st.sebab === 'nama') return 'Musuh Satu Kos';
  if (st.akhir === 'diusir') return 'Korban Tanggal Tua';
  if (st.sulit) return 'Legenda Akhir Bulan';
  if (h.x / tot >= 0.4) return 'Raja Nekat';
  if (st.tuntas.length >= 2) return 'Tokoh Utama Kos';
  if (st.kasbon >= 2) return 'Korban Kasbon';
  if (r.butagih >= 5) return 'Anak Emas Bu Tagih';
  if (r.tata >= 5) return 'Bucin Tata';
  if (r.dodo >= 4) return 'Sobat Kental Dodo';
  if (r.pakrt >= 3) return 'Budak Kucing';
  if (st.saldo >= 100) return 'Sultan Pelit';
  if (st.kenyang <= 20) return 'Ahli Puasa Dadakan';
  if (h.b / tot >= 0.5) return 'Ahli Ngeles';
  if (st.nama >= 75) return 'Penghuni Teladan';
  return 'Pejuang Gajian';
}

export const skor = (st) => st.hariAkhir * 1e6 + Math.max(0, st.saldo) * 1000 + st.kenyang + st.nama;
export const AKHIR_DATA = AKHIR;
