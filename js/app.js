import { TOKOH, LATAR, KARTU, AKIBAT, HARI, HARI_SULIT, SAPAAN, AKHIR, URUTAN_AKHIR, URUTAN_DASAR, BUSUR, KONDISI, JURUS, NASIB } from './data.js';
import { mulai, langkah, pilih, jalankanAkibat, bonusYoutube, julukan, skor, ATUR, kondisiHarian, kondisiById, jurusById, nasibById, kodeDek, bacaDek, TANGGAL_TUA, biasa } from './engine.js';
import { CONFIG } from './config.js';
import { siapkan, bunyi, getar, setSuara, suaraNyala } from './audio.js';
import { mainkan, stinger, berhenti as berhentiMusik } from './musik.js';
import { buatCerita, teksCerita } from './cerita.js';
import { buatKartuHasil, buatKartuCerita, bagikanGambar, bagikanTautan, rupiah } from './share.js';
import { KODE_SHORT, WARGA_KARTU, dataKode as dataKodeAwal } from './kode.js';
import { KODE_TAMU, idBersama, segarkanKode } from './kode-bersama.js';

const $ = (id) => document.getElementById(id);
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Simpanan per perangkat ----------
const KUNCI = 'kosTanggalTua.v1';
let simpanLama = {};
try { simpanLama = JSON.parse(localStorage.getItem(KUNCI) || '{}') || {}; } catch (e) { simpanLama = {}; }
const AWAL = () => ({ koleksi: {}, streak: 0, hariTerakhir: '', terbaik: {}, main: 0, suara: true, sapaan: false, lencana: {}, langkaLihat: [], kondisiLolos: [], pernahLolos: false,
  terlihat: [], kodeDipakai: [], tiketEmas: 0, antreEmas: [], album: {}, ingat: {}, namaPemain: '', namaDitanya: false });
const simpan = Object.assign(AWAL(), simpanLama);
// Simpanan v1.0 tetap terbaca: siapa pun yang pernah dapat akhir menang dianggap pernah lolos.
if (!simpan.pernahLolos && Object.keys(simpan.koleksi).some((id) => AKHIR[id] && AKHIR[id].menang)) simpan.pernahLolos = true;
// v1.4: tiket Kartu Emas sekarang antrean kode (tiap kode punya Kartu Emas sendiri). Simpanan lama: tiketEmas = jumlah
// tiket dari AMPLOP. Pemain lama yang sudah memakai AMPLOP dan kartunya sudah keluar mendapat kartu warga Bu Tagih.
if (!Array.isArray(simpan.antreEmas)) simpan.antreEmas = [];
if (!simpan.album || typeof simpan.album !== 'object') simpan.album = {};
if (!simpan.antreEmas.length && simpan.tiketEmas > 0) simpan.antreEmas = Array(simpan.tiketEmas).fill('AMPLOP');
if (simpan.kodeDipakai.includes('AMPLOP') && !simpan.antreEmas.includes('AMPLOP') && !simpan.album.butagih) simpan.album.butagih = 'lama';
const tiketEmas = () => simpan.antreEmas.length;
const tulis = () => { simpan.tiketEmas = simpan.antreEmas.length; try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch (e) { /* penuh */ } };
// Album Warga
const ALBUM_TOTAL = KODE_SHORT.length;
const SEMUA_KODE = () => [...KODE_SHORT, ...KODE_TAMU];
const dataKode = (kode) => dataKodeAwal(kode) || KODE_TAMU.find((x) => x.kode === kode) || null;
const wargaById = (id) => (SEMUA_KODE().find((x) => x.warga.id === id) || {}).warga || null;
const albumTamu = () => KODE_TAMU.filter((x) => simpan.album[x.warga.id]);
const albumPunya = () => KODE_SHORT.map((x) => x.warga.id).filter((id) => simpan.album[id]);
const albumPenuh = () => albumPunya().length >= ALBUM_TOTAL;
setSuara(simpan.suara);

// Tanggal Asia/Makassar (UTC+8) untuk tantangan harian & streak
const tanggalWITA = (off = 0) => new Date(Date.now() + 8 * 3600e3 + off * 864e5).toISOString().slice(0, 10);
// Tanggal di perangkat pemain untuk kartu kalender. ?uji_tgl=2026-12-24 untuk mencoba tanggal lain.
const UJI_TGL = (() => { const v = new URLSearchParams(location.search).get('uji_tgl'); return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : ''; })();
const tanggalLokal = () => { if (UJI_TGL) return UJI_TGL; const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ytShort = () => CONFIG.shortTerbaru || CONFIG.akun.youtube;

// ---------- Google Analytics 4 (hanya jika ID diisi) ----------
function gaSiap() {
  if (!CONFIG.ga4) return;
  const s = document.createElement('script'); s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date()); window.gtag('config', CONFIG.ga4);
}
const ga = (nama, data) => { if (CONFIG.ga4 && window.gtag) window.gtag('event', nama, data || {}); };
gaSiap();

// ---------- Ikon sosmed ----------
const IKON = {
  instagram: '<svg viewBox="0 0 24 24"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM12 2.2c-2.7 0-3 0-4 .1C3.6 2.5 2.5 4.2 2.3 8c-.1 1-.1 1.3-.1 4s0 3 .1 4c.2 3.8 1.3 5.5 5.7 5.7 1 .1 1.3.1 4 .1s3 0 4-.1c3.8-.2 5.5-1.3 5.7-5.7.1-1 .1-1.3.1-4s0-3-.1-4c-.2-3.8-1.3-5.5-5.7-5.7-1-.1-1.3-.1-4-.1zm0 1.8c2.6 0 2.9 0 4 .1 2.6.1 3.8 1.3 3.9 3.9.1 1 .1 1.4.1 4s0 2.9-.1 4c-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.4.1-4 .1s-2.9 0-4-.1C5.4 19.8 4.2 18.6 4.1 16 4 15 4 14.6 4 12s0-2.9.1-4C4.2 5.4 5.4 4.2 8 4.1c1-.1 1.4-.1 4-.1z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.1-2.8V9a6.2 6.2 0 1 0 5.4 6.2V8.6a7.9 7.9 0 0 0 4.4 1.4V6.7a4.5 4.5 0 0 1-4.4-4.7z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9a15.5 15.5 0 0 1 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>',
};
const NAMA_AKUN = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' };
const KELAS_AKUN = { instagram: 'ig', tiktok: 'tt', youtube: 'yt', facebook: 'fb' };
const akunAda = () => Object.entries(CONFIG.akun).filter(([, u]) => u);

function isiSosmed() {
  $('sosmedMenu').innerHTML = akunAda().map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${NAMA_AKUN[k]}" data-akun="${k}">${IKON[k]}</a>`).join('');
  $('ikutiList').innerHTML = akunAda().map(([k, u]) => `<a class="${KELAS_AKUN[k]}" href="${u}" target="_blank" rel="noopener" data-akun="${k}">${IKON[k]} ${k === 'youtube' ? 'Kos Tanggal Tua' : k === 'facebook' ? 'Cerita Pak RT' : 'Ikuti'}</a>`).join('');
  document.querySelectorAll('[data-akun]').forEach((a) => a.addEventListener('click', () => ga('klik_akun', { akun: a.dataset.akun })));
}

// ---------- Aset ----------
const gambarTokoh = (t, e) => `aset/tokoh/${t}-${e}.webp`;
const gambarLatar = (l) => `aset/latar/${l}.webp`;
async function muatAset() {
  const daftar = [...LATAR.map(gambarLatar)];
  for (const [t, d] of Object.entries(TOKOH)) for (const e of d.ekspresi) daftar.push(gambarTokoh(t, e));
  let n = 0;
  await Promise.all(daftar.map((src) => new Promise((ok) => {
    const i = new Image(); i.onload = i.onerror = () => { n++; $('muatIsi').style.width = (100 * n / daftar.length) + '%'; ok(); }; i.src = src;
  })));
}

let latarKini = '', latarDepan = 1;
function setLatar(l) {
  if (l === latarKini) return; latarKini = l;
  const a = $('latarImg'), b = $('latarImg2');
  const [baru, lama] = latarDepan ? [b, a] : [a, b];
  baru.src = gambarLatar(l); baru.style.opacity = 1; lama.style.opacity = 0; latarDepan = 1 - latarDepan;
}

function tampil(id) {
  document.querySelectorAll('.layar').forEach((s) => { if (!s.classList.contains('overlay') || s.id === id) s.classList.toggle('aktif', s.id === id); });
  if (!$(id).classList.contains('overlay')) document.querySelectorAll('.overlay').forEach((s) => s.classList.remove('aktif'));
}
const tutupOverlay = (id) => $(id).classList.remove('aktif');

function toast(t, ms = 2200) {
  const el = $('toast'); el.textContent = t; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (el.hidden = true), ms);
}

// ---------- Lencana & jurus ----------
const LENCANA = [
  { id: 'lolos', ikon: '🎉', nama: 'Lolos Pertama', ket: 'Bertahan sampai gajian untuk pertama kali.' },
  { id: 'sulit', ikon: '🏜️', nama: 'Legenda Akhir Bulan', ket: 'Lolos mode Akhir Bulan Kering.' },
  ...Object.entries(BUSUR).map(([id, b]) => ({ id: 'busur:' + id, ikon: '📖', nama: b.lencana, ket: 'Tuntaskan ' + b.nama + '.' })),
  { id: 'langka3', ikon: '✨', nama: 'Pemburu Kartu Langka', ket: 'Temukan 3 kartu langka berbeda.' },
  { id: 'baik', ikon: '😇', nama: 'Anak Baik-baik', ket: 'Lolos tanpa sekali pun memakai Jurus Nekat.' },
  { id: 'norem', ikon: '🔥', nama: 'Nekat Tanpa Rem', ket: 'Lolos dengan 15 Jurus Nekat atau lebih.' },
  { id: 'konglo', ikon: '💰', nama: 'Konglomerat Kos', ket: 'Lolos dengan sisa saldo minimal Rp150.000.' },
  { id: 'kondisi5', ikon: '🌦️', nama: 'Tahan Segala Cuaca', ket: 'Lolos tantangan harian di 5 kondisi berbeda.' },
  { id: 'streak3', ikon: '📅', nama: 'Rajin Ngekos', ket: 'Main 3 hari berturut-turut.' },
  { id: 'streak7', ikon: '🏠', nama: 'Penghuni Abadi', ket: 'Main 7 hari berturut-turut.' },
  { id: 'lengkap', ikon: '👑', nama: 'Legenda Kos', ket: 'Kumpulkan 8 akhir cerita utama.' },
  { id: 'emas', ikon: '🌟', nama: 'Restu Pak RT', ket: 'Dapatkan akhir rahasia Penghuni Legendaris.' },
  { id: 'pertapa', ikon: '🧘', nama: 'Ilmu Perut Kosong', ket: 'Temukan akhir rahasia Pertapa Tanggal Tua.' },
  { id: 'kolektor', ikon: '📒', nama: 'Kolektor Warga', ket: 'Lengkapi Album Warga lalu bertahan sampai gajian.' },
];
const jurusTerbuka = (j) => !j.buka || (j.buka.startsWith('lencana:') ? simpan.lencana['busur:' + j.buka.slice(8)] : simpan.koleksi[j.buka]);
const daftarJurusTerbuka = () => JURUS.filter(jurusTerbuka);

