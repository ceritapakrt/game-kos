// Mesin game murni (tanpa DOM), dipakai di browser dan di simulasi Node.
import { KARTU, AKIBAT, KENANGAN, AKHIR } from './data.js';

export const ATUR = {
  saldo0: 150, kenyang0: 70, nama0: 55, susut: 11, pulih: 2, maks: 100,
  sultan: 90, tata: 6, anakemas: 5, anakemasNama: 60, nekat: 10, tamuNama: 50,
  hari: 10, perHari: 3,
};

// Hash string ke 32-bit (cyrb53 dipersingkat).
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

export function susunDek(seed) {
  const r = rng('dek|' + seed);
  const total = ATUR.hari * ATUR.perHari; // 30
  const akhir = KARTU.find((k) => k.akhir);
  const pool = KARTU.filter((k) => !k.akhir);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const slot = new Array(total).fill(null);
  slot[total - 1] = akhir;
  const pakai = pool.slice(0, total - 1);
  // Kartu dengan batas hari ditempatkan dulu.
  const terbatas = pakai.filter((k) => k.hari).sort((a, b) => a.hari[1] - b.hari[1]);
  const bebas = pakai.filter((k) => !k.hari);
  for (const k of terbatas) {
    const kos = [];
    for (let i = (k.hari[0] - 1) * 3; i < Math.min(k.hari[1] * 3, total - 1); i++) if (!slot[i]) kos.push(i);
    const i = kos.length ? kos[Math.floor(r() * kos.length)] : slot.indexOf(null);
    slot[i] = k;
  }
  for (const k of bebas) slot[slot.indexOf(null)] = k;
  return slot.map((k) => k.id);
}

export function mulai(seed, opsi = {}) {
  return {
    seed: String(seed), mode: opsi.mode || 'bebas', tantangan: !!opsi.tantangan,
    hari: 0, dek: susunDek(seed), pos: 0, antre: [],
    saldo: ATUR.saldo0, kenyang: ATUR.kenyang0, nama: ATUR.nama0,
    rel: { dodo: 0, tata: 0, butagih: 0, pakirit: 0, pakrt: 0 },
    tunda: [], kenangan: {}, hitung: { a: 0, b: 0, x: 0 }, nekatMenang: 0, kasbon: 0,
    bonusYT: false, selesai: false, akhir: null, sebab: null, hariAkhir: 0, riwayat: [],
  };
}

export const kartu = (id) => KARTU.find((k) => k.id === id);

// Langkah berikutnya: {jenis:'hari'|'kartu'|'akibat'|'akhir', ...}
export function langkah(st) {
  if (st.selesai) return { jenis: 'akhir', akhir: st.akhir };
  if (st.antre.length) {
    const it = st.antre.shift();
    if (it.jenis === 'kartu') return { jenis: 'kartu', kartu: kartu(it.id) };
    return { jenis: 'akibat', id: it.id, akibat: AKIBAT[it.id] };
  }
  if (st.hari >= ATUR.hari) { tutup(st, true); return { jenis: 'akhir', akhir: st.akhir }; }
  // Hari baru
  st.hari++;
  let susut = 0;
  if (st.hari > 1) { susut = ATUR.susut; st.kenyang = Math.max(0, st.kenyang - susut); st.nama = Math.min(ATUR.maks, st.nama + ATUR.pulih); }
  const d = st.hari;
  const akibat = st.tunda.filter((t) => t.hari === d).map((t) => ({ jenis: 'akibat', id: t.id }));
  st.tunda = st.tunda.filter((t) => t.hari !== d);
  for (const k of KENANGAN) {
    if (k.hari !== d || st.kenangan[k.id]) continue;
    const v = st.rel[k.tokoh];
    if ((k.min != null && v >= k.min) || (k.max != null && v <= k.max)) {
      st.kenangan[k.id] = true; akibat.push({ jenis: 'akibat', id: k.id });
    }
  }
  const kartuHari = st.dek.slice((d - 1) * 3, d * 3).map((id) => ({ jenis: 'kartu', id }));
  st.antre = [...akibat.slice(0, 2), ...kartuHari];
  let mati = null;
  if (st.kenyang <= 0) { tutup(st, false, 'pingsan'); mati = st.akhir; }
  return { jenis: 'hari', hari: d, susut, mati };
}

