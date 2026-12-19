import { TOKOH, LATAR, KARTU, HARI, SAPAAN, AKHIR, URUTAN_AKHIR } from './data.js';
import { mulai, langkah, pilih, jalankanAkibat, bonusYoutube, julukan, skor, ATUR } from './engine.js';
import { CONFIG } from './config.js';
import { siapkan, bunyi, getar, setSuara, suaraNyala } from './audio.js';
import { buatKartuHasil, bagikanGambar, bagikanTautan, rupiah } from './share.js';

const $ = (id) => document.getElementById(id);
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Simpanan per perangkat ----------
const KUNCI = 'kosTanggalTua.v1';
const simpan = Object.assign({ koleksi: {}, streak: 0, hariTerakhir: '', terbaik: {}, main: 0, suara: true, sapaan: false }, JSON.parse(localStorage.getItem(KUNCI) || '{}'));
const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch (e) { /* penuh */ } };
setSuara(simpan.suara);

// Tanggal Asia/Makassar (UTC+8) untuk tantangan harian & streak
const tanggalWITA = (off = 0) => new Date(Date.now() + 8 * 3600e3 + off * 864e5).toISOString().slice(0, 10);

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
  $('ikutiList').innerHTML = akunAda().map(([k, u]) => `<a class="${KELAS_AKUN[k]}" href="${u}" target="_blank" rel="noopener" data-akun="${k}">${IKON[k]} ${k === 'youtube' || k === 'facebook' ? 'Cerita Pak RT' : 'Ikuti'}</a>`).join('');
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

// ---------- HUD ----------
let saldoTampil = ATUR.saldo0;
function hud(st, animasi = true) {
  $('hudHari').textContent = `Hari ${Math.max(1, st.hari)}/10`;
  $('hudTitik').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i + 1 < st.hari ? 'lewat' : i + 1 === st.hari ? 'kini' : ''}"></i>`).join('');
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
    const p = Math.min(1, (t - t0) / dur), v = awal + (target - awal) * (1 - Math.pow(1 - p, 3));
    el.textContent = rupiah(Math.max(0, Math.round(v * 10) / 10));
    if (t - terakhir > 60) { bunyi('detik'); terakhir = t; }
    if (p < 1) hitungSaldo._r = requestAnimationFrame(jalan);
    else { saldoTampil = target; el.className = target <= 30 ? 'bahaya' : ''; }
  };
  hitungSaldo._r = requestAnimationFrame(jalan);
}

// ---------- Permainan ----------
let st = null, kartuKini = null, terkunci = true, tantanganTeman = null;

function mulaiMain(mode) {
  siapkan();
  let seed;
  if (mode === 'harian') seed = 'harian-' + tanggalWITA();
  else if (mode === 'teman') seed = tantanganTeman.seed;
  else seed = 'bebas-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  st = mulai(seed, { mode, tantangan: mode === 'teman' });
  saldoTampil = st.saldo;
  ga('run_start', { mode });
  tampil('layarGame'); hud(st, false);
  if (!simpan.sapaan) sapaan(0); else lanjut();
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
  $('hariKucing').src = gambarTokoh('pakrt', ev.hari >= 9 ? 'sinis' : 'santai');
  $('hariTeks').textContent = HARI[ev.hari];
  $('layarHari').classList.add('aktif');
  bunyi('hari');
  let lewat = false;
  const tutup = () => { if (lewat) return; lewat = true; tutupOverlay('layarHari'); if (ev.mati) tampilAkhir(); else lanjut(); };
  $('layarHari').onclick = () => { bunyi('tap'); tutup(); };
}

function siapkanKartu({ t, e, l, nama, teks, tag }) {
  setLatar(l);
  const img = $('tokohImg'); img.src = gambarTokoh(t, e); img.alt = TOKOH[t].nama;
  $('panelNama').textContent = nama; $('panelNama').className = 'panel-nama ' + t;
  $('panelTeks').textContent = teks; $('panelTeks').hidden = false;
  $('panelTag').textContent = tag || ''; $('panelTag').classList.toggle('ada', !!tag);
  $('panelHasil').hidden = true; $('delta').innerHTML = ''; $('promoYT').hidden = true;
  const k = $('kartu'); k.className = 'kartu'; k.style.transform = ''; void k.offsetWidth; k.classList.add('masuk');
  ['stempelA', 'stempelB', 'stempelX'].forEach((s) => ($(s).style.opacity = 0));
}

function tampilKartu(k) {
  kartuKini = k;
  siapkanKartu({ t: k.t, e: k.e, l: k.l, nama: TOKOH[k.t].nama, teks: k.q });
  $('pilA').querySelector('.lbl').textContent = k.a.l;
  $('pilB').querySelector('.lbl').textContent = k.b.l;
  $('pilX').querySelector('.lbl').textContent = k.x.l;
  $('pilihan').hidden = false; $('pilihan').classList.remove('mati'); $('lanjutBox').hidden = true;
  terkunci = false;
}