// ---------- HUD ----------
let saldoTampil = ATUR.saldo0;
function hud(st, animasi = true) {
  $('hudHari').textContent = `Hari ${Math.max(1, st.hari)}/${st.hariMaks}`;
  $('hudTitik').classList.toggle('rapat', st.hariMaks > 10);
  $('hudTitik').innerHTML = Array.from({ length: st.hariMaks }, (_, i) => `<i class="${i + 1 < st.hari ? 'lewat' : i + 1 === st.hari ? 'kini' : ''}"></i>`).join('');
  const bk = $('barKenyang'), bn = $('barNama');
  bk.style.width = st.kenyang + '%'; bn.style.width = st.nama + '%';
  bk.classList.toggle('bahaya', st.kenyang <= 25); bn.classList.toggle('bahaya', st.nama <= 20);
  bk.style.background = st.kenyang > 25 ? '#7de3a0' : ''; bn.style.background = st.nama > 20 ? '#FFB547' : '';
  hitungSaldo(st.saldo, animasi);
}
function hitungSaldo(target, animasi) {
  const el = $('hudSaldo'); const awal = saldoTampil;
  cancelAnimationFrame(hitungSaldo._r);
  if (!animasi || awal === target) { saldoTampil = target; el.textContent = rupiah(Math.max(0, target)); el.className = target <= 30 ? 'bahaya' : ''; return; }
  el.className = target < awal ? 'turun' : 'naik';
  const t0 = performance.now(), dur = 700; let terakhir = 0;
  const jalan = (t) => {
    const p = Math.max(0, Math.min(1, (t - t0) / dur)), v = awal + (target - awal) * (1 - Math.pow(1 - p, 3));
    el.textContent = rupiah(Math.max(0, Math.round(v * 10) / 10));
    if (t - terakhir > 60) { bunyi('detik'); terakhir = t; }
    if (p < 1) hitungSaldo._r = requestAnimationFrame(jalan);
    else { saldoTampil = target; el.className = target <= 30 ? 'bahaya' : ''; }
  };
  hitungSaldo._r = requestAnimationFrame(jalan);
}

// ---------- Permainan ----------
let st = null, kartuKini = null, terkunci = true, tantanganTeman = null, mainTerakhir = null, nasibPilihan = null;
const pakaiRoda = (mode) => mode === 'bebas' || mode === 'sulit';

function mulaiMain(mode) {
  siapkan();
  if (!simpan.namaDitanya) return bukaProfil(true, () => mulaiMain(mode));
  if (pakaiRoda(mode)) return bukaRoda(mode);
  nasibPilihan = null;
  pilihJurus(mode);
}

function pilihJurus(mode) {
  const terbuka = daftarJurusTerbuka();
  const acak = terbuka.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  $('jurusJudul').textContent = mode === 'sulit' ? 'Akhir Bulan Kering: pilih jurusmu' : 'Pilih jurusmu';
  const kd = infoKondisi(mode);
  $('jurusKondisi').hidden = !kd;
  if (kd) $('jurusKondisi').textContent = `${kd.ikon} ${kd.nama}: ${kd.ket}`;
  const ns = nasibById(nasibPilihan);
  $('jurusNasib').hidden = !ns;
  if (ns) $('jurusNasib').textContent = `${ns.ikon} Nasibmu: ${ns.nama}. ${ns.ket}`;
  $('jurusEmas').hidden = !(pakaiRoda(mode) && (tiketEmas() > 0 || (bacaRun() && emasBelumKeluar(bacaRun().st))));
  // kartu yang benar-benar dipakai: Kartu Emas dari ronde lama yang ditinggal kembali ke depan antrean lebih dulu
  const rLama = bacaRun(), kembali = rLama ? emasBelumKeluar(rLama.st) : null;
  if (kembali || tiketEmas() > 0) { const d = dataKode(kembali || simpan.antreEmas[0]), k = d && KARTU.find((x) => x.id === d.kartu); $('jurusEmas').innerHTML = `✨ <b>Kartu Emas${k ? ` "${esc(namaEmas(k))}"` : ' Pak RT'}</b> ikut di permainan ini. Kartu warga ${d ? esc(d.warga.nama) : ''} masuk Album Warga saat kartunya keluar. Terima bantuannya dan bertahan sampai gajian untuk membuka akhir rahasia.`; }
  $('jurusList').innerHTML = acak.map((j) => `<button class="jurus" data-j="${j.id}"><span class="jurus-ikon">${j.ikon}</span><b>${j.nama}</b><small>${j.ket}</small></button>`).join('');
  $('jurusInfo').textContent = `${terbuka.length} dari ${JURUS.length} jurus terbuka. Jurus baru terbuka dari akhir cerita dan kisah yang kamu tuntaskan.`;
  $('jurusList').querySelectorAll('.jurus').forEach((b) => (b.onclick = () => { bunyi('tap'); tutupOverlay('layarJurus'); mulaiRun(mode, b.dataset.j, nasibPilihan); }));
  $('layarJurus').classList.add('aktif'); $('layarJurus').scrollTop = 0;
}
$('tblBatalJurus').onclick = () => { bunyi('tap'); tutupOverlay('layarJurus'); };

// ---------- Roda Nasib ----------
let rodaSudut = 0, rodaJalan = false, rodaMode = 'bebas', rodaHasilIdx = -1;
(function gambarRoda() {
  const n = NASIB.length, seg = 360 / n;
  $('roda').style.background = `conic-gradient(${NASIB.map((x, i) => `${x.warna} ${i * seg}deg ${(i + 1) * seg}deg`).join(', ')})`;
  $('roda').innerHTML = NASIB.map((x, i) => `<div class="roda-label" style="transform: rotate(${i * seg + seg / 2}deg)"><span>${x.ikon}</span></div>`).join('');
})();
function aturLabelRoda() {
  const r = $('roda').getBoundingClientRect().width || 300;
  $('roda').querySelectorAll('.roda-label span').forEach((sp) => (sp.style.transform = `translateY(-${Math.round(r * 0.34)}px)`));
}
function bukaRoda(mode) {
  rodaMode = mode; nasibPilihan = null; rodaJalan = false; rodaHasilIdx = -1;
  $('rodaHasil').hidden = true; $('tblRodaLanjut').hidden = true; $('tblPutar').disabled = false; $('tblPutar').textContent = 'PUTAR';
  $('layarRoda').classList.add('aktif'); $('layarRoda').scrollTop = 0;
  aturLabelRoda();
}
function selesaiRoda() {
  if (!rodaJalan) return;
  rodaJalan = false;
  const x = NASIB[rodaHasilIdx];
  nasibPilihan = x.id;
  $('rodaHasil').innerHTML = `<div class="ikon">${x.ikon}</div><b>${x.nama}</b><small>${x.ket}</small>`;
  $('rodaHasil').hidden = false; $('tblRodaLanjut').hidden = false; $('tblPutar').textContent = '✓';
  bunyi(x.awal && x.awal.s < 0 || x.awal && x.awal.n < 0 ? 'akibat' : 'berhasil'); getar(20);
  ga('roda_putar', { nasib: x.id, mode: rodaMode });
}
$('tblPutar').onclick = () => {
  if (rodaJalan) { // ketuk lagi = langsung berhenti
    const rd = $('roda'); rd.classList.add('instan'); void rd.offsetWidth; rd.classList.remove('instan'); selesaiRoda(); return;
  }
  if (nasibPilihan) return;
  bunyi('tap');
  const n = NASIB.length, seg = 360 / n;
  rodaHasilIdx = Math.floor(Math.random() * n);
  const tengah = rodaHasilIdx * seg + seg / 2 + (Math.random() - 0.5) * seg * 0.6;
  const target = rodaSudut - (rodaSudut % 360) + 360 * 5 + (360 - tengah);
  rodaSudut = target;
  $('roda').style.transform = `rotate(${target}deg)`;
  $('tblPutar').disabled = false; $('tblPutar').textContent = '...';
  rodaJalan = true;
  let t = 0; const detik = setInterval(() => { t++; if (!rodaJalan || t > 26) clearInterval(detik); else bunyi('detik'); }, 120);
  setTimeout(selesaiRoda, 3450);
};
$('roda').addEventListener('click', () => { if (rodaJalan) $('tblPutar').click(); });
$('tblRodaLanjut').onclick = () => { bunyi('tap'); tutupOverlay('layarRoda'); pilihJurus(rodaMode); };
$('tblBatalRoda').onclick = () => { bunyi('tap'); rodaJalan = false; nasibPilihan = null; tutupOverlay('layarRoda'); };

function infoKondisi(mode) {
  if (mode === 'harian') return kondisiHarian(tanggalWITA());
  if (mode === 'teman' && tantanganTeman) return kondisiById(tantanganTeman.kondisi);
  return null;
}