function terapkan(st, ef, sumber) {
  const d = { s: ef.s || 0, k: ef.k || 0, n: ef.n || 0 };
  st.saldo += d.s;
  st.kenyang = Math.max(0, Math.min(ATUR.maks, st.kenyang + d.k));
  st.nama = Math.max(0, Math.min(ATUR.maks, st.nama + d.n));
  if (ef.r) for (const [t, v] of Object.entries(ef.r)) st.rel[t] = (st.rel[t] || 0) + v;
  if (ef.kasbon) st.kasbon += ef.kasbon;
  if (ef.later) for (const l of ef.later) {
    const h = l.at != null ? l.at : st.hari + l.d;
    const hari = Math.min(h, ATUR.hari);
    if (hari > st.hari) st.tunda.push({ hari, id: l.id });
    else st.antre.splice(Math.max(0, st.antre.length - 1), 0, { jenis: 'akibat', id: l.id });
  }
  if (st.saldo <= 0) tutup(st, false, 'diusir', 'saldo');
  else if (st.kenyang <= 0) tutup(st, false, 'pingsan');
  else if (st.nama <= 0) tutup(st, false, 'diusir', 'nama');
  return d;
}

function tutup(st, selamat, akhir, sebab) {
  st.selesai = true; st.hariAkhir = st.hari;
  if (!selamat) { st.akhir = akhir; st.sebab = sebab || akhir; return; }
  st.hariAkhir = ATUR.hari + 1;
  const r = st.rel;
  if (st.tantangan && st.nama >= ATUR.tamuNama) st.akhir = 'tamu';
  else if (r.tata >= ATUR.tata) st.akhir = 'tata';
  else if (r.butagih >= ATUR.anakemas && st.nama >= ATUR.anakemasNama) st.akhir = 'anakemas';
  else if (st.hitung.x >= ATUR.nekat) st.akhir = 'nekat';
  else if (st.saldo >= ATUR.sultan) st.akhir = 'sultan';
  else st.akhir = 'paspasan';
}

function selesaikan(st, pilihan, key) {
  let ef = pilihan, berhasil = null;
  if (pilihan.p != null) {
    berhasil = lempar(st.seed, key) < pilihan.p;
    ef = berhasil ? pilihan.w : pilihan.f;
  }
  return { ef, berhasil };
}

// Pemain memilih 'a' | 'b' | 'x' di sebuah kartu.
export function pilih(st, k, kunci) {
  const pilihan = k[kunci];
  st.hitung[kunci]++;
  const { ef, berhasil } = selesaikan(st, pilihan, `${k.id}:${kunci}:${st.hari}`);
  if (kunci === 'x' && berhasil !== false) st.nekatMenang++;
  const d = terapkan(st, ef);
  st.riwayat.push(`${k.id}${kunci}${berhasil === null ? '' : berhasil ? '+' : '-'}`);
  return { d, berhasil, h: ef.h, e: ef.e || k.e, t: k.t, l: k.l };
}

export function jalankanAkibat(st, id) {
  const a = AKIBAT[id];
  const { ef, berhasil } = selesaikan(st, a, `ak:${id}:${st.hari}`);
  const d = terapkan(st, ef);
  return { d, berhasil, h: ef.h, e: ef.e || a.e, t: a.t, l: a.l };
}

export function bonusYoutube(st) {
  if (st.bonusYT || st.selesai) return null;
  st.bonusYT = true;
  return terapkan(st, { s: 5 });
}

// Julukan dari gaya main, untuk kartu hasil.
export function julukan(st) {
  const h = st.hitung, tot = h.a + h.b + h.x || 1, r = st.rel;
  if (st.akhir === 'pingsan') return 'Perut Karet Gagal';
  if (st.akhir === 'diusir' && st.sebab === 'nama') return 'Musuh Satu Kos';
  if (st.akhir === 'diusir') return 'Korban Tanggal Tua';
  if (h.x / tot >= 0.4) return 'Raja Nekat';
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
