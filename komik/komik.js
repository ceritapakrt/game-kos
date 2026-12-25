// Kasus Kos: perpustakaan dan pembaca flipbook komik Kos Tanggal Tua.
// Semua episode dibaca dari data/komik.json (diisi tombol "Kirim ke flipbook" di Studio Episode).
// Gratis, tanpa login, tanpa server. Tidak memakai service worker game (sw.js melewati folder /komik/).
import { CONFIG } from '../js/config.js';

const $ = (id) => document.getElementById(id);
const nn = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KUNCI = 'komik_';
const simpan = (k, v) => { try { localStorage.setItem(KUNCI + k, JSON.stringify(v)); } catch (e) { /* mode privat */ } };
const baca = (k, d) => { try { const v = localStorage.getItem(KUNCI + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Google Analytics 4 (ID sama dengan game) ----------
if (CONFIG.ga4) {
  const s = document.createElement('script'); s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4);
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date()); window.gtag('config', CONFIG.ga4);
}
const ga = (nama, data) => { if (CONFIG.ga4 && window.gtag) window.gtag('event', nama, Object.assign({ sumber: 'komik' }, data || {})); };

// ---------- Tautan ikuti (sama dengan game) ----------
const IKON = {
  instagram: '<svg viewBox="0 0 24 24"><path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM12 2.2c-2.7 0-3 0-4 .1C3.6 2.5 2.5 4.2 2.3 8c-.1 1-.1 1.3-.1 4s0 3 .1 4c.2 3.8 1.3 5.5 5.7 5.7 1 .1 1.3.1 4 .1s3 0 4-.1c3.8-.2 5.5-1.3 5.7-5.7.1-1 .1-1.3.1-4s0-3-.1-4c-.2-3.8-1.3-5.5-5.7-5.7-1-.1-1.3-.1-4-.1zm0 1.8c2.6 0 2.9 0 4 .1 2.6.1 3.8 1.3 3.9 3.9.1 1 .1 1.4.1 4s0 2.9-.1 4c-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.4.1-4 .1s-2.9 0-4-.1C5.4 19.8 4.2 18.6 4.1 16 4 15 4 14.6 4 12s0-2.9.1-4C4.2 5.4 5.4 4.2 8 4.1c1-.1 1.4-.1 4-.1z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.1-2.8V9a6.2 6.2 0 1 0 5.4 6.2V8.6a7.9 7.9 0 0 0 4.4 1.4V6.7a4.5 4.5 0 0 1-4.4-4.7z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9a15.5 15.5 0 0 1 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>',
};
const KELAS = { instagram: 'ig', tiktok: 'tt', youtube: 'yt', facebook: 'fb' };
const ikuti = () => Object.entries(CONFIG.akun || {}).filter(([, u]) => u)
  .map(([k, u]) => `<a class="${KELAS[k]}" href="${esc(u)}" target="_blank" rel="noopener" data-akun="${k}">${IKON[k] || ''} ${k === 'youtube' ? 'Kos Tanggal Tua' : k === 'facebook' ? 'Cerita Pak RT' : 'Ikuti'}</a>`).join('');
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-akun]'); if (a) ga('klik_akun', { akun: a.dataset.akun });
  const g = e.target.closest('[data-game]'); if (g) ga('klik_main_game', { dari: g.dataset.game });
  const t = e.target.closest('.tk-tombol'); if (t) ga('klik_traktir', { dari: t.dataset.klik });
});

// Tombol Traktir Pak RT (../js/traktir.js, sama dengan game). Kosongkan CONFIG.traktir untuk menyembunyikannya.
const traktir = (dari) => (CONFIG.traktir && window.Traktir ? `<div class="traktir-komik">${window.Traktir.html({ tautan: CONFIG.traktir, klik: dari })}</div>` : '');

// ---------- Data ----------
let DATA = null;
let DAFTAR = []; // semua episode berurutan: volume naik, episode naik
const urlGbr = (ep, src) => src + (ep.rev ? '?r=' + encodeURIComponent(ep.rev) : '');