// ---------- Kartu tidak berulang & kos yang ingat kamu ----------
function hindariKartu() {
  const h = {};
  (simpan.terlihat || []).forEach((daftar, i, arr) => { for (const id of daftar) h[id] = Math.max(h[id] || 0, i === arr.length - 1 ? 2 : 1); });
  return h;
}
function catatTerlihat() {
  if (!st || !st.dilihat || !st.dilihat.length || !pakaiRoda(st.mode)) return;
  simpan.terlihat = [...(simpan.terlihat || []), [...new Set(st.dilihat)]].slice(-2);
  st.dilihat = [];
  tulis();
}
const URUT_INGAT = [['diusir', 'ingatDiusir'], ['pingsan', 'ingatPingsan'], ['kaburListrik', 'ingatKaburListrik'], ['fitnahRT', 'ingatFitnahRT'],
  ['baikDodo', 'ingatBaikDodo'], ['tolongTata', 'ingatTolongTata'], ['sultan', 'ingatSultan'], ['nekat', 'ingatNekat']];
function ambilIngatan() {
  if (!simpan.main) return null;
  const x = URUT_INGAT.find(([f]) => simpan.ingat[f]);
  if (!x) return null;
  simpan.ingat[x[0]] = false; tulis();
  return x[1];
}
function catatIngatan() {
  const f = simpan.ingat;
  if (st.akhir === 'diusir') f.diusir = true;
  if (st.akhir === 'pingsan') f.pingsan = true;
  if (st.akhir === 'sultan') f.sultan = true;
  if (st.akhir === 'nekat') f.nekat = true;
  if (st.riwayat.includes('1b') || st.riwayat.includes('1x-')) f.kaburListrik = true;
  if (st.riwayat.some((r) => ['10x', '16x', '54x', '78x'].some((p) => r.startsWith(p)))) f.fitnahRT = true;
  if (st.riwayat.some((r) => ['2a', '14a', '58a', '62a'].includes(r))) f.baikDodo = true;
  if (st.riwayat.some((r) => ['8a', '33a', '74a'].includes(r))) f.tolongTata = true;
}

function mulaiRun(mode, jurusId, nasibId) {
  buangRun();
  let seed, sulit = mode === 'sulit';
  if (mode === 'harian') seed = 'harian-' + tanggalWITA();
  else if (mode === 'teman') { seed = tantanganTeman.seed; sulit = tantanganTeman.sulit; }
  else seed = mode + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const kd = infoKondisi(mode);
  const bebasan = pakaiRoda(mode);
  const tanggal = mode === 'harian' ? tanggalWITA() : mode === 'teman' ? (tantanganTeman.tanggal || '') : tanggalLokal();
  const emasKode = bebasan && tiketEmas() > 0 ? simpan.antreEmas.shift() : null, emasData = emasKode ? dataKode(emasKode) : null;
  const emas = emasKode ? (emasData ? emasData.kartu : 900) : false;
  if (emasKode) tulis();
  const memori = bebasan ? ambilIngatan() : null;
  st = mulai(seed, { mode, tantangan: mode === 'teman', sulit, kondisi: kd && kd.id, jurus: jurusId, nasib: bebasan ? nasibId : null, tanggal,
    hindari: bebasan ? hindariKartu() : null, emas, memori, dek: mode === 'teman' ? tantanganTeman.dek : null,
    albumPunya: albumPunya(), albumTotal: ALBUM_TOTAL, kolektor: bebasan && albumPenuh() && !simpan.koleksi.kolektor });
  st.emasKode = emasKode;
  st.dilihat = [];
  mainTerakhir = { mode, jurus: jurusId, nasib: nasibId };
  saldoTampil = st.saldo;
  ga('run_start', { mode, kondisi: st.kondisi || '', jurus: jurusId, sulit, nasib: st.nasib || '', emas: !!emas, kode_emas: emasKode || '', memori: memori || '' });
  aturHudKondisi();
  tampil('layarGame'); hud(st, false);
  mainkan('santai');
  pasangJebakan();
  if (st.tanggalTua && !simpan.infoTua) { simpan.infoTua = true; tulis(); toast('📅 Hari ini memang tanggal tua. Semua 10% lebih mahal.', 3200); }
  if (!simpan.sapaan) sapaan(0); else lanjut();
}

function aturHudKondisi() {
  const kd = infoKondisi(st.mode) || kondisiById(st.kondisi), jr = jurusById(st.jurus), ns = nasibById(st.nasib);
  $('hudKondisi').textContent = [kd ? `${kd.ikon} ${kd.nama}` : st.sulit ? '🏜️ Akhir Bulan Kering' : '', ns ? `${ns.ikon} ${ns.nama}` : '', st.tanggalTua ? `${TANGGAL_TUA.ikon} ${TANGGAL_TUA.nama}` : '', jr ? `${jr.ikon} ${jr.nama}` : ''].filter(Boolean).join(' · ');
}

// Kartu Emas di dek yang belum sempat keluar (tumbang lebih dulu / ronde ditinggal): kodenya dikembalikan ke antrean.
function emasBelumKeluar(s2) {
  const id = s2.dek.find((x) => (x >= 900 && x < 1000) || idBersama(x)); if (id == null || s2.log.some((e) => e.id === id)) return null;
  return s2.emasKode || (SEMUA_KODE().find((x) => x.kartu === id) || {}).kode || 'AMPLOP';
}
const namaEmas = (k) => k.id === 900 ? 'Pak RT Turun Tangan' : (k.judulEmas || ({ 901: 'Pak Parkir Muncul Tiba-tiba', 902: 'Layar Tancap Sabtu Malam', 903: 'Kerupuk Mbah Kapan', 904: 'Senter Pak Hansip', 905: 'Jalan Satu Arah', 906: 'Bisikan Bendahara Kos' }[k.id] || 'Kartu Emas'));
// Kartu Emas jenis Intip: bisikan kartu pertama hari berikutnya (dibaca dari dek; kisah berantai bisa menyela)
function bisikanBesok() {
  if (!st || st.hari >= st.hariMaks) return '🔍 Bisikan: "Besok gajian. Bertahanlah malam ini."';
  const id = st.dek[st.hari * ATUR.perHari], k = KARTU.find((x) => x.id === id);
  if (!k || k.akhir) return '🔍 Bisikan: "Besok sepi. Simpan tenagamu."';
  return `🔍 Bisikan untuk besok: ${TOKOH[k.t].nama} akan bilang, "${k.q}"`;
}
// ---------- Ronde tersimpan otomatis ----------
// Seluruh keadaan permainan berupa data biasa, jadi bisa disimpan utuh setelah tiap langkah.
const KUNCI_RUN = 'kosTanggalTua.run';
function simpanRun(tunda) {
  if (!st) return;
  try { localStorage.setItem(KUNCI_RUN, JSON.stringify({ v: 1, st, tunda, mainTerakhir, teman: st.mode === 'teman' ? tantanganTeman : null, waktu: Date.now() })); } catch (e) { /* penuh */ }
}
function bacaRun() {
  try {
    const r = JSON.parse(localStorage.getItem(KUNCI_RUN) || 'null');
    if (!r || r.v !== 1 || !r.st || !Array.isArray(r.st.dek) || !r.tunda) return null;
    if (r.st.mode === 'teman' && !r.teman) return null;
    return r;
  } catch (e) { return null; }
}
const hapusRun = () => { try { localStorage.removeItem(KUNCI_RUN); } catch (e) { /* abaikan */ } };
// Ronde lama ditinggal untuk ronde baru: Kartu Emas yang belum muncul dikembalikan.
function buangRun() {
  const r = bacaRun();
  if (r) { const kb = emasBelumKeluar(r.st); if (kb) { simpan.antreEmas.unshift(kb); tulis(); } }
  hapusRun();
}
function lanjutkanRun() {
  const r = bacaRun();
  if (!r) { menu(); return; }
  // kartu dari kode Short yang datanya tidak ada lagi di HP ini diganti Kartu Emas pertama, supaya ronde tetap bisa dilanjutkan
  r.st.dek = r.st.dek.map((id) => (idBersama(id) && !KARTU.some((k) => k.id === id) ? 900 : id));
  st = r.st; mainTerakhir = r.mainTerakhir || { mode: st.mode };
  if (r.teman) tantanganTeman = r.teman;
  if (!st.dilihat) st.dilihat = [];
  saldoTampil = st.saldo;
  aturHudKondisi();
  tampil('layarGame'); hud(st, false);
  mainkan(st.hari >= st.hariMaks - 2 ? 'tegang' : 'santai');
  pasangJebakan();
  ga('run_lanjut', { mode: st.mode, hari: st.hari });
  const t = r.tunda;
  const kk = t.j === 'kartu' && KARTU.find((k) => k.id === t.id);
  if (kk) return tampilKartu(kk);
  if (t.j === 'akibat' && AKIBAT[t.id]) return tampilAkibat({ jenis: 'akibat', id: t.id, akibat: AKIBAT[t.id] });
  if (t.j === 'hari' && t.ev) return tampilHari(t.ev);
  lanjut();
}

function sapaan(i) {
  if (i >= SAPAAN.length) { simpan.sapaan = true; tulis(); tutupOverlay('layarHari'); lanjut(); return; }
  setLatar('teras');
  $('hariBesar').textContent = i === 0 ? 'HALO!' : '';
  $('hariSusut').textContent = '';
  $('hariKucing').src = gambarTokoh('pakrt', i === 3 ? 'sinis' : 'santai');
  $('hariTeks').textContent = SAPAAN[i];
  $('layarHari').classList.add('aktif');
  if (i === 0) bunyi('meong');
  $('layarHari').onclick = () => { bunyi('tap'); sapaan(i + 1); };
}

function lanjut() {
  const ev = langkah(st);
  if (ev.jenis === 'hari') return tampilHari(ev);
  if (ev.jenis === 'kartu') return tampilKartu(ev.kartu);
  if (ev.jenis === 'akibat') return tampilAkibat(ev);
  if (ev.jenis === 'akhir') return tampilAkhir();
}

function tampilHari(ev) {
  hud(st);
  $('hariBesar').textContent = 'HARI ' + ev.hari;
  $('hariSusut').textContent = ev.susut ? `Perutmu keroncongan: Kenyang −${ev.susut}` : '';
  $('hariKucing').src = gambarTokoh('pakrt', ev.hari >= st.hariMaks - 1 ? 'sinis' : 'santai');
  $('hariTeks').textContent = teksHari(ev.hari);
  $('layarHari').classList.add('aktif');
  bunyi('hari');
  mainkan(ev.hari >= st.hariMaks - 2 ? 'tegang' : 'santai');
  let lewat = false;
  const tutup = () => { if (lewat) return; lewat = true; tutupOverlay('layarHari'); if (ev.mati) tampilAkhir(); else lanjut(); };
  $('layarHari').onclick = () => { bunyi('tap'); tutup(); };
  simpanRun({ j: 'hari', ev });
}