function tampilAkibat(ev) {
  kartuKini = null;
  const a = ev.akibat, kenangan = ev.id.startsWith('ingat');
  siapkanKartu({ t: a.t, e: a.e, l: a.l, nama: TOKOH[a.t].nama, teks: a.q, tag: kenangan ? 'Dia ingat kelakuanmu' : 'Akibat pilihanmu dulu' });
  $('pilihan').hidden = true; $('lanjutBox').hidden = false;
  $('tblLanjut').textContent = 'Hadapi ▶';
  bunyi('akibat'); getar(25);
  terkunci = true;
  $('tblLanjut').onclick = () => {
    bunyi('tap');
    const h = jalankanAkibat(st, ev.id);
    tampilHasil(h, null);
  };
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
  $('delta').innerHTML = chip(h.d);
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
      if (d) { toast('Bonus nonton: +Rp5.000'); setTimeout(() => hud(st), 400); promo.textContent = '▶ Pak RT punya cerita soal ini di YouTube. Tonton'; }
    };
  }
  $('pilihan').hidden = true; $('lanjutBox').hidden = false;
  $('tblLanjut').textContent = st.selesai ? 'Lihat akhir cerita ▶' : 'Lanjut ▶';
  $('tblLanjut').onclick = () => { bunyi('tap'); lanjut(); };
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

function tampilAkhir() {
  const a = AKHIR[st.akhir], menang = !!a.menang;
  const baru = !simpan.koleksi[st.akhir];
  simpan.koleksi[st.akhir] = (simpan.koleksi[st.akhir] || 0) + 1;
  simpan.main++;
  catatStreak();
  const sk = skor(st);
  if (st.mode === 'harian') { const t = tanggalWITA(); simpan.terbaik[t] = Math.max(simpan.terbaik[t] || 0, sk); }
  tulis();
  ga('run_end', { ending: st.akhir, day: Math.min(st.hariAkhir, 10), menang, mode: st.mode });
  setLatar(a.l);
  $('akhirBadge').textContent = menang ? 'AKHIR CERITA' : 'GAME OVER';
  $('akhirBadge').className = 'akhir-badge' + (menang ? '' : ' kalah');
  $('akhirBaru').hidden = !baru;
  $('akhirJudul').textContent = a.judul;
  $('akhirTokoh').src = gambarTokoh(a.t, a.e);
  $('akhirTeks').textContent = a.teks;
  $('akhirJulukan').textContent = julukan(st);
  $('akhirStat').innerHTML = `<div><small>${menang ? 'Bertahan' : 'Tumbang di'}</small><b>${menang ? '10 hari' : 'Hari ' + st.hariAkhir}</b></div>
    <div><small>Sisa saldo</small><b>${rupiah(Math.max(0, st.saldo))}</b></div><div><small>Jurus Nekat</small><b>${st.hitung.x}x</b></div>`;
  const jml = Object.keys(simpan.koleksi).length;
  $('akhirKoleksi').textContent = `Koleksi akhir cerita: ${jml}/8` + (jml < 8 ? '. Masih ada yang tersembunyi.' : '. Lengkap! Kamu legenda kos.');
  const bd = $('akhirBanding');
  if (st.mode === 'teman' && tantanganTeman) {
    const menangLawan = sk > tantanganTeman.skor;
    bd.hidden = false;
    bd.textContent = menangLawan ? 'Kamu mengalahkan temanmu! Kirim balik tantangannya.' : sk === tantanganTeman.skor ? 'Seri dengan temanmu. Seimbang, seperti saldo dua anak kos.' : 'Temanmu masih lebih jago. Coba lagi?';
  } else bd.hidden = true;
  const pr = $('promoProduk');
  if (CONFIG.produk && CONFIG.produk.url) { pr.hidden = false; pr.href = CONFIG.produk.url; pr.textContent = CONFIG.produk.teks + ' ▶'; pr.onclick = () => ga('klik_produk', { ending: st.akhir }); }
  else pr.hidden = true;
  tampil('layarAkhir'); $('layarAkhir').scrollTop = 0;
  bunyi(menang ? 'menang' : 'kalah'); getar(menang ? [20, 60, 20] : 80);
  setTimeout(() => bunyi('meong'), 900);
}

function tautanTantangan() {
  const u = new URL(CONFIG.situs + '/');
  u.searchParams.set('t', st.seed); u.searchParams.set('h', Math.min(st.hariAkhir, 11)); u.searchParams.set('s', Math.max(0, Math.round(st.saldo)));
  u.searchParams.set('k', st.kenyang); u.searchParams.set('n', st.nama); u.searchParams.set('e', st.akhir);
  return u.toString();
}
function teksAjak() {
  const a = AKHIR[st.akhir];
  return a.menang ? `Aku lolos sampai gajian di Kos Tanggal Tua dengan sisa ${rupiah(Math.max(0, st.saldo))} (${a.judul}). Kamu bisa?`
    : `Aku tumbang di hari ${st.hariAkhir} di Kos Tanggal Tua (${a.judul}). Coba kartu yang sama, kamu bisa lebih lama?`;
}