async function muatData() {
  const r = await fetch('data/komik.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  DATA = await r.json();
  const vols = (Array.isArray(DATA.volume) ? DATA.volume : []).filter((v) => v && Number(v.no) > 0)
    .sort((a, b) => a.no - b.no);
  DAFTAR = [];
  for (const v of vols) {
    v.episode = (Array.isArray(v.episode) ? v.episode : []).filter((e) => e && e.id && Array.isArray(e.halaman) && e.halaman.length)
      .sort((a, b) => a.no - b.no);
    v.episode.forEach((e) => { e.vol = v; DAFTAR.push(e); });
  }
  DATA.volume = vols.filter((v) => v.episode.length);
}
const cariEp = (id) => DAFTAR.find((e) => e.id === id);
const labelEp = (e) => `Volume ${nn(e.vol.no)} · Episode ${nn(e.no)}`;

// ---------- Perpustakaan ----------
function statusBaca(e) {
  if (baca('selesai_' + e.id, false)) return { kelas: 'selesai', teks: 'Selesai ✓', p: 1 };
  const h = baca('hal_' + e.id, 0);
  if (h > 0) return { kelas: 'lanjut', teks: 'Lanjut hal ' + (h + 1), p: h / e.halaman.length };
  const baru = e.tanggal && (Date.now() - new Date(e.tanggal + 'T00:00:00').getTime()) < 7 * 864e5;
  return baru ? { kelas: '', teks: 'Baru', p: 0 } : null;
}
// Rak: sampul tiap volume. Ketuk sampul → halaman volume berisi daftar episodenya.
const sampulVol = (v) => v.sampul ? v.sampul + (v.rev ? '?r=' + encodeURIComponent(v.rev) : '') : urlGbr(v.episode[0], v.episode[0].sampul || v.episode[0].halaman[0].src);
const bonusVol = (v) => v.episode.reduce((n, e) => n + e.halaman.filter((h) => h.bonus).length, 0);
function statusVol(v) {
  const selesai = v.episode.filter((e) => baca('selesai_' + e.id, false)).length;
  if (selesai === v.episode.length) return { kelas: 'selesai', teks: 'Tamat ✓' };
  if (selesai || v.episode.some((e) => baca('hal_' + e.id, 0) > 0)) return { kelas: 'lanjut', teks: `${selesai}/${v.episode.length} dibaca` };
  const baru = v.episode.some((e) => e.tanggal && (Date.now() - new Date(e.tanggal + 'T00:00:00').getTime()) < 7 * 864e5);
  return baru ? { kelas: '', teks: 'Baru' } : null;
}
function kartuEp(e) {
  const st = statusBaca(e), b = e.halaman.filter((h) => h.bonus).length;
  return `<a class="kartu-ep" href="#${esc(e.id)}" data-ep="${esc(e.id)}">
    <div class="gbr"><img loading="lazy" src="${esc(urlGbr(e, e.sampul || e.halaman[0].src))}" alt="Sampul episode ${nn(e.no)}">
      <span class="no">Ep ${nn(e.no)}</span>${st ? `<span class="tanda ${st.kelas}">${st.teks}</span>` : ''}
      ${st && st.p > 0 ? `<div class="jalur-kecil"><i style="width:${Math.round(st.p * 100)}%"></i></div>` : ''}</div>
    <div class="teks"><div class="judul">${esc(e.judul || 'Episode ' + nn(e.no))}</div>
      ${e.teaser ? `<div class="teaser">${esc(e.teaser)}</div>` : ''}
      ${b ? `<span class="bonus">+${b} halaman bonus</span>` : ''}</div></a>`;
}
let VOL = null; // volume yang sedang dibuka (null = rak)
function gambarPerpus() {
  const wadah = $('isiPerpus');
  $('ikutiPerpus').innerHTML = ikuti();
  $('lompatVol').hidden = true;
  document.querySelector('.sampul-situs').hidden = !!VOL;
  if (!DATA.volume.length) {
    wadah.innerHTML = `<div class="kosong"><img src="../aset/tokoh/pakrt-santai.webp" alt="Pak RT, kucing oranye">
      <p><b>Kasus pertama sedang ditulis.</b><br>Sambil menunggu, coba bertahan sampai gajian.</p>
      <a class="btn utama" href="../" data-game="kosong">🎮 Main game</a></div>`;
    return;
  }
  if (VOL) {
    const v = VOL, bonus = bonusVol(v);
    wadah.innerHTML = `<section class="hal-volume">
      <a class="ke-rak" href="#" data-rak="1">◀ Rak komik</a>
      <div class="vol-atas">
        <img class="vol-sampul-besar" src="${esc(sampulVol(v))}" alt="Sampul Volume ${nn(v.no)}">
        <div class="vol-info">
          <span class="nomor">Volume ${nn(v.no)}</span>
          <h2>${esc(v.judul || 'Volume ' + nn(v.no))}</h2>
          ${v.genre ? `<span class="genre">${esc(v.genre)}</span>` : ''}
          <span class="info">${v.episode.length} episode${bonus ? ` · ${bonus} halaman bonus` : ''}</span>
          ${v.deskripsi ? `<p class="ket">${esc(v.deskripsi)}</p>` : ''}
          <a class="btn utama mulai-vol" href="#${esc((v.episode.find((e) => !baca('selesai_' + e.id, false)) || v.episode[0]).id)}" data-ep="1">${v.episode.some((e) => baca('selesai_' + e.id, false) || baca('hal_' + e.id, 0) > 0) ? '▶ Lanjut baca' : '▶ Mulai baca'}</a>
        </div>
      </div>
      <h3 class="judul-daftar">Daftar episode</h3>
      <div class="grid-ep">${v.episode.map(kartuEp).join('')}</div>
    </section>`;
    return;
  }
  wadah.innerHTML = `<h2 class="judul-rak">Rak komik</h2><div class="rak">${DATA.volume.map((v) => {
    const st = statusVol(v), bonus = bonusVol(v);
    return `<a class="kartu-vol" href="#vol-${nn(v.no)}" data-vol="${v.no}">
      <div class="gbr"><img loading="lazy" src="${esc(sampulVol(v))}" alt="Sampul Volume ${nn(v.no)}">
        <span class="no">Vol ${nn(v.no)}</span>${st ? `<span class="tanda ${st.kelas}">${st.teks}</span>` : ''}</div>
      <div class="teks"><div class="judul">${esc(v.judul || 'Volume ' + nn(v.no))}</div>
        <div class="meta">${v.genre ? `<span class="genre">${esc(v.genre)}</span>` : ''}<span>${v.episode.length} episode${bonus ? ` · +${bonus} bonus` : ''}</span></div></div></a>`;
  }).join('')}</div>${traktir('komik_rak')}`;
}
$('isiPerpus').addEventListener('click', (e) => {
  const a = e.target.closest('[data-rak]'); if (!a) return;
  e.preventDefault();
  if (dariRak) { dariRak = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); rute(); }
});
let dariRak = false;
document.addEventListener('click', (e) => { const v = e.target.closest('[data-vol]'); if (v) { dariRak = true; ga('komik_volume', { volume: +v.dataset.vol }); } });