// Kalimat hari 1 untuk penghuni yang kembali: kos ingat permainan sebelumnya.
const HARI1_KEMBALI = {
  ingatDiusir: 'Hari 1. Kamu lagi? Bulan lalu kopermu di depan gerbang. Bu Tagih masih ingat wajahmu.',
  ingatPingsan: 'Hari 1. Bulan lalu kamu pingsan memeluk bungkus mi. Dodo masih menyimpan fotonya.',
  ingatKaburListrik: 'Hari 1. Selamat datang kembali. Bu Tagih sudah menunggumu dengan buku catatan.',
  ingatFitnahRT: 'Hari 1. Kamu kembali. Aku juga ingat kamu. Aku tidak memaafkan, aku cuma menunggu.',
  ingatBaikDodo: 'Hari 1. Dodo menyambutmu di gerbang. Rupanya kebaikanmu bulan lalu belum dia lupakan.',
  ingatTolongTata: 'Hari 1. Tata pura-pura tidak senang kamu kembali. Dia gagal.',
  ingatSultan: 'Hari 1. Sang Sultan Kos kembali. Penghuni lain mulai menyembunyikan dompet.',
  ingatNekat: 'Hari 1. Raja Nekat kembali. Bu Tagih memasang gembok tambahan.',
};
function teksHari(h) {
  if (h === 1 && st.memori && HARI1_KEMBALI[st.memori]) return HARI1_KEMBALI[st.memori];
  return (st.sulit ? HARI_SULIT : HARI)[h] || `Hari ${h}.`;
}

function siapkanKartu({ t, e, l, nama, teks, tag, langka, gaya }) {
  setLatar(l);
  const img = $('tokohImg'); img.src = gambarTokoh(t, e); img.alt = TOKOH[t].nama;
  $('panelNama').textContent = nama; $('panelNama').className = 'panel-nama ' + t;
  $('panelTeks').textContent = teks; $('panelTeks').hidden = false;
  $('panelTag').textContent = tag || ''; $('panelTag').classList.toggle('ada', !!tag);
  $('panel').classList.toggle('langka', !!langka && gaya !== 'emas'); $('panelTag').classList.toggle('emas', !!langka || gaya === 'emas');
  $('panel').classList.toggle('emas', gaya === 'emas'); $('panel').classList.toggle('kalender', gaya === 'kalender');
  $('panelTag').classList.toggle('hijau', gaya === 'kalender');
  $('jejakTeman').hidden = true;
  $('panelHasil').hidden = true; $('delta').innerHTML = ''; $('promoYT').hidden = true;
  const k = $('kartu'); k.className = 'kartu'; k.style.transform = ''; void k.offsetWidth; k.classList.add('masuk');
  ['stempelA', 'stempelB', 'stempelX'].forEach((s) => ($(s).style.opacity = 0));
}

function tampilKartu(k) {
  kartuKini = k;
  if (st.dilihat && !k.akhir && !k.busur && !k.langka && !k.emas && !k.kalender) st.dilihat.push(k.id);
  const tagKalender = k.kalender ? (k.kalender.includes('12-31') || k.kalender.includes('01-01') ? '🎆 KARTU TAHUN BARU' : '🎄 KARTU NATAL') : '';
  const tag = k.emas ? '★ KARTU EMAS PAK RT ★' : k.langka ? '✦ KARTU LANGKA ✦' : tagKalender || (k.busur ? `${BUSUR[k.busur].nama} ${k.step}/${BUSUR[k.busur].panjang}` : '');
  siapkanKartu({ t: k.t, e: k.e, l: k.l, nama: TOKOH[k.t].nama, teks: k.intip ? k.q + ' ' + bisikanBesok() : k.q, tag, langka: k.langka || k.emas, gaya: k.emas ? 'emas' : k.kalender ? 'kalender' : '' });
  if (k.langka || k.emas) { bunyi('berhasil'); getar([15, 30, 15]); }
  if (k.emas) { setTimeout(() => bunyi('menang'), 250); ga('kartu_emas_muncul', { mode: st.mode }); }
  // Jejak teman: apa yang dipilih temanmu di kartu yang sama
  const jj = st.mode === 'teman' && tantanganTeman && tantanganTeman.jejak && tantanganTeman.jejak[k.id];
  if (jj) {
    const opsi = k[jj.k];
    const hasil = jj.b === true ? ', dan berhasil' : jj.b === false ? ', dan gagal' : '';
    $('jejakTeman').textContent = `👣 Temanmu memilih "${opsi ? opsi.l : jj.k.toUpperCase()}" di sini${hasil}. Akhirnya: ${ringkasTeman()}.`;
    $('jejakTeman').hidden = false;
  }
  $('pilA').querySelector('.lbl').textContent = k.a.l;
  $('pilB').querySelector('.lbl').textContent = k.b.l;
  $('pilX').querySelector('.lbl').textContent = k.x.l;
  $('pilihan').hidden = false; $('pilihan').classList.remove('mati'); $('lanjutBox').hidden = true;
  terkunci = false;
  simpanRun({ j: 'kartu', id: k.id });
}

function tampilAkibat(ev) {
  kartuKini = null;
  const a = ev.akibat, kenangan = ev.id.startsWith('ingat'), bulanLalu = ev.id === st.memori;
  siapkanKartu({ t: a.t, e: a.e, l: a.l, nama: TOKOH[a.t].nama, teks: a.q, tag: bulanLalu ? 'Kos ingat kamu dari bulan lalu' : kenangan ? 'Dia ingat kelakuanmu' : 'Akibat pilihanmu dulu' });
  $('pilihan').hidden = true; $('lanjutBox').hidden = false;
  $('tblLanjut').textContent = 'Hadapi ▶';
  bunyi('akibat'); getar(25);
  terkunci = true;
  $('tblLanjut').onclick = () => {
    bunyi('tap');
    const h = jalankanAkibat(st, ev.id);
    tampilHasil(h, null);
  };
  simpanRun({ j: 'akibat', id: ev.id });
}

function chip(d) {
  const out = [];
  if (d.s) out.push(`<span class="${d.s > 0 ? 'plus' : 'min'}">${d.s > 0 ? '+' : '−'}${rupiah(Math.abs(d.s))}</span>`);
  if (d.k) out.push(`<span class="${d.k > 0 ? 'plus' : 'min'}">${d.k > 0 ? '+' : '−'}${Math.abs(d.k)} Kenyang</span>`);
  if (d.n) out.push(`<span class="${d.n > 0 ? 'plus' : 'min'}">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)} Nama Baik</span>`);
  return out.map((s, i) => s.replace('<span', `<span style="animation-delay:${i * 0.12}s"`)).join('');
}

function tampilHasil(h, kartu) {
  terkunci = true;
  const img = $('tokohImg');
  img.src = gambarTokoh(h.t, h.e);
  img.classList.remove('loncat', 'goyang'); void img.offsetWidth;
  const buruk = h.berhasil === false || h.d.s < 0 && !h.d.k && !h.d.n || ['marah', 'kaget'].includes(h.e) && (h.d.s < 0 || h.d.n < 0);
  img.classList.add(buruk ? 'goyang' : 'loncat');
  const k = $('kartu'); k.className = 'kartu masuk'; k.style.transform = '';
  $('panelTag').classList.remove('ada');
  $('panelTeks').hidden = true; $('panelHasil').hidden = false;
  const badge = $('hasilBadge');
  badge.className = 'hasil-badge' + (h.berhasil === true ? ' ok' : h.berhasil === false ? ' gagal' : '');
  badge.textContent = h.berhasil === true ? 'BERHASIL!' : h.berhasil === false ? 'GAGAL!' : '';
  $('hasilTeks').textContent = h.h;
  $('kucingKecil').src = gambarTokoh('pakrt', st.selesai ? 'kaget' : h.berhasil === false || buruk ? 'sinis' : 'santai');
  $('delta').innerHTML = chip(h.d) + (h.lanjut ? '<span class="bersambung">Bersambung...</span>' : '') + (h.tuntas ? '<span class="bersambung tuntas">Kisah tuntas!</span>' : '');
  // suara + getar
  if (h.berhasil === true) bunyi('berhasil'); else if (h.berhasil === false) { bunyi('gagal'); getar([30, 40, 30]); }
  if (h.d.s > 0) setTimeout(() => bunyi('koinNaik'), 120); else if (h.d.s < 0) setTimeout(() => bunyi('koinTurun'), 120);
  if (h.d.s < 0 || h.d.n < 0 || h.d.k < 0) getar(18);
  hud(st);
  // promosi YouTube setelah kartu bertema serial (tidak mengganggu permainan)
  const promo = $('promoYT');
  const urlYT = kartu && kartu.yt ? (CONFIG.episode[kartu.yt] || CONFIG.akun.youtube) : '';
  if (urlYT && !st.selesai) {
    promo.hidden = false; promo.href = urlYT;
    promo.textContent = st.bonusYT ? '▶ Pak RT punya cerita soal ini di YouTube. Tonton' : '▶ Pak RT punya cerita soal ini di YouTube. Tonton (bonus +Rp5.000)';
    promo.onclick = () => {
      ga('klik_episode', { tema: kartu.yt });
      const d = bonusYoutube(st);
      if (d) { toast('Bonus nonton: +Rp5.000'); setTimeout(() => st && hud(st), 400); promo.textContent = '▶ Pak RT punya cerita soal ini di YouTube. Tonton'; simpanRun({ j: 'lanjut' }); }
    };
  }
  $('pilihan').hidden = true; $('lanjutBox').hidden = false;
  $('tblLanjut').textContent = st.selesai ? 'Lihat akhir cerita ▶' : 'Lanjut ▶';
  $('tblLanjut').onclick = () => { bunyi('tap'); lanjut(); };
  simpanRun({ j: 'lanjut' });
}

