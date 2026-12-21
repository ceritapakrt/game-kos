// Kartu hasil 9:16 (1080x1920) untuk story IG/TikTok, dan fungsi bagikan.
import { CONFIG } from './config.js';

const muat = (src) => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
export const rupiah = (ribu) => 'Rp' + Math.round(ribu * 1000).toLocaleString('id-ID');

function teksBungkus(c, teks, x, y, lebar, tinggiBaris) {
  const kata = teks.split(' '); let baris = '', yy = y;
  for (const k of kata) {
    const coba = baris ? baris + ' ' + k : k;
    if (c.measureText(coba).width > lebar && baris) { c.fillText(baris, x, yy); baris = k; yy += tinggiBaris; }
    else baris = coba;
  }
  if (baris) c.fillText(baris, x, yy);
  return yy;
}

function kotakBulat(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export async function buatKartuHasil(h) {
  const W = 1080, H = 1920;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const [bg, tokoh, kucing] = await Promise.all([muat(`aset/latar/${h.latar}.webp`), muat(`aset/tokoh/${h.tokoh}.webp`), muat('aset/tokoh/pakrt-sinis.webp')]);
  // latar
  const sk = Math.max(W / bg.width, H / bg.height);
  c.drawImage(bg, (W - bg.width * sk) / 2, (H - bg.height * sk) / 2, bg.width * sk, bg.height * sk);
  const gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, 'rgba(25,14,30,.82)'); gr.addColorStop(0.35, 'rgba(25,14,30,.15)'); gr.addColorStop(0.6, 'rgba(25,14,30,.35)'); gr.addColorStop(1, 'rgba(25,14,30,.95)');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.textAlign = 'center';
  // judul game
  c.fillStyle = '#FFB547'; c.font = `900 64px ${FONT}`; c.fillText('KOS TANGGAL TUA', W / 2, 130);
  c.fillStyle = '#FFF6E5'; c.font = `700 40px ${FONT}`; c.fillText('Bertahan Sampai Gajian', W / 2, 190);
  if (h.label) { c.fillStyle = '#FFB547'; c.font = `800 36px ${FONT}`; c.fillText(h.label, W / 2, 245, 980); }
  // julukan
  c.font = `600 42px ${FONT}`; c.fillStyle = '#FFF6E5'; c.fillText(h.pemain ? `Julukan ${h.pemain} di kos:` : 'Julukanku di kos:', W / 2, 315, 980);
  c.save(); c.translate(W / 2, 405); c.rotate(-0.04);
  c.font = `900 96px ${FONT}`;
  const lj = Math.min(980, c.measureText(h.julukan).width + 90);
  c.fillStyle = h.emas ? '#c8921f' : h.menang ? '#F28C28' : '#E5484D'; kotakBulat(c, -lj / 2, -82, lj, 124, 28); c.fill();
  c.fillStyle = '#fff'; c.fillText(h.julukan, 0, 12, 940); c.restore();
  // tokoh
  const th = 820, tw = tokoh.width * th / tokoh.height;
  c.drawImage(tokoh, (W - tw) / 2, 520, tw, th);
  // panel hasil
  const py = 1250;
  if (h.emas) {
    const ge = c.createLinearGradient(60, py, W - 60, py + 420); ge.addColorStop(0, '#fff3c4'); ge.addColorStop(0.5, '#ffd970'); ge.addColorStop(1, '#f2b632');
    c.fillStyle = ge; kotakBulat(c, 60, py, W - 120, 420, 40); c.fill();
    c.lineWidth = 10; c.strokeStyle = '#c8921f'; kotakBulat(c, 60, py, W - 120, 420, 40); c.stroke();
    c.fillStyle = '#8a5a00'; c.font = `900 38px ${FONT}`; c.fillText('★ AKHIR EMAS RAHASIA ★', W / 2, py + 70);
  } else {
    c.fillStyle = 'rgba(255,246,229,.96)'; kotakBulat(c, 60, py, W - 120, 420, 40); c.fill();
    c.fillStyle = h.menang ? '#2FA35B' : '#E5484D'; c.font = `800 38px ${FONT}`;
    c.fillText(h.menang ? 'AKHIR CERITA' : 'GAME OVER', W / 2, py + 70);
  }
  c.fillStyle = '#2B1B12'; c.font = `900 70px ${FONT}`; c.fillText(h.judul, W / 2, py + 150, 920);
  c.font = `700 44px ${FONT}`; c.fillStyle = '#5a3d2b';
  c.fillText(h.menang ? 'Lolos sampai gajian!' : `Tumbang di hari ${h.hari} dari ${h.hariMaks || 10}`, W / 2, py + 225);
  // statistik
  const st = [['Sisa saldo', rupiah(Math.max(0, h.saldo))], ['Kenyang', h.kenyang + '/100'], ['Nama Baik', h.nama + '/100']];
  st.forEach(([lbl, v], i) => {
    const x = 60 + (W - 120) / 6 * (i * 2 + 1);
    c.fillStyle = '#8a6a55'; c.font = `600 32px ${FONT}`; c.fillText(lbl, x, py + 300);
    c.fillStyle = '#2B1B12'; c.font = `900 44px ${FONT}`; c.fillText(v, x, py + 355, 300);
  });
  if (h.album) { c.textAlign = 'center'; c.fillStyle = h.emas ? '#8a5a00' : '#8a6a55'; c.font = `700 30px ${FONT}`; c.fillText('📒 ' + h.album, W / 2, py + 400); }
  // ajakan
  c.drawImage(kucing, 70, 1700, 150, 150 * kucing.height / kucing.width);
  c.textAlign = 'left'; c.fillStyle = '#FFF6E5'; c.font = `800 42px ${FONT}`;
  c.fillText('Berani lebih lama dari aku?', 240, 1745);
  c.fillStyle = '#FFB547'; c.font = `700 36px ${FONT}`;
  c.fillText(CONFIG.situs.replace(/^https?:\/\//, ''), 240, 1797);
  c.fillStyle = 'rgba(255,246,229,.8)'; c.font = `600 32px ${FONT}`;
  c.fillText(`YouTube @kostanggaltua · IG ${CONFIG.handle}`, 240, 1847);
  return cv;
}

// Kartu "Kisahmu versi Pak RT" 9:16.
export async function buatKartuCerita(cr, latar) {
  const W = 1080, H = 1920;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const [bg, kucing] = await Promise.all([muat(`aset/latar/${latar}.webp`), muat('aset/tokoh/pakrt-sinis.webp')]);
  const sk = Math.max(W / bg.width, H / bg.height);
  c.drawImage(bg, (W - bg.width * sk) / 2, (H - bg.height * sk) / 2, bg.width * sk, bg.height * sk);
  c.fillStyle = 'rgba(25,14,30,.86)'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center';
  c.fillStyle = '#FFB547'; c.font = `900 60px ${FONT}`; c.fillText('KOS TANGGAL TUA', W / 2, 120);
  c.fillStyle = '#FFF6E5'; c.font = `800 52px ${FONT}`; c.fillText(cr.judul, W / 2, 195);
  if (cr.akhir) { c.fillStyle = '#FFB547'; c.font = `700 36px ${FONT}`; c.fillText(cr.akhir, W / 2, 248, 980); }
  // kertas cerita
  const px = 60, py = 290, pw = W - 120, ph = 1330;
  c.fillStyle = '#FFF6E5'; kotakBulat(c, px, py, pw, ph, 36); c.fill();
  // Cari ukuran huruf terbesar yang muat di kertas.
  const tinggiTeks = (teks, lebar, jarak) => {
    const kata = teks.split(' '); let baris = '', n = 1;
    for (const k of kata) { const coba = baris ? baris + ' ' + k : k; if (c.measureText(coba).width > lebar && baris) { n++; baris = k; } else baris = coba; }
    return n * jarak;
  };
  const bagian = [[cr.buka, 'italic 700', '#5a3d2b'], ...cr.baris.map((b) => ['• ' + b, '600', '#2B1B12']), [cr.tutup, '800', '#b4561c']];
  const ruang = ph - 80 - 150;
  let ukuran = 42;
  for (; ukuran > 24; ukuran -= 2) {
    let t = 0;
    for (const [teks, berat] of bagian) { c.font = `${berat} ${ukuran}px ${FONT}`; t += tinggiTeks(teks, pw - 96, ukuran * 1.3) + 18; }
    if (t <= ruang) break;
  }
  c.textAlign = 'left';
  let y = py + 80;
  for (const [teks, berat, warna] of bagian) {
    c.font = `${berat} ${ukuran}px ${FONT}`; c.fillStyle = warna;
    y = teksBungkus(c, teks, px + 48, y, pw - 96, ukuran * 1.3) + ukuran * 1.3 + 18;
  }
  // nilai
  c.textAlign = 'center';
  c.fillStyle = '#F28C28'; kotakBulat(c, W / 2 - 230, py + ph - 120, 460, 90, 24); c.fill();
  c.fillStyle = '#fff'; c.font = `900 46px ${FONT}`; c.fillText(`Nilai Pak RT: ${cr.nilai}/10`, W / 2, py + ph - 60);
  c.drawImage(kucing, 70, 1660, 170, 170 * kucing.height / kucing.width);
  c.textAlign = 'left'; c.fillStyle = '#FFF6E5'; c.font = `800 42px ${FONT}`;
  c.fillText('Kisahmu bakal kayak apa?', 260, 1715);
  c.fillStyle = '#FFB547'; c.font = `700 36px ${FONT}`;
  c.fillText(CONFIG.situs.replace(/^https?:\/\//, ''), 260, 1767);
  c.fillStyle = 'rgba(255,246,229,.8)'; c.font = `600 32px ${FONT}`;
  c.fillText(`YouTube @kostanggaltua · IG ${CONFIG.handle}`, 260, 1817);
  return cv;
}

export async function bagikanGambar(cv, teks, url, namaFile = 'kos-tanggal-tua-hasil.png') {
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
  const file = new File([blob], namaFile, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: teks + ' ' + url }); return 'share'; }
    catch (e) { if (e && e.name === 'AbortError') return 'batal'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = namaFile;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return 'unduh';
}

export async function bagikanTautan(teks, url) {
  if (navigator.share) {
    try { await navigator.share({ text: teks, url }); return 'share'; }
    catch (e) { if (e && e.name === 'AbortError') return 'batal'; }
  }
  try { await navigator.clipboard.writeText(teks + ' ' + url); return 'salin'; } catch (e) { return 'gagal'; }
}