// ---------- Suara balik halaman (Web Audio, tanpa file) ----------
let actx = null, suara = baca('suara', false);
function bunyi() {
  if (!suara) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
    const dur = 0.22, n = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(t * 40)); }
    const src = actx.createBufferSource(); src.buffer = buf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; const t0 = actx.currentTime;
    f.frequency.setValueAtTime(3200, t0); f.frequency.exponentialRampToValueAtTime(900, t0 + dur);
    const g = actx.createGain(); g.gain.value = 0.35;
    src.connect(f); f.connect(g); g.connect(actx.destination); src.start();
  } catch (e) { /* abaikan */ }
}
function tombolSuara() { $('tblSuara').textContent = suara ? '🔊' : '🔇'; $('tblSuara').setAttribute('aria-pressed', String(suara)); }

// ---------- Pembaca ----------
const B = { ep: null, idx: 0, sibuk: false, tercapai: new Set(), tamatDicatat: false };
const jumlah = () => B.ep.halaman.length; // indeks jumlah() = halaman "Tamat"

function htmlMuka(i) {
  const ep = B.ep;
  if (i >= jumlah()) {
    const pos = DAFTAR.indexOf(ep), berikut = DAFTAR[pos + 1], ajakan = traktir('komik_tamat');
    return `<div class="tamat">
      <div class="kecil-atas">${esc(labelEp(ep))}</div>
      <h2>Tamat</h2>
      ${ajakan ? '' : '<img class="kucing" src="../aset/tokoh/pakrt-santai.webp" alt="">'}
      ${berikut ? `<div class="berikut">Berikutnya: ${esc(labelEp(berikut))}<br><b>${esc(berikut.judul || '')}</b></div>
        <button class="btn utama" data-aksi="berikut">Baca episode berikutnya ▶</button>`
        : '<div class="berikut">Episode baru menyusul. Ikuti Kos Tanggal Tua supaya tidak ketinggalan.</div>'}
      <a class="btn" href="../" data-game="tamat">🎮 Main game: Bertahan Sampai Gajian</a>
      <div class="ikuti-list">${ikuti()}</div>
      <div style="display:flex;gap:8px;width:100%;max-width:330px">
        <button class="btn tipis" style="flex:1" data-aksi="bagikan">Bagikan</button>
        <button class="btn tipis" style="flex:1" data-aksi="daftar">Daftar episode</button></div>
      ${ajakan}
    </div>`;
  }
  const h = ep.halaman[i];
  return `<img src="${esc(urlGbr(ep, h.src))}" alt="Halaman ${i + 1}" decoding="async">${h.bonus ? '<div class="pita-bonus">BONUS<small>khusus di sini</small></div>' : ''}`;
}
function pramuat(i) { for (const j of [i + 1, i + 2, i - 1]) { const h = B.ep.halaman[j]; if (h) { const im = new Image(); im.src = urlGbr(B.ep, h.src); } } }
function catat(i) {
  const n = jumlah();
  $('jalurIsi').style.width = (Math.min(i + 1, n) / n * 100) + '%';
  $('nomorHal').textContent = i >= n ? 'Tamat' : `${i + 1} / ${n}${B.ep.halaman[i].bonus ? ' · bonus' : ''}`;
  $('tblMundur').disabled = i <= 0;
  $('tblMaju').disabled = i >= n;
  if (i < n) {
    simpan('hal_' + B.ep.id, i);
    if (!B.tercapai.has(i)) { B.tercapai.add(i); ga('komik_halaman', { episode_id: B.ep.id, halaman: i + 1, bonus: !!B.ep.halaman[i].bonus }); }
  } else {
    simpan('hal_' + B.ep.id, 0); simpan('selesai_' + B.ep.id, true);
    if (!B.tamatDicatat) { B.tamatDicatat = true; ga('komik_tamat', { episode_id: B.ep.id, volume: B.ep.vol.no, episode: B.ep.no }); }
  }
  pramuat(i);
}
function tampilkan(i) { B.idx = i; $('halBawah').innerHTML = htmlMuka(i); catat(i); }