function putuskan(kunci) {
  if (terkunci || !kartuKini) return;
  terkunci = true;
  bunyi('geser'); getar(12);
  $('pilihan').classList.add('mati');
  const k = $('kartu');
  const arah = { a: 'translate(-130%, 40px) rotate(-22deg)', b: 'translate(130%, 40px) rotate(22deg)', x: 'translate(0, -120%) scale(.9)' }[kunci];
  k.className = 'kartu terbang'; k.style.transform = arah;
  const kartu = kartuKini;
  setTimeout(() => {
    const h = pilih(st, kartu, kunci);
    if (kartu.emas && WARGA_KARTU[kartu.id] && !simpan.album[WARGA_KARTU[kartu.id]]) {
      const w = wargaById(WARGA_KARTU[kartu.id]);
      simpan.album[w.id] = tanggalWITA(); tulis();
      setTimeout(() => toast(`${w.ikon} Kartu warga ${w.nama} masuk Album Warga${kartu.bersama ? '' : ` (${albumPunya().length}/${ALBUM_TOTAL})`}`, 3200), 700);
      ga('album_warga', { warga: w.id, jumlah: albumPunya().length });
    }
    tampilHasil(h, kartu);
  }, 300);
}

// ---------- Geser ----------
(function pasangGeser() {
  const k = $('kartu');
  let x0 = 0, y0 = 0, aktif = false, niat = null;
  const sorot = (n) => {
    $('stempelA').style.opacity = n === 'a' ? 1 : 0; $('stempelB').style.opacity = n === 'b' ? 1 : 0; $('stempelX').style.opacity = n === 'x' ? 1 : 0;
    ['a', 'b', 'x'].forEach((c) => $('pil' + c.toUpperCase()).classList.toggle('sorot', c === n));
  };
  k.addEventListener('pointerdown', (e) => { if (terkunci) return; aktif = true; x0 = e.clientX; y0 = e.clientY; niat = null; k.className = 'kartu'; k.setPointerCapture(e.pointerId); });
  k.addEventListener('pointermove', (e) => {
    if (!aktif) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    k.style.transform = `translate(${dx}px, ${Math.min(dy, 20) * 0.9}px) rotate(${dx / 18}deg)`;
    niat = -dy > 70 && -dy > Math.abs(dx) ? 'x' : dx < -70 ? 'a' : dx > 70 ? 'b' : null;
    sorot(niat);
  });
  const lepas = () => {
    if (!aktif) return; aktif = false; sorot(null);
    if (niat) putuskan(niat);
    else { k.className = 'kartu kembali'; k.style.transform = ''; }
  };
  k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
  ['pilA', 'pilB', 'pilX'].forEach((id) => $(id).addEventListener('click', () => putuskan($(id).dataset.k)));
  document.addEventListener('keydown', (e) => {
    if ($('layarHari').classList.contains('aktif')) { if (e.key === 'Enter' || e.key === ' ') $('layarHari').click(); return; }
    if (!$('layarGame').classList.contains('aktif')) return;
    if (e.key === 'ArrowLeft') putuskan('a'); else if (e.key === 'ArrowRight') putuskan('b'); else if (e.key === 'ArrowUp') putuskan('x');
    else if ((e.key === 'Enter' || e.key === ' ') && !$('lanjutBox').hidden) $('tblLanjut').click();
  });
})();

// ---------- Akhir ----------
function catatStreak() {
  const kini = tanggalWITA();
  if (simpan.hariTerakhir === kini) return;
  simpan.streak = simpan.hariTerakhir === tanggalWITA(-1) ? simpan.streak + 1 : 1;
  simpan.hariTerakhir = kini;
}

function catatLencana() {
  const menang = st.hariAkhir > st.hariMaks, baru = [];
  const beri = (id) => { if (!simpan.lencana[id]) { simpan.lencana[id] = tanggalWITA(); baru.push(LENCANA.find((l) => l.id === id)); } };
  for (const id of st.langka) if (!simpan.langkaLihat.includes(id)) simpan.langkaLihat.push(id);
  for (const b of st.tuntas) beri('busur:' + b);
  if (simpan.langkaLihat.length >= 3) beri('langka3');
  if (menang) {
    simpan.pernahLolos = true; beri('lolos');
    if (st.sulit) beri('sulit');
    if (st.hitung.x === 0) beri('baik');
    if (st.hitung.x >= 15) beri('norem');
    if (st.saldo >= 150) beri('konglo');
    if (st.mode === 'harian' && st.kondisi && !simpan.kondisiLolos.includes(st.kondisi)) simpan.kondisiLolos.push(st.kondisi);
    if (simpan.kondisiLolos.length >= 5) beri('kondisi5');
  }
  if (simpan.streak >= 3) beri('streak3');
  if (simpan.streak >= 7) beri('streak7');
  if (URUTAN_DASAR.every((id) => simpan.koleksi[id])) beri('lengkap');
  if (st.akhir === 'legendaris') beri('emas');
  if (st.akhir === 'pertapa') beri('pertapa');
  if (st.akhir === 'kolektor') beri('kolektor');
  return baru.filter(Boolean);
}

function tampilAkhir() {
  hapusRun();
  const a = AKHIR[st.akhir], menang = !!a.menang;
  const baru = !simpan.koleksi[st.akhir];
  simpan.koleksi[st.akhir] = (simpan.koleksi[st.akhir] || 0) + 1;
  simpan.main++;
  catatStreak();
  const baruLencana = catatLencana();
  const sk = skor(st);
  if (st.mode === 'harian') { const t = tanggalWITA(); simpan.terbaik[t] = Math.max(simpan.terbaik[t] || 0, sk); }
  catatTerlihat();
  catatIngatan();
  // Kartu Emas yang belum sempat muncul (tumbang lebih dulu) dikembalikan.
  const emasBalik = emasBelumKeluar(st);
  if (emasBalik) simpan.antreEmas.unshift(emasBalik);
  tulis();
  cerita = buatCerita(st, simpan.namaPemain);
  ga('run_end', { ending: st.akhir, day: Math.min(st.hariAkhir, st.hariMaks), menang, mode: st.mode, kondisi: st.kondisi || '', jurus: st.jurus || '', sulit: st.sulit });
  setLatar(a.l);
  $('akhirBadge').textContent = menang ? 'AKHIR CERITA' : 'GAME OVER';
  $('akhirBadge').className = 'akhir-badge' + (menang ? '' : ' kalah');
  $('akhirBaru').hidden = !baru;
  $('akhirJudul').textContent = a.judul;
  $('akhirTokoh').src = gambarTokoh(a.t, a.e);
  $('akhirTeks').textContent = a.teks;
  $('akhirJulukan').textContent = julukan(st);
  $('akhirStat').innerHTML = `<div><small>${menang ? 'Bertahan' : 'Tumbang di'}</small><b>${menang ? st.hariMaks + ' hari' : 'Hari ' + st.hariAkhir}</b></div>
    <div><small>Sisa saldo</small><b>${rupiah(Math.max(0, st.saldo))}</b></div><div><small>Jurus Nekat</small><b>${st.hitung.x}x</b></div>`;
  const jml = Object.keys(simpan.koleksi).length;
  const tot = URUTAN_AKHIR.length;
  $('akhirKoleksi').textContent = `Koleksi akhir cerita: ${jml}/${tot}` + (jml < tot ? '. Masih ada yang tersembunyi.' : '. Lengkap! Kamu legenda kos.');
  // Hampir saja!
  const hb = $('hampirBox');
  if (!menang) {
    const sisa = st.hariMaks - st.hariAkhir + 1, kr = st.kurang || {};
    const baris = [`<div>Gajian tinggal <b>${sisa} hari</b> lagi.</div>`];
    if (kr.s != null) baris.push(kr.s > 0 ? `<div>Saldomu kurang <b>${rupiah(kr.s)}</b> saja.</div>` : '<div>Saldomu habis tepat di <b>Rp0</b>.</div>');
    else if (kr.k != null) baris.push(`<div>Kurang <b>${Math.max(1, kr.k)} Kenyang</b> saja untuk tetap berdiri.</div>`);
    else if (kr.n != null) baris.push(`<div>Kurang <b>${Math.max(1, kr.n)} Nama Baik</b> saja untuk tidak diusir.</div>`);
    if (sisa <= 2) baris.push('<div>Sedikit lagi. Pak RT bahkan sudah menyiapkan ucapan selamat.</div>');
    else if (sisa >= 7) baris.push('<div>Pak RT bahkan belum sempat duduk. Coba lagi, pelan-pelan.</div>');
    $('hampirJudul').textContent = sisa <= 4 ? 'Hampir saja!' : sisa <= 6 ? 'Setengah jalan!' : 'Belum apa-apa!';
    $('hampirIsi').innerHTML = baris.join('');
    hb.hidden = false;
    $('hampirBar').style.width = '0%';
    const lebar = Math.round(100 * (st.hariAkhir - 1) / st.hariMaks) + '%';
    requestAnimationFrame(() => requestAnimationFrame(() => ($('hampirBar').style.width = lebar)));
  } else hb.hidden = true;
  // Cerita hidupmu versi Pak RT
  $('ceritaJudul').textContent = '📜 ' + cerita.judul;
  $('ceritaBuka').textContent = cerita.buka;
  $('ceritaList').innerHTML = cerita.baris.map((b) => `<li>${esc(b)}</li>`).join('');
  $('ceritaTutup').textContent = cerita.tutup;
  $('ceritaNilai').textContent = `Nilai dari Pak RT: ${cerita.nilai}/10`;
  $('tblKirimKisah').href = ytShort();
  $('kodeAjak').href = ytShort();
  const jurusBaru = JURUS.filter((j) => j.buka && jurusTerbuka(j) && !simpan.jurusLihat?.includes(j.id));
  simpan.jurusLihat = JURUS.filter(jurusTerbuka).map((j) => j.id); tulis();
  const lb = $('akhirLencana');
  const baris = [...baruLencana.map((l) => `<div>${l.ikon} Lencana baru: <b>${l.nama}</b></div>`), ...jurusBaru.map((j) => `<div>${j.ikon} Jurus baru terbuka: <b>${j.nama}</b></div>`)];
  if (st.sulit === false && menang && baruLencana.some((l) => l.id === 'lolos')) baris.push('<div>🏜️ Mode <b>Akhir Bulan Kering</b> terbuka!</div>');
  if (emasBalik) baris.push('<div>✨ Kartu Emas belum sempat muncul, jadi <b>masih tersimpan</b> untuk permainan berikutnya.</div>');
  const wb = st.wargaBaru && wargaById(st.wargaBaru);
  if (wb) baris.push(`<div>${wb.ikon} Kartu warga baru: <b>${esc(wb.nama)}</b> · ${wb.id.startsWith('k_') ? esc(wb.gelar) : `Album Warga ${albumPunya().length}/${ALBUM_TOTAL}`}</div>`);
  if (albumPenuh() && !simpan.koleksi.kolektor && st.akhir !== 'kolektor') baris.push('<div>📒 Album Warga lengkap! Bertahan sampai gajian di Main Bebas untuk membuka akhir rahasia.</div>');
  lb.innerHTML = baris.join(''); lb.hidden = !baris.length;
  const bd = $('akhirBanding');
  if (st.mode === 'teman' && tantanganTeman) {
    const menangLawan = sk > tantanganTeman.skor;
    bd.hidden = false;
    bd.textContent = (menangLawan ? 'Kamu mengalahkan temanmu! Kirim balik tantangannya.' : sk === tantanganTeman.skor ? 'Seri dengan temanmu. Seimbang, seperti saldo dua anak kos.' : 'Temanmu masih lebih jago. Coba lagi?') + ` Temanmu: ${ringkasTeman()}.`;
  } else bd.hidden = true;
  const sl = $('silangBox'), S = CONFIG.silang; sl.hidden = !(menang && S && S.url && S.kode && tanggalWITA() >= (S.mulai || ''));
  if (!sl.hidden) { $('silangTeks').innerHTML = `Kamu lolos! Kode <b>${esc(S.kode)}</b> jadi modal warung di game <b>${esc(S.nama)}</b>, gratis juga.`; $('silangBuka').href = S.url; $('silangSalin').textContent = 'Salin kode'; }
  if (CONFIG.traktir && window.Traktir && !$('traktirBox').firstChild) { $('traktirBox').innerHTML = window.Traktir.html({ tautan: CONFIG.traktir, id: 'tblTraktir' }); $('tblTraktir').addEventListener('click', () => ga('klik_traktir', { ending: st.akhir })); }
  const pr = $('promoProduk');
  if (CONFIG.produk && CONFIG.produk.url) { pr.hidden = false; pr.href = CONFIG.produk.url; pr.textContent = CONFIG.produk.teks + ' ▶'; pr.onclick = () => ga('klik_produk', { ending: st.akhir }); }
  else pr.hidden = true;
  tampil('layarAkhir'); $('layarAkhir').scrollTop = 0;
  aturPasang();
  const jenisStinger = a.emas ? 'emas' : a.rahasia ? 'rahasia' : menang ? 'menang' : 'kalah';
  stinger(jenisStinger); getar(menang ? [20, 60, 20] : 80);
  setTimeout(() => bunyi('meong'), 1400);
  clearTimeout(tampilAkhir._m);
  tampilAkhir._m = setTimeout(() => { if ($('layarAkhir').classList.contains('aktif')) mainkan('santai'); }, 6500);
}
let cerita = null;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function ringkasTeman() {
  const tt = tantanganTeman; if (!tt) return '';
  const a = AKHIR[tt.akhir];
  return (tt.hari > (tt.sulit ? 14 : 10) ? 'lolos sampai gajian' : `tumbang di hari ${tt.hari}`) + (a ? ` (${a.judul})` : '');
}

