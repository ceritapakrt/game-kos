// Efek suara dibuat langsung dengan Web Audio (tanpa file berlisensi).
import { siapkanMusik, setMusik } from './musik.js';
let ctx = null, master = null, nyala = true;

export function setSuara(v) { nyala = v; setMusik(v); }
export function suaraNyala() { return nyala; }

export function siapkan() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  siapkanMusik(ctx, ctx.destination);
}

function nada(f, mulai, dur, { tipe = 'sine', vol = 0.3, ke = null, attack = 0.005 } = {}) {
  const t = ctx.currentTime + mulai;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipe;
  o.frequency.setValueAtTime(f, t);
  if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function desis(mulai, dur, { dari = 2000, ke = 400, vol = 0.25 } = {}) {
  const t = ctx.currentTime + mulai;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(dari, t); bp.frequency.exponentialRampToValueAtTime(ke, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp); bp.connect(g); g.connect(master);
  src.start(t); src.stop(t + dur);
}

const BUNYI = {
  tap: () => nada(660, 0, 0.06, { tipe: 'triangle', vol: 0.15 }),
  geser: () => desis(0, 0.22, { dari: 3000, ke: 500, vol: 0.3 }),
  koinNaik: () => { nada(988, 0, 0.08, { tipe: 'square', vol: 0.08 }); nada(1319, 0.07, 0.18, { tipe: 'square', vol: 0.08 }); },
  koinTurun: () => { nada(523, 0, 0.09, { tipe: 'square', vol: 0.07 }); nada(392, 0.08, 0.16, { tipe: 'square', vol: 0.07 }); },
  detik: () => nada(1800, 0, 0.02, { tipe: 'square', vol: 0.03 }),
  berhasil: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.07, 0.18, { tipe: 'triangle', vol: 0.18 })),
  gagal: () => { nada(392, 0, 0.25, { tipe: 'sawtooth', vol: 0.12, ke: 370 }); nada(330, 0.25, 0.25, { tipe: 'sawtooth', vol: 0.12, ke: 311 }); nada(262, 0.5, 0.5, { tipe: 'sawtooth', vol: 0.12, ke: 196 }); },
  hari: () => { nada(784, 0, 0.3, { vol: 0.15 }); nada(1175, 0.12, 0.45, { vol: 0.12 }); },
  akibat: () => { nada(220, 0, 0.3, { tipe: 'triangle', vol: 0.2, ke: 180 }); nada(233, 0.15, 0.4, { tipe: 'triangle', vol: 0.15, ke: 175 }); },
  menang: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.11, 0.25, { tipe: 'triangle', vol: 0.2 })),
  kalah: () => [392, 349, 311, 262].forEach((f, i) => nada(f, i * 0.2, 0.35, { tipe: 'sawtooth', vol: 0.1 })),
  meong: () => {
    const t = ctx.currentTime;
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(700, t + 0.12); o.frequency.linearRampToValueAtTime(380, t + 0.45);
    f.type = 'bandpass'; f.Q.value = 4;
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + 0.15); f.frequency.linearRampToValueAtTime(700, t + 0.45);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.55);
  },
};

export function bunyi(nama) {
  if (!nyala || !ctx) return;
  try { BUNYI[nama] && BUNYI[nama](); } catch (e) { /* abaikan */ }
}

export function getar(pola) {
  if (!nyala) return;
  try { navigator.vibrate && navigator.vibrate(pola); } catch (e) { /* abaikan */ }
}