function ukurBuku() {
  const p = $('panggung'), w = p.clientWidth - 20, h = p.clientHeight - 8;
  const lebar = Math.max(120, Math.min(w, h * 0.8));
  $('buku').style.width = lebar + 'px'; $('buku').style.height = (lebar * 1.25) + 'px';
}
addEventListener('resize', () => { if (B.ep) ukurBuku(); });

// Balik halaman: "pembalik" berputar pada tepi kiri. Maju: 0° → -180°. Mundur: -180° → 0°.
const pb = () => $('pembalik');
function setSudut(sudut, jalan) {
  pb().classList.toggle('jalan', !!jalan); $('bayang').classList.toggle('jalan', !!jalan);
  pb().style.transform = `rotateY(${sudut}deg)`;
  $('bayang').style.opacity = String(0.45 * (1 - Math.abs(sudut) / 180) * (sudut === 0 ? 0 : 1));
}
function mulaiBalik(arah) {
  if (arah > 0) { $('halBawah').innerHTML = htmlMuka(B.idx + 1); $('mukaDepan').innerHTML = htmlMuka(B.idx); }
  else { $('mukaDepan').innerHTML = htmlMuka(B.idx - 1); }
  pb().hidden = false;
}
function selesaiBalik(arah, jadi) {
  const akhir = arah > 0 ? (jadi ? -180 : 0) : (jadi ? 0 : -180);
  const tuntas = () => {
    pb().hidden = true; setSudut(0, false); $('bayang').style.opacity = '0';
    const baru = jadi ? B.idx + arah : B.idx;
    tampilkan(baru); B.sibuk = false;
  };
  if (kurangGerak) return tuntas();
  setSudut(akhir, true);
  let beres = false; const sekali = () => { if (!beres) { beres = true; tuntas(); } };
  pb().addEventListener('transitionend', sekali, { once: true });
  setTimeout(sekali, 600);
}
function balik(arah) {
  if (B.sibuk || !B.ep) return;
  const tujuan = B.idx + arah; if (tujuan < 0 || tujuan > jumlah()) return;
  B.sibuk = true; bunyi(); mulaiBalik(arah);
  if (kurangGerak) return selesaiBalik(arah, true);
  setSudut(arah > 0 ? 0 : -180, false);
  requestAnimationFrame(() => requestAnimationFrame(() => selesaiBalik(arah, true)));
}

