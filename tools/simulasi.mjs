// Simulasi ribuan permainan untuk menyetel angka. Jalankan: node tools/simulasi.mjs
import { mulai, langkah, pilih, jalankanAkibat, ATUR } from '../js/engine.js';
import { KONDISI } from '../js/data.js';
const MODE = process.argv[3] || 'ringkas';
const N = +process.argv[2] || 5000;
function util(st, ef) {
  if (!ef) return 0;
  const s = ef.s || 0, k = ef.k || 0, n = ef.n || 0;
  const ns = st.saldo + s, nk = Math.min(100, st.kenyang + k), nn = Math.min(100, st.nama + n);
  if (ns <= 0 || nk <= 0 || nn <= 0) return -1e4;
  const ws = 1 + 60 / Math.max(10, st.saldo), wk = 1 + 40 / Math.max(5, st.kenyang), wn = 0.5 + 25 / Math.max(5, st.nama);
  return s * ws * 0.6 + (Math.min(nk, 100) - st.kenyang) * wk + (nn - st.nama) * wn;
}
function nilai(st, o, risk) {
  if (o.p == null) return util(st, o);
  const w = util(st, o.w), f = util(st, o.f);
  return risk * Math.min(w, f) + (1 - risk) * (o.p * w + (1 - o.p) * f);
}
const relGain = (o, t) => o.p == null ? ((o.r||{})[t]||0) + 0.01*(o.n||0) : o.p*(((o.w.r||{})[t])||0) + (1-o.p)*(((o.f.r||{})[t])||0);
const POL = {
  acak: (st, k, r) => ['a', 'b', 'x'][Math.floor(r() * 3)],
  hati: (st, k) => ['a', 'b', 'x'].map((c) => [c, nilai(st, k[c], 0.7)]).sort((p, q) => q[1] - p[1])[0][0],
  cerdas: (st, k) => ['a', 'b', 'x'].map((c) => [c, nilai(st, k[c], 0.25)]).sort((p, q) => q[1] - p[1])[0][0],
  nekat: () => 'x',
  sukaNekat: (st, k, r) => (r() < 0.6 ? 'x' : ['a', 'b'][Math.floor(r() * 2)]),
  pacarTata: (st, k) => (k.t === 'tata' ? ['a','b','x'].map((c)=>[c, relGain(k[c],'tata')]).sort((p,q)=>q[1]-p[1])[0][0] : POL.hati(st, k)),
  anakBuTagih: (st, k) => (k.t === 'butagih' ? ['a','b','x'].map((c)=>[c, relGain(k[c],'butagih')]).sort((p,q)=>q[1]-p[1])[0][0] : POL.hati(st, k)),
  selaluA: () => 'a', selaluB: () => 'b',
};
let r0 = 12345; const rr = () => { r0 = (r0 * 1103515245 + 12345) & 0x7fffffff; return r0 / 0x7fffffff; };

const JURUS_AWAL = ['mi', 'celengan', 'polos'];
function jalan(nama, pol, opsi, n) {
  const akhir = {}; let menang = 0, saldo = 0, dur = 0, tuntas = 0, langka = 0;
  for (let i = 0; i < n; i++) {
    const st = mulai('sim' + nama + JSON.stringify(opsi) + i, { ...opsi, jurus: JURUS_AWAL[i % 3] });
    let ev, c = 0;
    while ((ev = langkah(st)).jenis !== 'akhir') {
      if (ev.jenis === 'kartu') { pilih(st, ev.kartu, pol(st, ev.kartu, rr)); c++; }
      else if (ev.jenis === 'akibat') { jalankanAkibat(st, ev.id); c++; }
    }
    dur += c; tuntas += st.tuntas.length; langka += st.langka.length;
    const kk = st.akhir === 'diusir' ? 'diusir-' + st.sebab : st.akhir; akhir[kk] = (akhir[kk] || 0) + 1;
    if (st.hariAkhir > st.hariMaks) { menang++; saldo += st.saldo; }
  }
  return { menang: menang / n, saldo: saldo / Math.max(1, menang), dur: dur / n, tuntas: tuntas / n, langka: langka / n, akhir };
}
const pct = (x) => (100 * x).toFixed(0) + '%';
const UTAMA = ['acak', 'hati', 'cerdas', 'nekat', 'sukaNekat'];
if (MODE === 'ringkas' || MODE === 'semua') {
  for (const [label, opsi] of [['BEBAS', {}], ['SULIT', { sulit: true }]]) {
    console.log('== ' + label);
    for (const [nama, pol] of Object.entries(POL)) {
      const r = jalan(nama, pol, opsi, N);
      console.log(nama.padEnd(11), 'menang', pct(r.menang).padStart(4), '| saldo', r.saldo.toFixed(0) + 'k', '| layar', r.dur.toFixed(1), '| kisah tuntas', r.tuntas.toFixed(2), '| langka', r.langka.toFixed(2));
      console.log('            ', Object.entries(r.akhir).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pct(v / N)).join(', '));
    }
  }
}
if (MODE === 'kondisi' || MODE === 'semua') {
  console.log('== HARIAN per kondisi (menang: acak / hati / sukaNekat)');
  for (const k of KONDISI) {
    const v = ['acak', 'hati', 'sukaNekat'].map((p) => pct(jalan(p, POL[p], { kondisi: k.id, mode: 'harian' }, N).menang).padStart(4));
    console.log(k.nama.padEnd(26), v.join(' / '));
  }
}
