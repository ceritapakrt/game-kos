// KODE BERSAMA DUA GAME (v1.5). Kode Short baru ditulis Studio Kos ke kode/daftar.json, lalu dibaca di sini dan di "Mampir Dulu!".
// Isi daftarnya hanya teks. Besar hadiah tiap kartu diatur di pola() di bawah, jadi daftar tidak bisa membuat kartu yang terlalu kuat.
// Tujuh kode awal tetap di js/kode.js dan tetap menjadi satu-satunya syarat akhir "Kolektor Warga": kartu warga dari daftar ini
// masuk bagian "Tamu dari Short baru" di Album dan tidak menambah syaratnya.
// Tanpa internet: memakai daftar terakhir yang tersimpan di HP.
import { KODE_SHORT, WARGA_KARTU } from './kode.js';
import { KARTU } from './data.js';

export const KODE_TAMU = [];   // bentuknya sama dengan KODE_SHORT, ditambah judul
const KUNCI_DAFTAR = 'kosTanggalTua.kodeBersama', ID0 = 5000;
export const idBersama = (id) => id >= 4900;
const EKSPRESI = { butagih: ['curiga', 'senang', 'kaget'], dodo: ['curiga', 'senang', 'kaget'], tata: ['curiga', 'senang', 'kaget'], pakirit: ['curiga', 'senang', 'kaget'], pakrt: ['sinis', 'santai', 'kaget'] };
const LATAR_ADA = ['dapur', 'gerbang', 'jemuran', 'kamar', 'kamarmandi', 'minimarket', 'teras', 'warung'];
const IKON = ['🎬', '🪙', '☂️', '🧦', '🔑', '🥤', '📦', '🩴', '🍢', '🧺', '🪣', '📎'];
const teks = (v, n) => typeof v === 'string' ? v.replace(/[<>&`\u0000-\u001f]/g, ' ').replace(/"/g, '”').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const HASIL = {
  a: ['Urusannya beres, lebih cepat dari dugaanku. Ada sedikit uang terima kasih di bawah keset. Aku mengangguk.', 'Kamu ikut membereskan. Warga menyelipkan uang lelah. Dari atap, aku memberi restu.', 'Semua lega, termasuk dompetmu. Aku mencatat namamu di buku restu.'],
  b: ['Kamu memilih tenang. Ceritanya tetap jalan tanpa kamu, dan kamu mendengarnya dari balik pintu.', 'Tidak ada yang rusak, tidak ada yang untung. Aman, tapi agak sepi.', 'Kamu melewatkannya. Besok satu gang membahasnya, dan kamu hanya mengangguk.'],
  w: ['Ngawur, tapi berhasil. Aku sampai duduk tegak. Uangnya untukmu, ceritanya untukku.', 'Tidak ada yang menyangka itu berhasil, termasuk kamu. Restuku ikut turun.'],
  f: ['Rencanamu terlalu berani untuk anak kos. Sekarang satu gang tahu.', 'Hampir. Hampir itu artinya gagal, tapi dengan gaya.'],
};
const pilihDari = (l, n) => l[n % l.length];
// Kartu Emas standar: sedikit di bawah kartu 901-905, karena jumlahnya akan terus bertambah.
function pola(k, id) {
  const e = EKSPRESI[k.t], n = id, rel = (v) => (k.t === 'pakrt' ? { pakrt: v + 1 } : { [k.t]: v, pakrt: 1 });
  return { id, emas: true, bersama: true, judulEmas: k.judul, warga: k.warga.id, t: k.t, e: e[0], l: k.l, q: k.q,
    a: { l: k.a, s: 25, n: 6, r: rel(1), restu: true, e: e[1], h: pilihDari(HASIL.a, n) },
    b: { l: k.b, n: 2, e: e[0], h: pilihDari(HASIL.b, n) },
    x: { l: k.x, p: 0.55, w: { s: 40, r: rel(1), restu: true, e: e[2], h: pilihDari(HASIL.w, n) }, f: { n: -4, r: k.t === 'pakrt' ? { pakrt: -1 } : { [k.t]: -1 }, e: e[0], h: pilihDari(HASIL.f, n) } } };
}
// satu baris daftar -> bentuk yang aman, atau null bila tidak lengkap
export function rapiKode(x) {
  if (!x || typeof x !== 'object' || typeof x.kode !== 'string' || !/^[A-Z0-9]{3,16}$/.test(x.kode)) return null;
  const no = Math.floor(+x.no); if (!(no >= 1 && no <= 4000)) return null;
  const k = { kode: x.kode, no, judul: teks(x.judul, 60), t: EKSPRESI[x.t] ? x.t : 'pakrt', l: LATAR_ADA.includes(x.l) ? x.l : 'teras', q: teks(x.q, 170), a: teks(x.a, 34), b: teks(x.b, 34), x: teks(x.x, 38) };
  const nama = teks(x.warga, 24), gelar = teks(x.gelar, 34);
  if (!k.judul || k.q.length < 8 || k.a.length < 2 || k.b.length < 2 || k.x.length < 2 || nama.length < 2) return null;
  k.warga = { id: 'k_' + x.kode.toLowerCase(), ikon: pilihDari(IKON, no), nama, gelar: gelar || 'Tamu Gang Kenanga', teks: `Dari cerita "${k.judul}".` };
  return k;
}
function pasang(k, id) {
  if (KODE_SHORT.some((x) => x.kode === k.kode)) return;
  const kartu = pola(k, id), entri = { kode: k.kode, kartu: id, short: k.judul, warga: k.warga, bersama: true };
  const i = KODE_TAMU.findIndex((x) => x.kode === k.kode), j = KARTU.findIndex((c) => c.id === id);
  if (i >= 0) KODE_TAMU[i] = entri; else KODE_TAMU.push(entri);
  if (j >= 0) KARTU[j] = kartu; else KARTU.push(kartu);
  WARGA_KARTU[id] = k.warga.id;
}
function pakai(daftar) {
  const terima = [], no = new Set();
  if (!daftar || !Array.isArray(daftar.kode)) return terima;
  for (const x of daftar.kode.slice(0, 400)) { const k = rapiKode(x); if (!k || no.has(k.no)) continue; no.add(k.no); pasang(k, ID0 + k.no); terima.push(x); }
  return terima;
}
// Hadiah silang: kode ini didapat dari menamatkan babak di "Mampir Dulu!".
pasang({ kode: 'JURAGANTERAS', judul: 'Juragan dari Teras', t: 'dodo', l: 'warung', q: 'Aku dengar kamu jago buka warkop. Ajari aku satu malam saja. Upahnya mi goreng, telurnya dua.', a: 'Ajari dari hati', b: 'Rahasia dagang', x: 'Buka cabang di kamar Dodo',
  warga: { id: 'k_juraganteras', ikon: '☕', nama: 'Juragan Teras', gelar: 'Pemilik Warkop di Sebelah', teks: 'Datang dari game Mampir Dulu!, membawa termos dan percaya diri.' } }, 4999);

try { pakai(JSON.parse(localStorage.getItem(KUNCI_DAFTAR) || 'null')); } catch (e) { /* abaikan */ }

let sedang = null, terakhir = 0;
// ambil daftar terbaru. Tidak pernah melempar kesalahan, dan berhenti sendiri setelah 6 detik.
export function segarkanKode(paksa = false) {
  if (sedang) return sedang;
  if (!paksa && Date.now() - terakhir < 10 * 60e3) return Promise.resolve(true);
  sedang = (async () => {
    const ab = typeof AbortController === 'function' ? new AbortController() : null, t = setTimeout(() => ab && ab.abort(), 6000);
    try {
      const r = await fetch('kode/daftar.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store', signal: ab ? ab.signal : undefined });
      if (!r.ok) return false;
      const j = await r.json(); if (!j || !Array.isArray(j.kode)) return false;
      const isi = pakai(j); terakhir = Date.now();
      try { localStorage.setItem(KUNCI_DAFTAR, JSON.stringify({ kode: isi })); } catch (e) { /* penuh */ }
      return true;
    } catch (e) { return false; } finally { clearTimeout(t); sedang = null; }
  })();
  return sedang;
}