// geser dengan jari / tetikus: halaman mengikuti jari
const G = { aktif: false, x0: 0, y0: 0, t0: 0, arah: 0, p: 0 };
$('buku').addEventListener('pointerdown', (e) => {
  if (B.sibuk || e.target.closest('a,button')) return;
  Object.assign(G, { aktif: true, x0: e.clientX, y0: e.clientY, t0: performance.now(), arah: 0, p: 0 });
});
addEventListener('pointermove', (e) => {
  if (!G.aktif) return;
  const dx = e.clientX - G.x0, dy = e.clientY - G.y0;
  if (!G.arah) {
    if (Math.abs(dx) < 10) return;
    if (Math.abs(dy) > Math.abs(dx)) { G.aktif = false; return; }
    const arah = dx < 0 ? 1 : -1, tujuan = B.idx + arah;
    if (tujuan < 0 || tujuan > jumlah()) { G.aktif = false; return; }
    G.arah = arah; B.sibuk = true; mulaiBalik(arah);
  }
  const lebar = $('buku').clientWidth;
  G.p = Math.max(0, Math.min(1, (G.arah > 0 ? -dx : dx) / lebar));
  setSudut(G.arah > 0 ? -180 * G.p : -180 * (1 - G.p), false);
});
function lepas(e) {
  if (!G.aktif) return; G.aktif = false;
  if (!G.arah) { // ketukan: kanan = maju, kiri = mundur
    const r = $('buku').getBoundingClientRect();
    if (e.type === 'pointerup' && Math.abs(e.clientY - G.y0) < 10) balik(e.clientX - r.left > r.width * 0.33 ? 1 : -1);
    return;
  }
  const cepat = G.p / Math.max(1, performance.now() - G.t0) > 0.0015;
  bunyi(); selesaiBalik(G.arah, G.p > 0.3 || (cepat && G.p > 0.08));
}
addEventListener('pointerup', lepas);
addEventListener('pointercancel', lepas);

addEventListener('keydown', (e) => {
  if ($('baca').hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); balik(1); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); balik(-1); }
  else if (e.key === 'Escape') tutup();
});
$('tblMaju').onclick = () => balik(1);
$('tblMundur').onclick = () => balik(-1);
$('tblTutup').onclick = () => tutup();
$('tblSuara').onclick = () => { suara = !suara; simpan('suara', suara); tombolSuara(); if (suara) bunyi(); };
$('tblDariAwal').onclick = () => { $('lanjutKah').hidden = true; tampilkan(0); };
$('halBawah').addEventListener('click', async (e) => {
  const t = e.target.closest('[data-aksi]'); if (!t) return;
  const aksi = t.dataset.aksi;
  if (aksi === 'berikut') { const b = DAFTAR[DAFTAR.indexOf(B.ep) + 1]; if (b) { ga('komik_lanjut', { dari: B.ep.id, ke: b.id }); location.replace('#' + b.id); } }
  else if (aksi === 'daftar') tutup();
  else if (aksi === 'bagikan') {
    const url = location.origin + location.pathname + '#' + B.ep.id, teks = `Kasus Kos ${labelEp(B.ep)}: ${B.ep.judul || ''}`;
    ga('share', { jenis: 'komik', episode_id: B.ep.id });
    try { if (navigator.share) await navigator.share({ title: teks, text: teks, url }); else { await navigator.clipboard.writeText(url); toast('Tautan episode tersalin'); } }
    catch (er) { /* dibatalkan */ }
  }
});