$('tblBagikan').onclick = async () => {
  bunyi('tap');
  const a = AKHIR[st.akhir];
  try {
    const cv = await buatKartuHasil({ latar: a.l, tokoh: `${a.t}-${a.e}`, judul: a.judul, julukan: julukan(st), menang: !!a.menang, hari: st.hariAkhir, saldo: st.saldo, kenyang: st.kenyang, nama: st.nama });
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
$('tblUlang').onclick = () => { bunyi('tap'); mulaiMain(st.mode === 'teman' ? 'teman' : st.mode); };
$('tblKeMenu').onclick = () => { bunyi('tap'); menu(); };
let keluarSiap = 0;
$('tblKeluar').onclick = () => {
  if (Date.now() - keluarSiap < 2500) { keluarSiap = 0; menu(); return; }
  keluarSiap = Date.now(); toast('Ketuk sekali lagi untuk keluar. Permainan ini tidak disimpan.', 2500);
};

// ---------- Koleksi ----------
function tampilKoleksi() {
  const jml = Object.keys(simpan.koleksi).length;
  $('koleksiSub').textContent = `${jml} dari 8 akhir cerita terbuka. Dimainkan ${simpan.main} kali.`;
  $('koleksiGrid').innerHTML = URUTAN_AKHIR.map((id) => {
    const a = AKHIR[id], dapat = simpan.koleksi[id];
    return `<div class="kol ${dapat ? 'dapat' : 'kunci'}"><img src="${gambarTokoh(a.t, a.e)}" alt="">
      <b>${dapat ? a.judul : a.rahasia ? 'Rahasia' : '???'}</b><small>${dapat ? `Didapat ${dapat}x` : a.petunjuk}</small></div>`;
  }).join('');
  $('layarKoleksi').classList.add('aktif'); $('layarKoleksi').scrollTop = 0;
}
$('tblKoleksi').onclick = () => { bunyi('tap'); tampilKoleksi(); };
$('tblTutupKoleksi').onclick = () => { bunyi('tap'); tutupOverlay('layarKoleksi'); };

// ---------- Menu ----------
function menu() {
  st = null; setLatar('teras'); tampil('layarMenu');
  $('jmlKoleksi').textContent = `(${Object.keys(simpan.koleksi).length}/8)`;
  const hariIni = tanggalWITA();
  const aktifStreak = simpan.hariTerakhir === hariIni || simpan.hariTerakhir === tanggalWITA(-1) ? simpan.streak : 0;
  $('infoStreak').textContent = aktifStreak ? `🔥 ${aktifStreak} hari beruntun main` : 'Kartu tantangan harian sama untuk semua orang';
  $('tblHarian').textContent = simpan.terbaik[hariIni] ? 'Tantangan Hari Ini (ulangi)' : 'Tantangan Hari Ini';
  $('tblSuara').textContent = suaraNyala() ? '🔊' : '🔇';
  const b = $('bannerTantang');
  if (tantanganTeman) {
    const tt = tantanganTeman, a = AKHIR[tt.akhir];
    b.hidden = false;
    b.innerHTML = tt.hari > 10
      ? `Temanmu menantangmu! Dia <b>lolos sampai gajian</b> dengan sisa <b>${rupiah(tt.saldo)}</b>${a ? ` (${a.judul})` : ''}. Kartunya sama persis. Bisa lebih baik?`
      : `Temanmu menantangmu! Dia <b>tumbang di hari ${tt.hari}</b>${a ? ` (${a.judul})` : ''}. Kartunya sama persis. Bisa lebih lama?`;
    $('tblHarian').textContent = 'Terima Tantangan Teman';
    $('tblHarian').dataset.mode = 'teman';
  } else { b.hidden = true; $('tblHarian').dataset.mode = 'harian'; }
}
$('tblHarian').onclick = () => { bunyi('tap'); mulaiMain($('tblHarian').dataset.mode || 'harian'); };
$('tblBebas').onclick = () => { bunyi('tap'); mulaiMain('bebas'); };
$('tblSuara').onclick = () => { siapkan(); simpan.suara = !suaraNyala(); setSuara(simpan.suara); tulis(); $('tblSuara').textContent = simpan.suara ? '🔊' : '🔇'; bunyi('meong'); };

// ---------- Mulai ----------
function bacaTantangan() {
  const p = new URLSearchParams(location.search);
  const seed = p.get('t');
  if (!seed || seed.length > 80) return null;
  const hari = Math.max(1, Math.min(11, parseInt(p.get('h'), 10) || 1));
  const saldo = Math.max(0, Math.min(9999, parseInt(p.get('s'), 10) || 0));
  const k = Math.max(0, Math.min(100, parseInt(p.get('k'), 10) || 0)), n = Math.max(0, Math.min(100, parseInt(p.get('n'), 10) || 0));
  const akhir = AKHIR[p.get('e')] ? p.get('e') : null;
  return { seed, hari, saldo, akhir, skor: hari * 1e6 + saldo * 1000 + k + n };
}

(async function init() {
  tantanganTeman = bacaTantangan();
  if (tantanganTeman) ga('challenge_open', { ending_teman: tantanganTeman.akhir || '' });
  isiSosmed();
  setLatar('teras');
  await muatAset();
  menu();
  document.addEventListener('pointerdown', () => siapkan(), { once: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