function tautanTantangan() {
  const u = new URL(CONFIG.situs + '/');
  u.searchParams.set('t', st.seed); u.searchParams.set('h', Math.min(st.hariAkhir, st.hariMaks + 1));
  if (st.kondisi) u.searchParams.set('kd', st.kondisi);
  if (st.sulit) u.searchParams.set('sl', '1'); u.searchParams.set('s', Math.max(0, Math.round(st.saldo)));
  u.searchParams.set('k', st.kenyang); u.searchParams.set('n', st.nama); u.searchParams.set('e', st.akhir);
  if (st.tanggal) u.searchParams.set('tg', st.tanggal.replace(/-/g, ''));
  // kartu dari kode Short baru diganti Kartu Emas pertama di tautan, karena HP teman belum tentu punya kartunya
  const umum = (id) => (idBersama(id) ? 900 : id);
  u.searchParams.set('dk', kodeDek(st.dek.map(umum)));
  // Jejak: pilihan teman per kartu (id 2 huruf + a/b/x, huruf besar = berhasil, d/e/f = gagal)
  const KODE_GAGAL = { a: 'd', b: 'e', x: 'f' };
  const pj = st.log.filter((e) => e.id != null).slice(0, 48).map((e) => umum(e.id).toString(36).padStart(2, '0') + (e.berhasil === true ? e.kunci.toUpperCase() : e.berhasil === false ? KODE_GAGAL[e.kunci] : e.kunci)).join('');
  if (pj) u.searchParams.set('pj', pj);
  return u.toString();
}
function teksAjak() {
  const a = AKHIR[st.akhir];
  const kd = kondisiById(st.kondisi);
  const ket = st.sulit ? ' di mode Akhir Bulan Kering' : kd ? ` saat kondisi "${kd.nama}"` : '';
  return a.menang ? `Aku lolos sampai gajian di Kos Tanggal Tua${ket} dengan sisa ${rupiah(Math.max(0, st.saldo))} (${a.judul}). Kamu bisa?`
    : `Aku tumbang di hari ${st.hariAkhir} di Kos Tanggal Tua${ket} (${a.judul}). Coba kartu yang sama, kamu bisa lebih lama?`;
}

$('tblBagikan').onclick = async () => {
  bunyi('tap');
  const a = AKHIR[st.akhir];
  try {
    const cv = await buatKartuHasil({ pemain: simpan.namaPemain, latar: a.l, tokoh: `${a.t}-${a.e}`, judul: a.judul, julukan: julukan(st), menang: !!a.menang, emas: !!a.emas, hari: st.hariAkhir, hariMaks: st.hariMaks, saldo: st.saldo, kenyang: st.kenyang, nama: st.nama,
      album: `Album Warga ${albumPunya().length}/${ALBUM_TOTAL}`,
      label: st.akhir === 'kolektor' ? '📒 Album Warga lengkap' : a.emas ? '🔑 Dibuka dengan Kode Rahasia Pak RT' : st.sulit ? '🏜️ Mode Akhir Bulan Kering' : st.kondisi ? `${kondisiById(st.kondisi).ikon} Kondisi hari ini: ${kondisiById(st.kondisi).nama}` : '' });
    const hasil = await bagikanGambar(cv, teksAjak(), tautanTantangan());
    if (hasil === 'unduh') toast('Gambar tersimpan. Unggah ke story ya!');
    if (hasil !== 'batal') ga('share', { jenis: 'gambar', cara: hasil, ending: st.akhir });
  } catch (e) { toast('Gagal membuat gambar. Coba lagi.'); }
};
$('tblTantang').onclick = async () => {
  bunyi('tap');
  const hasil = await bagikanTautan(teksAjak(), tautanTantangan());
  if (hasil === 'salin') toast('Link tantangan tersalin. Tempel ke chat temanmu!');
  if (hasil !== 'batal' && hasil !== 'gagal') ga('share', { jenis: 'tautan', cara: hasil, ending: st.akhir });
};
$('tblBagikanCerita').onclick = async () => {
  bunyi('tap');
  try {
    const cv = await buatKartuCerita(cerita, AKHIR[st.akhir].l);
    const hasil = await bagikanGambar(cv, 'Kisahku di Kos Tanggal Tua versi Pak RT. Kisahmu bakal kayak apa?', tautanTantangan(), 'kisahku-kos-tanggal-tua.png');
    if (hasil === 'unduh') toast('Gambar kisahmu tersimpan. Unggah ke story ya!');
    if (hasil !== 'batal') ga('cerita_bagikan', { cara: hasil, ending: st.akhir, nilai: cerita.nilai });
  } catch (e) { toast('Gagal membuat gambar. Coba lagi.'); }
};
// Kirim kisah: salin teks lalu tautan membuka Short terbaru di tab baru (dalam satu ketukan).
$('tblKirimKisah').addEventListener('click', () => {
  const teks = teksCerita(cerita);
  try { navigator.clipboard && navigator.clipboard.writeText(teks).catch(() => {}); } catch (e) { /* abaikan */ }
  toast('Kisahmu tersalin. Tempel di kolom komentar Short Pak RT ya!', 3500);
  ga('kisah_kirim', { ending: st.akhir, ke: CONFIG.shortTerbaru ? 'short' : 'kanal' });
});
$('kodeAjak').addEventListener('click', () => ga('klik_kode_ajak', { dari: 'akhir' }));
$('tblCobaLagi').onclick = () => {
  bunyi('tap');
  const m = mainTerakhir || { mode: st.mode };
  ga('coba_lagi', { mode: m.mode, hari: st.hariAkhir });
  tutupOverlay('layarAkhir');
  if (!m.jurus) return mulaiMain(m.mode);
  mulaiRun(m.mode, m.jurus, m.nasib);
};
$('tblUlang').onclick = () => { bunyi('tap'); mulaiMain(st.mode); };
$('tblKeMenu').onclick = () => { bunyi('tap'); menu(); };
// Keluar: ronde tetap tersimpan dan bisa dilanjutkan dari menu.
function bukaKeluar() { bunyi('tap'); $('layarKeluar').classList.add('aktif'); }
$('tblKeluar').onclick = bukaKeluar;
$('tblTetapMain').onclick = () => { bunyi('tap'); tutupOverlay('layarKeluar'); };
$('tblYaKeluar').onclick = () => { bunyi('tap'); ga('run_keluar', { mode: st ? st.mode : '', hari: st ? st.hari : 0 }); menu(); };

// Tombol kembali di HP: saat bermain, tanya dulu sebelum keluar.
let abaikanPop = 0;
function pasangJebakan() { if (history.state && history.state.kos) return; try { history.pushState({ kos: 1 }, ''); } catch (e) { /* abaikan */ } }
function lepasJebakan() { if (history.state && history.state.kos) { abaikanPop++; history.back(); } }
window.addEventListener('popstate', () => {
  if (abaikanPop) { abaikanPop--; return; }
  if ($('layarAkhir').classList.contains('aktif')) { menu(); return; }
  if (st && $('layarGame').classList.contains('aktif')) {
    if ($('layarKeluar').classList.contains('aktif')) { menu(); return; } // kembali dua kali = keluar
    pasangJebakan(); bukaKeluar();
  }
});