let dariPerpus = false;
function buka(ep, halAwal) {
  B.ep = ep; B.tercapai = new Set(); B.tamatDicatat = false; B.sibuk = false;
  pb().hidden = true; setSudut(0, false);
  $('bacaVol').textContent = labelEp(ep);
  $('bacaJudul').textContent = ep.judul || 'Episode ' + nn(ep.no);
  document.title = `${ep.judul || 'Episode ' + nn(ep.no)} · Kasus Kos`;
  $('baca').hidden = false; document.body.classList.add('baca-buka');
  tombolSuara(); ukurBuku();
  const simpanan = baca('hal_' + ep.id, 0);
  let awal = halAwal != null ? halAwal : (simpanan > 0 && simpanan < jumlah() ? simpanan : 0);
  awal = Math.max(0, Math.min(awal, jumlah() - 1));
  ga('komik_buka', { episode_id: ep.id, volume: ep.vol.no, episode: ep.no, judul: ep.judul || '' });
  tampilkan(awal);
  $('lanjutKah').hidden = !(halAwal == null && awal > 0);
  if (awal > 0 && halAwal == null) { $('lanjutTeks').textContent = 'Lanjut dari halaman ' + (awal + 1); setTimeout(() => { $('lanjutKah').hidden = true; }, 5000); }
}
function tutup() {
  if (dariPerpus) { dariPerpus = false; history.back(); return; }
  // Dibuka langsung dari tautan: tutup ke halaman volumenya.
  const v = B.ep && B.ep.vol;
  history.replaceState(null, '', location.pathname + location.search + (v ? '#vol-' + nn(v.no) : '')); rute();
}
function tutupTampilan(vol) {
  const dariBaca = !!B.ep;
  $('baca').hidden = true; document.body.classList.remove('baca-buka'); $('lanjutKah').hidden = true;
  document.title = vol ? `Volume ${nn(vol.no)}${vol.judul ? ': ' + vol.judul : ''} · Kasus Kos` : 'Kasus Kos · Komik Kos Tanggal Tua';
  B.ep = null;
  const ganti = VOL !== (vol || null);
  VOL = vol || null;
  if (ganti || dariBaca) { gambarPerpus(); if (ganti) scrollTo(0, 0); }
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-ep]')) dariPerpus = true; });

// #v01e01 membuka episode, #v01e01-5 membuka halaman 5
function rute() {
  const mv = /^#vol-(\d+)$/i.exec(location.hash);
  if (mv) { const v = DATA.volume.find((x) => x.no === +mv[1]); tutupTampilan(v || null); return; }
  const m = /^#([a-z0-9]+)(?:-(\d+))?$/i.exec(location.hash);
  const ep = m && cariEp(m[1]);
  if (!ep) { tutupTampilan(null); return; }
  if (B.ep !== ep) buka(ep, m[2] ? Math.max(0, +m[2] - 1) : null);
}
addEventListener('hashchange', rute);

let toastT;
function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2500); }

// ---------- Mulai ----------
(async () => {
  try { await muatData(); }
  catch (e) {
    $('isiPerpus').innerHTML = `<div class="kosong"><p>Komik belum bisa dimuat. Periksa koneksi, lalu coba lagi.</p><button class="btn utama" onclick="location.reload()">Coba lagi</button></div>`;
    $('ikutiPerpus').innerHTML = ikuti();
    return;
  }
  rute(); if (!VOL && !B.ep) gambarPerpus();
})();
