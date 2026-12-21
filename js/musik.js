// Musik latar dibuat langsung dengan Web Audio (tanpa file berlisensi, aman dari klaim hak cipta).
// Dua lagu berulang: 'santai' (hari 1-7, menu) dan 'tegang' (hari-hari terakhir), plus potongan pendek tiap akhir cerita.
// Musik hanya berbunyi setelah pemain mengetuk layar (aturan browser) dan ikut tombol suara.

let laguMau = null;
let ctx = null, keluar = null, lagu = null, langkahKe = 0, waktuBerikut = 0, timer = null, nyala = true, jeda = false;
const VOL = 0.11;

const f = (n) => 440 * Math.pow(2, (n - 69) / 12); // nomor MIDI ke frekuensi

// 16 langkah per bar (seperenambelas). null = diam.
const LAGU = {
  santai: {
    tempo: 92,
    // C - Am - F - G, gaya game lama yang santai
    akor: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
    bass: [48, 45, 41, 43],
    melodi: [
      [72, null, 76, null, 79, null, 76, null, 74, null, 72, null, 74, 76, null, null],
      [72, null, 69, null, 72, null, 76, null, 74, null, null, 72, 69, null, null, null],
      [69, null, 72, null, 77, null, 76, null, 74, null, 72, null, 69, null, 72, null],
      [71, null, 74, null, 79, null, 77, 76, 74, null, null, null, 71, null, null, null],
    ],
    gelombang: 'triangle', drum: 'pelan',
  },
  tegang: {
    tempo: 124,
    // Am - F - Dm - E, lebih cepat dan gelisah
    akor: [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
    bass: [45, 41, 38, 40],
    melodi: [
      [69, 72, 76, 72, 69, 72, 76, 72, 69, 72, 76, 72, 77, 76, 72, 69],
      [69, 72, 77, 72, 69, 72, 77, 72, 72, 74, 76, 77, 76, 74, 72, 69],
      [74, 77, 81, 77, 74, 77, 81, 77, 74, 77, 81, 77, 79, 77, 74, 72],
      [71, 74, 76, 80, 76, 74, 71, 68, 71, 74, 76, 80, 83, 80, 76, 74],
    ],
    gelombang: 'square', drum: 'cepat',
  },
};

export function setMusik(v) {
  nyala = v;
  if (!keluar || !ctx) return;
  keluar.gain.setTargetAtTime(nyala && !jeda ? VOL : 0, ctx.currentTime, 0.15);
  if (!nyala) berhenti(true); else if (laguMau && !jeda) mainkan(laguMau);
}

export function siapkanMusik(c, tujuan) {
  if (ctx || !c) return;
  ctx = c;
  keluar = ctx.createGain();
  keluar.gain.value = nyala ? VOL : 0;
  keluar.connect(tujuan || ctx.destination);
  if (laguMau) mainkan(laguMau);
  document.addEventListener('visibilitychange', () => {
    jeda = document.hidden;
    if (jeda) berhenti(true);
    setMusik(nyala);
  });
}

function not(n, t, dur, { tipe = 'triangle', vol = 0.3 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipe; o.frequency.setValueAtTime(f(n), t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(keluar);
  o.start(t); o.stop(t + dur + 0.03);
}

function ketuk(t, keras) {
  // hi-hat dari derau pendek
  const n = Math.floor(ctx.sampleRate * 0.04);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
  const g = ctx.createGain(); g.gain.value = keras ? 0.12 : 0.06;
  src.connect(hp); hp.connect(g); g.connect(keluar); src.start(t);
}

function dum(t) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
  g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g); g.connect(keluar); o.start(t); o.stop(t + 0.22);
}

function jadwal() {
  if (!lagu || !ctx) return;
  const L = LAGU[lagu], detik16 = 60 / L.tempo / 4;
  while (waktuBerikut < ctx.currentTime + 0.25) {
    const bar = Math.floor(langkahKe / 16) % 4, i = langkahKe % 16, t = waktuBerikut;
    if (i % 8 === 0) L.akor[bar].forEach((n) => not(n, t, detik16 * 7.5, { tipe: 'sine', vol: 0.07 }));
    if (i % 4 === 0) not(L.bass[bar] + (i === 8 && L.drum === 'cepat' ? 12 : 0), t, detik16 * 3, { tipe: 'triangle', vol: 0.22 });
    const m = L.melodi[bar][i];
    if (m) not(m, t, detik16 * (L.drum === 'cepat' ? 0.9 : 1.8), { tipe: L.gelombang, vol: L.drum === 'cepat' ? 0.05 : 0.12 });
    if (L.drum === 'cepat') { if (i % 2 === 0) ketuk(t, i % 4 === 2); if (i % 8 === 0) dum(t); }
    else if (i % 4 === 2) ketuk(t, false);
    waktuBerikut += detik16; langkahKe++;
  }
}

export function mainkan(nama) {
  laguMau = nama;
  if (!ctx || jeda || !nyala) return;
  if (lagu === nama && timer) return;
  berhenti(true);
  lagu = nama; langkahKe = 0; waktuBerikut = ctx.currentTime + 0.08;
  timer = setInterval(jadwal, 90); jadwal();
}

export function berhenti(sementara) {
  if (!sementara) laguMau = null;
  lagu = null; if (timer) clearInterval(timer); timer = null;
}

// Potongan pendek untuk tiap jenis akhir cerita.
const STINGER = {
  menang: [[72, 0], [76, 0.12], [79, 0.24], [84, 0.36], [79, 0.6], [84, 0.72]],
  kalah: [[67, 0], [66, 0.25], [65, 0.5], [64, 0.8]],
  emas: [[72, 0], [76, 0.1], [79, 0.2], [84, 0.3], [88, 0.45], [91, 0.6], [96, 0.8]],
  rahasia: [[69, 0], [72, 0.2], [75, 0.4], [78, 0.6], [81, 0.9]],
};
export function stinger(jenis) {
  if (!ctx || !nyala || jeda) return;
  berhenti(true);
  const t0 = ctx.currentTime + 0.05, s = STINGER[jenis] || STINGER.menang;
  s.forEach(([n, d]) => not(n, t0 + d, 0.5, { tipe: jenis === 'kalah' ? 'sawtooth' : 'square', vol: 0.08 }));
  s.slice(-1).forEach(([n, d]) => { not(n - 12, t0 + d, 1.2, { tipe: 'triangle', vol: 0.18 }); not(n - 5, t0 + d, 1.2, { tipe: 'sine', vol: 0.08 }); });
}
export const laguKini = () => lagu;