// ---------- Koleksi ----------
function tampilKoleksi() {
  const jml = Object.keys(simpan.koleksi).length;
  const jl = LENCANA.filter((l) => simpan.lencana[l.id]).length;
  $('koleksiSub').textContent = `${jml}/${URUTAN_AKHIR.length} akhir cerita · ${albumPunya().length}/${ALBUM_TOTAL} kartu warga · ${jl}/${LENCANA.length} lencana · ${daftarJurusTerbuka().length}/${JURUS.length} jurus · dimainkan ${simpan.main} kali`;
  $('albumSub').textContent = albumPenuh() ? (simpan.koleksi.kolektor ? 'Lengkap. Semua warga Gang Kenanga mengenalmu.' : 'Lengkap! Bertahan sampai gajian di Main Bebas untuk membuka akhir rahasia Kolektor Warga.') : 'Tiap Short Kos Tanggal Tua punya kode. Masukkan di 🔑 Kode Pak RT, lalu kartu wargamu keluar bersama Kartu Emas-nya.';
  $('albumGrid').innerHTML = KODE_SHORT.map((x) => { const w = x.warga, dapat = simpan.album[w.id];
    return `<div class="lenc ${dapat ? 'dapat' : 'kunci'}"><span>${dapat ? w.ikon : '❔'}</span><div><b>${dapat ? `${esc(w.nama)} · ${esc(w.gelar)}` : '???'}</b><small>${dapat ? esc(w.teks) : `Kodenya ada di Short: ${esc(x.short)}`}</small></div></div>`; }).join('');
  // kartu warga dari Short baru: semua yang sudah didapat, ditambah beberapa petunjuk Short terbaru
  const tamu = KODE_TAMU.filter((x) => x.kode !== 'JURAGANTERAS' || simpan.album[x.warga.id]), punya = tamu.filter((x) => simpan.album[x.warga.id]), belum = tamu.filter((x) => !simpan.album[x.warga.id]).slice(-5).reverse();
  $('albumTamuJudul').hidden = $('albumTamuGrid').hidden = !(punya.length + belum.length);
  $('albumTamuGrid').innerHTML = [...punya, ...belum].map((x) => { const w = x.warga, dapat = simpan.album[w.id];
    return `<div class="lenc ${dapat ? 'dapat' : 'kunci'}"><span>${dapat ? w.ikon : '❔'}</span><div><b>${dapat ? `${esc(w.nama)} · ${esc(w.gelar)}` : '???'}</b><small>${dapat ? esc(w.teks) : `Kodenya ada di Short: ${esc(x.short)}`}</small></div></div>`; }).join('');
  $('koleksiGrid').innerHTML = URUTAN_AKHIR.map((id) => {
    const a = AKHIR[id], dapat = simpan.koleksi[id];
    return `<div class="kol ${dapat ? 'dapat' : 'kunci'}${a.emas ? ' emas' : ''}${a.rahasia || a.emas ? ' rahasia' : ''}"><img src="${gambarTokoh(a.t, a.e)}" alt="">
      <b>${dapat ? a.judul : a.emas ? '★ Emas ★' : a.rahasia ? 'Rahasia' : '???'}</b><small>${dapat ? `Didapat ${dapat}x` : a.petunjuk}</small></div>`;
  }).join('');
  $('lencanaGrid').innerHTML = LENCANA.map((l) => {
    const dapat = simpan.lencana[l.id];
    return `<div class="lenc ${dapat ? 'dapat' : 'kunci'}"><span>${dapat ? l.ikon : '🔒'}</span><div><b>${l.nama}</b><small>${l.ket}</small></div></div>`;
  }).join('');
  $('jurusGrid').innerHTML = JURUS.map((j) => {
    const buka = jurusTerbuka(j);
    return `<div class="lenc ${buka ? 'dapat' : 'kunci'}"><span>${buka ? j.ikon : '🔒'}</span><div><b>${j.nama}</b><small>${buka ? j.ket : j.syarat}</small></div></div>`;
  }).join('');
  $('layarKoleksi').classList.add('aktif'); $('layarKoleksi').scrollTop = 0;
}
$('tblKoleksi').onclick = () => { bunyi('tap'); tampilKoleksi(); };
if (CONFIG.laman) document.querySelectorAll('[data-laman]').forEach((a) => { a.href = CONFIG.laman; a.hidden = false; a.addEventListener('click', () => ga('klik_laman', { dari: a.dataset.laman })); });
document.querySelectorAll('[data-komik]').forEach((a) => a.addEventListener('click', () => ga('klik_komik', { dari: a.dataset.komik })));
$('tblTutupKoleksi').onclick = () => { bunyi('tap'); tutupOverlay('layarKoleksi'); };

// ---------- Menu ----------
function menu() {
  st = null; setLatar('teras'); tampil('layarMenu');
  lepasJebakan();
  mainkan('santai');
  const r = bacaRun();
  $('tblLanjutkan').hidden = !r;
  if (r) {
    const nm = { harian: 'Tantangan Hari Ini', bebas: 'Main Bebas', sulit: 'Akhir Bulan Kering', teman: 'Tantangan Teman' }[r.st.mode] || 'Permainan';
    $('tblLanjutkan').innerHTML = `▶ Lanjutkan permainan<small>${nm}, Hari ${Math.max(1, r.st.hari)}/${r.st.hariMaks}</small>`;
  }
  $('tblProfil').textContent = simpan.namaPemain ? '👤 ' + simpan.namaPemain : '👤';
  aturPasang();
  $('jmlKoleksi').textContent = `(${Object.keys(simpan.koleksi).length}/${URUTAN_AKHIR.length})`;
  $('tblKode').textContent = tiketEmas() > 0 ? `✨ ${tiketEmas()} Kartu Emas siap` : '🔑 Kode Pak RT';
  $('tblKode').classList.toggle('ada', tiketEmas() > 0);
  const hariIni = tanggalWITA();
  const aktifStreak = simpan.hariTerakhir === hariIni || simpan.hariTerakhir === tanggalWITA(-1) ? simpan.streak : 0;
  $('infoStreak').textContent = aktifStreak ? `🔥 ${aktifStreak} hari beruntun main` : 'Kartu tantangan harian sama untuk semua orang';
  $('tblHarian').textContent = simpan.terbaik[hariIni] ? 'Tantangan Hari Ini (ulangi)' : 'Tantangan Hari Ini';
  const kd = kondisiHarian(hariIni);
  $('kondisiHari').innerHTML = `<b>${kd.ikon} Kondisi hari ini: ${kd.nama}</b><small>${kd.ket}</small>`;
  $('kondisiHari').hidden = false;
  const sb = $('tblSulit');
  sb.disabled = !simpan.pernahLolos;
  sb.textContent = simpan.pernahLolos ? '🏜️ Akhir Bulan Kering (Rp100.000, 14 hari)' : '🔒 Akhir Bulan Kering: lolos sekali untuk membuka';
  $('tblSuara').textContent = suaraNyala() ? '🔊' : '🔇';
  const b = $('bannerTantang');
  if (tantanganTeman) {
    const tt = tantanganTeman, a = AKHIR[tt.akhir];
    b.hidden = false;
    b.innerHTML = tt.hari > (tt.sulit ? 14 : 10)
      ? `Temanmu menantangmu! Dia <b>lolos sampai gajian</b> dengan sisa <b>${rupiah(tt.saldo)}</b>${a ? ` (${a.judul})` : ''}. Kartunya sama persis. Bisa lebih baik?`
      : `Temanmu menantangmu! Dia <b>tumbang di hari ${tt.hari}</b>${a ? ` (${a.judul})` : ''}. Kartunya sama persis. Bisa lebih lama?`;
    $('tblHarian').textContent = 'Terima Tantangan Teman';
    const kt = kondisiById(tt.kondisi);
    if (kt || tt.sulit) $('kondisiHari').innerHTML = `<b>${tt.sulit ? '🏜️ Akhir Bulan Kering' : kt.ikon + ' Kondisi: ' + kt.nama}</b><small>${tt.sulit ? 'Rp100.000 untuk 14 hari.' : kt.ket}</small>`;
    $('tblHarian').dataset.mode = 'teman';
  } else { b.hidden = true; $('tblHarian').dataset.mode = 'harian'; }
}
$('tblHarian').onclick = () => { bunyi('tap'); mulaiMain($('tblHarian').dataset.mode || 'harian'); };
$('tblLanjutkan').onclick = () => { bunyi('tap'); siapkan(); lanjutkanRun(); };
$('tblBebas').onclick = () => { bunyi('tap'); mulaiMain('bebas'); };
$('tblSulit').onclick = () => { if (!simpan.pernahLolos) return; bunyi('tap'); mulaiMain('sulit'); };
function gantiSuara() {
  siapkan(); simpan.suara = !suaraNyala(); setSuara(simpan.suara); tulis();
  $('tblSuara').textContent = $('tblSuaraGame').textContent = simpan.suara ? '🔊' : '🔇';
  bunyi('meong');
}
$('tblSuara').onclick = gantiSuara;
$('tblSuaraGame').onclick = gantiSuara;
$('tblSuaraGame').textContent = suaraNyala() ? '🔊' : '🔇';

// ---------- Kode Rahasia Pak RT ----------
const normalKode = (t) => String(t || '').trim().toUpperCase().replace(/\s+/g, '');
const kodeSah = () => [...SEMUA_KODE().map((x) => x.kode), ...(CONFIG.kodeRahasia || []).map(normalKode)].filter((k) => k && !k.startsWith('ISI-'));
$('tblKode').onclick = () => {
  bunyi('tap');
  $('inputKode').value = ''; $('kodePesan').hidden = true;
  $('kodeTonton').href = ytShort();
  if (tiketEmas() > 0) { $('kodePesan').hidden = false; $('kodePesan').className = 'kode-pesan ok'; $('kodePesan').textContent = `✨ Kamu punya ${tiketEmas()} Kartu Emas yang menunggu (satu per permainan). Mainkan Main Bebas atau Akhir Bulan Kering untuk memakainya.`; }
  $('kodeAlbum').textContent = `📒 Album Warga ${albumPunya().length}/${ALBUM_TOTAL}`;
  $('layarKode').classList.add('aktif');
};
$('silangSalin').onclick = () => { const b = $('silangSalin'), k = CONFIG.silang.kode, ok = () => { b.textContent = '✓ Tersalin'; }; bunyi('tap'); try { navigator.clipboard.writeText(k).then(ok, () => { b.textContent = k; }); } catch (e) { b.textContent = k; } ga('kode_silang_salin', { kode: k }); };
$('silangBuka').addEventListener('click', () => ga('klik_silang', { game: 'mampir_dulu' }));
$('tblPakaiKode').onclick = async () => {
  const kode = normalKode($('inputKode').value), pesan = $('kodePesan');
  pesan.hidden = false;
  if (!kode) { pesan.className = 'kode-pesan gagal'; pesan.textContent = 'Ketik dulu kodenya.'; return; }
  if (simpan.kodeDipakai.includes(kode)) { pesan.className = 'kode-pesan gagal'; pesan.textContent = 'Kode ini sudah kamu pakai. Tunggu kode baru di Short berikutnya.'; ga('kode_tukar', { hasil: 'sudah' }); bunyi('gagal'); return; }
  // kode baru yang belum ada di HP: ambil daftar terbaru dulu, baru dinilai
  if (!kodeSah().includes(kode)) {
    const t = $('tblPakaiKode'); if (t.disabled) return;
    t.disabled = true; pesan.className = 'kode-pesan'; pesan.textContent = 'Memeriksa kode terbaru…';
    const dapat = await segarkanKode(true); t.disabled = false;
    if (!$('layarKode').classList.contains('aktif')) return;
    if (!dapat && !kodeSah().includes(kode)) { pesan.className = 'kode-pesan gagal'; pesan.textContent = 'Kode belum bisa diperiksa. Sambungkan internet, lalu coba lagi.'; ga('kode_tukar', { hasil: 'offline' }); bunyi('gagal'); return; }
  }
  if (!kodeSah().includes(kode)) { pesan.className = 'kode-pesan gagal'; pesan.textContent = 'Kode tidak dikenal. Cek lagi komentar sematan atau akhir video Short terbaru Kos Tanggal Tua.'; ga('kode_tukar', { hasil: 'salah' }); bunyi('gagal'); getar([30, 40, 30]); return; }
  simpan.kodeDipakai.push(kode); simpan.antreEmas.push(kode); tulis();
  const dk = dataKode(kode), ke = dk && KARTU.find((x) => x.id === dk.kartu);
  pesan.className = 'kode-pesan ok';
  pesan.textContent = `✨ Kode diterima! Kartu Emas "${ke ? namaEmas(ke) : 'Pak RT Turun Tangan'}" menunggumu di permainan Main Bebas berikutnya${tiketEmas() > 1 ? ` (antrean ${tiketEmas()} kartu, satu per permainan)` : ''}.${dk ? ` Saat kartunya keluar, kartu warga ${dk.warga.nama} masuk Album Warga.` : ''} Terima bantuannya dan bertahan sampai gajian untuk membuka akhir rahasia.`;
  $('kodeAlbum').textContent = `📒 Album Warga ${albumPunya().length}/${ALBUM_TOTAL}`;
  bunyi('menang'); getar([20, 60, 20]);
  ga('kode_tukar', { hasil: 'ok', kode });
  $('tblKode').textContent = `✨ ${tiketEmas()} Kartu Emas siap`; $('tblKode').classList.add('ada');
};
$('inputKode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('tblPakaiKode').click(); });
$('kodeTonton').addEventListener('click', () => ga('klik_kode_ajak', { dari: 'kode' }));
$('tblTutupKode').onclick = () => { bunyi('tap'); tutupOverlay('layarKode'); };

// ---------- Nama pemain & hapus data ----------
const rapikanNama = (t) => String(t || '').replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
let setelahProfil = null;
function bukaProfil(awal, lalu) {
  setelahProfil = lalu || null;
  $('profilJudul').textContent = awal ? 'Siapa namamu?' : 'Namamu di kos';
  $('profilSub').textContent = awal ? 'Pak RT mencatat nama penghuni baru. Namamu muncul di kisah versi Pak RT dan di kartu hasil yang kamu bagikan.'
    : 'Namamu muncul di kisah versi Pak RT dan di kartu hasil. Kosongkan kalau tidak mau memakai nama.';
  $('inputNama').value = simpan.namaPemain || '';
  $('tblLewatiNama').textContent = awal ? 'Lewati' : 'Kembali';
  $('profilReset').hidden = awal;
  $('tblReset').classList.remove('yakin'); $('tblReset').textContent = 'Hapus semua data game';
  $('layarProfil').classList.add('aktif'); $('layarProfil').scrollTop = 0;
}
function tutupProfil() {
  simpan.namaDitanya = true; tulis();
  tutupOverlay('layarProfil');
  $('tblProfil').textContent = simpan.namaPemain ? '👤 ' + simpan.namaPemain : '👤';
  const lalu = setelahProfil; setelahProfil = null;
  if (lalu) lalu();
}
$('tblProfil').onclick = () => { bunyi('tap'); bukaProfil(false); };
$('tblSimpanNama').onclick = () => {
  bunyi('tap');
  const lama = simpan.namaPemain;
  simpan.namaPemain = rapikanNama($('inputNama').value);
  if (simpan.namaPemain && simpan.namaPemain !== lama) { toast(`Pak RT mencatat: ${simpan.namaPemain}`); ga('nama_isi', {}); }
  tutupProfil();
};
$('inputNama').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('tblSimpanNama').click(); });
$('tblLewatiNama').onclick = () => { bunyi('tap'); tutupProfil(); };
let resetSiap = 0;
$('tblReset').onclick = () => {
  const b = $('tblReset');
  if (Date.now() - resetSiap > 5000) {
    resetSiap = Date.now(); b.classList.add('yakin'); b.textContent = 'Yakin? Ketuk sekali lagi untuk menghapus';
    bunyi('gagal'); getar(30);
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('yakin'); b.textContent = 'Hapus semua data game'; }, 5000);
    return;
  }
  resetSiap = 0; clearTimeout(b._t);
  const tetap = { suara: simpan.suara, namaPemain: simpan.namaPemain, namaDitanya: simpan.namaDitanya, kodeDipakai: simpan.kodeDipakai, antreEmas: simpan.antreEmas, album: simpan.album, infoTua: simpan.infoTua };
  for (const k of Object.keys(simpan)) delete simpan[k];
  Object.assign(simpan, AWAL(), tetap);
  hapusRun(); tulis();
  ga('data_reset', {});
  setelahProfil = null; tutupOverlay('layarProfil');
  menu(); toast('Semua data game dihapus. Selamat datang lagi, penghuni baru!', 3000);
};

// ---------- Pasang di HP ----------
let promptPasang = null;
const sudahTerpasang = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Muncul setelah pemain menamatkan satu ronde, dan hilang kalau game sudah terpasang.
function aturPasang() {
  const ok = !sudahTerpasang() && simpan.main > 0 && (!!promptPasang || iOS);
  $('tblPasang').hidden = !ok; $('tblPasangAkhir').hidden = !ok;
}
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptPasang = e; aturPasang(); });
window.addEventListener('appinstalled', () => { promptPasang = null; aturPasang(); ga('pasang', { hasil: 'terpasang' }); });
async function pasang(dari) {
  bunyi('tap');
  if (promptPasang) {
    const p = promptPasang;
    p.prompt();
    try { const r = await p.userChoice; ga('pasang', { hasil: r.outcome, dari }); if (r.outcome === 'accepted') promptPasang = null; } catch (e) { /* abaikan */ }
    aturPasang();
  } else if (iOS) { $('layarPasang').classList.add('aktif'); ga('pasang', { hasil: 'petunjuk_ios', dari }); }
}
$('tblPasang').onclick = () => pasang('menu');
$('tblPasangAkhir').onclick = () => pasang('akhir');
$('tblTutupPasang').onclick = () => { bunyi('tap'); tutupOverlay('layarPasang'); };

// ---------- Mulai ----------
function bacaTantangan() {
  const p = new URLSearchParams(location.search);
  const seed = p.get('t');
  if (!seed || seed.length > 80) return null;
  const sulit = p.get('sl') === '1';
  const hari = Math.max(1, Math.min(sulit ? 15 : 11, parseInt(p.get('h'), 10) || 1));
  const kondisi = kondisiById(p.get('kd')) ? p.get('kd') : null;
  const saldo = Math.max(0, Math.min(9999, parseInt(p.get('s'), 10) || 0));
  const k = Math.max(0, Math.min(100, parseInt(p.get('k'), 10) || 0)), n = Math.max(0, Math.min(100, parseInt(p.get('n'), 10) || 0));
  const akhir = AKHIR[p.get('e')] ? p.get('e') : null;
  const tg = /^\d{8}$/.test(p.get('tg') || '') ? p.get('tg').replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3') : '';
  const dek = bacaDek(p.get('dk'), (sulit ? ATUR.sulit.hari : ATUR.hari) * ATUR.perHari);
  const jejak = {};
  const pj = p.get('pj') || '';
  if (/^([0-9a-z]{2}[abxABXdef])+$/.test(pj) && pj.length <= 48 * 3) {
    const BALIK = { d: ['a', false], e: ['b', false], f: ['x', false] };
    for (const m of pj.match(/.../g)) {
      const id = parseInt(m.slice(0, 2), 36), c = m[2];
      if (jejak[id]) continue;
      jejak[id] = BALIK[c] ? { k: BALIK[c][0], b: BALIK[c][1] } : /[ABX]/.test(c) ? { k: c.toLowerCase(), b: true } : { k: c, b: null };
    }
  }
  return { seed, hari, saldo, akhir, sulit, kondisi, tanggal: tg, dek, jejak, skor: hari * 1e6 + saldo * 1000 + k + n };
}

(async function init() {
  tantanganTeman = bacaTantangan();
  if (tantanganTeman) ga('challenge_open', { ending_teman: tantanganTeman.akhir || '' });
  isiSosmed();
  setLatar('teras');
  await muatAset();
  menu();
  setTimeout(() => segarkanKode(), 1500);
  document.addEventListener('pointerdown', () => siapkan(), { once: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
