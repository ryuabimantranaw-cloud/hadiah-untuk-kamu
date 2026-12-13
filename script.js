// ===== setup canvas =====
const kanvas = document.getElementById('kanvas');
const ctx = kanvas.getContext('2d');
const judul = document.getElementById('judul');
const petunjuk = document.getElementById('petunjuk');
const tombolUlang = document.getElementById('tombolUlang');

const pesan = 'Untuk kamu, sayang';

let lebar, tinggi, skala;
let waktu = 0; // detik sejak animasi mulai

function ubahUkuran() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  lebar = window.innerWidth;
  tinggi = window.innerHeight;
  kanvas.width = lebar * dpr;
  kanvas.height = tinggi * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // biar buketnya muat di hp maupun laptop
  // ruang kosong antara tulisan di atas dan tombol di bawah
  const atas = document.querySelector('.tulisan').getBoundingClientRect().bottom + 10;
  const bawah = tinggi - 80;
  const tinggiRuang = Math.max(200, bawah - atas);
  // buket kira2 lebarnya 580 dan tingginya 700 (satuan gambar)
  skalaTujuan = Math.min(lebar / 580, tinggiRuang / 700);
  // posisi leher buket biar seluruh buket pas di tengah ruang kosong
  lyTujuan = atas + (tinggiRuang - 700 * skalaTujuan) / 2 + 485 * skalaTujuan;
  // kalo bunganya belum keluar, langsung pake ukuran baru (ga perlu animasi geser)
  if (!sudahSiap) {
    skala = skalaTujuan;
    lyBuket = lyTujuan;
  }
}
let skalaTujuan = 1, lyTujuan = 0, lyBuket = 0, sudahSiap = false;
window.addEventListener('resize', ubahUkuran);
ubahUkuran();
// hitung ulang setelah font selesai dimuat (ukuran tulisannya bisa berubah)
if (document.fonts) document.fonts.ready.then(ubahUkuran);

// ===== fungsi bantu =====
function batasi(n) {
  return Math.max(0, Math.min(1, n));
}
// progress dari detik a sampai detik b (0 - 1)
function progres(a, b) {
  return batasi((waktu - a) / (b - a));
}
// cepet di awal pelan di akhir
function halus(n) {
  return 1 - Math.pow(1 - n, 3);
}
// pelan di awal, pelan di akhir (biar ga kaku)
function lembut(n) {
  return n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2;
}
function acak(min, max) {
  return min + Math.random() * (max - min);
}

// angin: gabungan 2 gelombang pelan biar ga keliatan muter2 mekanis
function angin(t, fase) {
  return Math.sin(t * 0.55 + fase) * 0.7 + Math.sin(t * 0.93 + fase * 1.7) * 0.3;
}

// ===== data =====
// jenis: lily, mawar, gerbera. posisi relatif ke leher buket
const daftarBunga = [
  // bunga2 di pinggir biar buketnya penuh
  // tambahan di tengah atas biar ga bolong
  { jenis: 'mawar', x: 15, y: -445, r: 34, mulai: 4.3, warna: 'pink' },
  { jenis: 'gerbera', x: -105, y: -450, r: 32, mulai: 4.5, warna: 'peach' },
  { jenis: 'mawar', x: 75, y: -420, r: 32, mulai: 4.6, warna: 'pucat' },
  { jenis: 'mawar', x: -45, y: -435, r: 30, mulai: 4.7, warna: 'pucat' },
  { jenis: 'lily', x: -225, y: -370, r: 52, mulai: 4.2, maks: 1, putar: -0.9 },
  { jenis: 'lily', x: 230, y: -380, r: 50, mulai: 4.4, maks: 1, putar: 0.8 },
  { jenis: 'mawar', x: -150, y: -415, r: 32, mulai: 4.3, warna: 'pink' },
  { jenis: 'gerbera', x: 140, y: -420, r: 34, mulai: 4.5, warna: 'peach' },
  { jenis: 'mawar', x: -120, y: -360, r: 36, mulai: 3.9, warna: 'pucat' },
  { jenis: 'gerbera', x: -260, y: -275, r: 44, mulai: 3.8, warna: 'pink' },
  { jenis: 'gerbera', x: 262, y: -285, r: 42, mulai: 4.0, warna: 'peach' },
  { jenis: 'mawar', x: -215, y: -320, r: 38, mulai: 4.1, warna: 'pucat' },
  { jenis: 'mawar', x: 210, y: -325, r: 38, mulai: 4.2, warna: 'pink' },
  { jenis: 'mawar', x: -245, y: -205, r: 42, mulai: 3.6, warna: 'pucat' },
  { jenis: 'mawar', x: 248, y: -200, r: 42, mulai: 3.7, warna: 'pucat' },
  { jenis: 'mawar', x: -215, y: -145, r: 36, mulai: 4.4, warna: 'pink' },
  { jenis: 'mawar', x: 215, y: -145, r: 36, mulai: 4.5, warna: 'pink' },
  { jenis: 'lily', x: -60, y: -395, r: 66, mulai: 3.6, maks: 1, putar: -0.5 },
  { jenis: 'lily', x: 110, y: -350, r: 72, mulai: 3.1, maks: 1, putar: 0.4 },
  { jenis: 'gerbera', x: -160, y: -320, r: 50, mulai: 2.9, warna: 'peach' },
  { jenis: 'mawar', x: 40, y: -330, r: 42, mulai: 3.9, warna: 'pucat' },
  { jenis: 'gerbera', x: 175, y: -255, r: 50, mulai: 3.4, warna: 'peach' },
  { jenis: 'mawar', x: -175, y: -235, r: 46, mulai: 2.8, warna: 'pucat' },
  { jenis: 'mawar', x: -110, y: -270, r: 50, mulai: 3.0, warna: 'pucat' },
  { jenis: 'mawar', x: 115, y: -250, r: 46, mulai: 3.3, warna: 'pucat' },
  { jenis: 'lily', x: -5, y: -270, r: 115, mulai: 2.4, maks: 1, putar: 0.1 },
  { jenis: 'gerbera', x: 160, y: -165, r: 44, mulai: 4.0, warna: 'pink' },
  { jenis: 'mawar', x: -150, y: -165, r: 48, mulai: 3.8, warna: 'pucat' },
  { jenis: 'mawar', x: -75, y: -180, r: 54, mulai: 3.3, warna: 'pucat' },
  { jenis: 'mawar', x: 70, y: -175, r: 52, mulai: 3.5, warna: 'pucat' },
  { jenis: 'mawar', x: -5, y: -150, r: 46, mulai: 4.0, warna: 'pink' },
  { jenis: 'mawar', x: 115, y: -130, r: 40, mulai: 4.3, warna: 'pink' },
  { jenis: 'mawar', x: -115, y: -120, r: 40, mulai: 4.4, warna: 'pink' },
  { jenis: 'mawar', x: 0, y: -105, r: 36, mulai: 4.7, warna: 'pucat' }
];

// tiap kelopak dikasih beda dikit biar natural, ga kaku kayak dicetak
daftarBunga.forEach(function (b) {
  b.goyang = acak(0, 6);
  b.kelopak = [];
  if (b.jenis === 'lily') {
    for (let i = 0; i < 6; i++) {
      const bintik = [];
      for (let j = 0; j < 9; j++) bintik.push({ t: acak(0.12, 0.5), s: acak(-0.35, 0.35), r: acak(1, 2.2) });
      b.kelopak.push({
        sudut: (i / 6) * Math.PI * 2 + acak(-0.1, 0.1),
        panjang: acak(0.92, 1.05) * (i % 2 ? 0.95 : 1),
        lebar: i % 2 ? 0.3 : 0.38,
        bintik: bintik
      });
    }
  } else if (b.jenis === 'gerbera') {
    for (let i = 0; i < 40; i++) {
      b.kelopak.push({ sudut: (i / 20) * Math.PI + (i >= 20 ? 0.08 : 0) + acak(-0.04, 0.04), panjang: acak(0.9, 1.05), dalam: i >= 20 });
    }
  } else {
    for (let i = 0; i < 11; i++) {
      b.kelopak.push({ sudut: i * 2.4 + acak(-0.2, 0.2), ukuran: acak(0.9, 1.1) });
    }
  }
});

const warnaMawar = {
  pucat: { gelap: '#e8a0b4', terang: '#fde6ec', garis: '#c7728d' },
  pink: { gelap: '#d23a6b', terang: '#f59ab8', garis: '#a3204d' }
};
const warnaGerbera = {
  peach: { luar: '#f6a98a', dalam: '#f9c5ad' },
  pink: { luar: '#ea5d8c', dalam: '#f590b1' }
};

// baby's breath: gerombolan bunga kecil putih
const babyBreath = [];
for (let i = 0; i < 60; i++) {
  // nyebar sampe pinggir biar ga sepi
  const a = -Math.PI / 2 + acak(-1.0, 1.0);
  const d = acak(130, 400);
  const titik = [];
  for (let j = 0; j < 14; j++) titik.push({ x: acak(-18, 18), y: acak(-18, 10), r: acak(2.4, 4) });
  babyBreath.push({ x: Math.cos(a) * d * 0.85, y: Math.sin(a) * d * 1.05 - 20, titik: titik, depan: i % 3 === 0 });
}

// kuncup hijau & tangkai kecil
const kuncupHijau = [
  { x: -225, y: -365, a: -0.6 }, { x: 228, y: -372, a: 0.6 }, { x: 95, y: -440, a: 0.25 },
  { x: -25, y: -405, a: -0.12 }, { x: 40, y: -415, a: 0.15 }, { x: -110, y: -380, a: -0.3 },
  { x: 150, y: -365, a: 0.35 }
];
const daunHijau = [
  { x: -250, y: -320, a: -2.3 }, { x: 250, y: -320, a: -0.85 }, { x: -265, y: -225, a: -2.8 },
  { x: 265, y: -225, a: -0.35 }, { x: -180, y: -385, a: -1.9 }, { x: 180, y: -390, a: -1.25 },
  { x: -150, y: -250, a: -2.6 }, { x: 150, y: -240, a: -0.55 }, { x: -140, y: -340, a: -2.2 },
  { x: 145, y: -330, a: -0.95 }, { x: 10, y: -380, a: -1.55 }
];

// kelopak yg jatoh dari atas
const kelopakJatuh = [];
function kelopakBaru() {
  return {
    x: Math.random() * lebar, y: acak(-tinggi, -20), ukuran: acak(5, 10),
    turun: acak(0.3, 0.8), putar: Math.random() * 6.28, kecPutar: acak(-0.02, 0.02)
  };
}
for (let i = 0; i < 20; i++) kelopakJatuh.push(kelopakBaru());

let hati = [];

// tiap kelopak mekarnya ga barengan, ada jeda dikit biar natural
let alphaDasar = 1;
function mekarKelopak(b, jeda) {
  const p = lembut(progres(b.mulai - 0.4 + jeda, b.mulai + 2.8 + jeda));
  return p * (b.maks || 1);
}

// ===== gambar lily =====
function kelopakLily(panjang, lebarK, k) {
  // bentuk kelopak panjang lancip
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(lebarK, -panjang * 0.22, lebarK * 1.05, -panjang * 0.65, lebarK * 0.15, -panjang * 0.97);
  ctx.quadraticCurveTo(0, -panjang * 1.04, -lebarK * 0.15, -panjang * 0.97);
  ctx.bezierCurveTo(-lebarK * 1.05, -panjang * 0.65, -lebarK, -panjang * 0.22, 0, 0);
  const grad = ctx.createLinearGradient(0, 0, 0, -panjang);
  grad.addColorStop(0, '#c8306b');
  grad.addColorStop(0.35, '#ee7fab');
  grad.addColorStop(0.75, '#fbd3e3');
  grad.addColorStop(1, '#fff3f8');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(170, 40, 90, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // garis putih di tengah kelopak
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = Math.max(1, lebarK * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, -panjang * 0.08);
  ctx.quadraticCurveTo(lebarK * 0.05, -panjang * 0.5, 0, -panjang * 0.9);
  ctx.stroke();

  // bintik-bintik khas lily
  ctx.fillStyle = 'rgba(150, 20, 70, 0.7)';
  k.bintik.forEach(function (t) {
    ctx.beginPath();
    ctx.arc(t.s * lebarK, -t.t * panjang, t.r * skala, 0, Math.PI * 2);
    ctx.fill();
  });
}

function gambarLily(b, R, mekar) {
  // kelopak belakang dulu (yg lebar), baru yg depan
  const urutan = [0, 2, 4, 1, 3, 5];
  urutan.forEach(function (i, ke) {
    const k = b.kelopak[i];
    const mekar = mekarKelopak(b, ke * 0.14);
    // waktu kuncup semua kelopak nguncup ke atas, terus pelan2 ngembang
    const sudut = b.putar + k.sudut * mekar + angin(waktu * 1.2, i) * 0.025 * mekar;
    const panjang = R * k.panjang * (0.55 + 0.45 * mekar);
    const lebarK = R * k.lebar * (0.45 + 0.55 * mekar);
    ctx.save();
    ctx.rotate(sudut);
    kelopakLily(panjang, lebarK, k);
    ctx.restore();
  });

  // benang sari muncul pas udah mekar
  const sari = batasi((mekarKelopak(b, 0.7) - 0.6) / 0.4);
  if (sari > 0) {
    for (let i = 0; i < 6; i++) {
      const a = b.putar + (i / 6) * Math.PI * 2 + 0.5;
      const p = R * 0.45 * sari;
      ctx.strokeStyle = '#d9a8b8';
      ctx.lineWidth = 1.2 * skala;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a) * p * 0.5 + 3, Math.sin(a) * p * 0.5, Math.cos(a) * p, Math.sin(a) * p);
      ctx.stroke();
      ctx.fillStyle = '#9c4a1f';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * p, Math.sin(a) * p, 4.5 * skala, 2 * skala, a + 1.57, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b8d48a';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5 * skala * sari, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ===== gambar mawar =====
function gambarMawar(b, R, mekar) {
  const w = warnaMawar[b.warna];

  // kelopak luar, makin mekar makin melebar keluar
  b.kelopak.forEach(function (k, i) {
    const lapisDalam = i >= 6;
    const mekar = mekarKelopak(b, i * 0.1);
    const jarak = R * (lapisDalam ? 0.22 : 0.42) * mekar;
    const ukuran = R * (lapisDalam ? 0.4 : 0.52) * k.ukuran * (0.55 + 0.45 * mekar);
    ctx.save();
    ctx.rotate(k.sudut);
    ctx.translate(0, -jarak);
    const grad = ctx.createRadialGradient(0, ukuran * 0.5, ukuran * 0.1, 0, 0, ukuran * 1.1);
    grad.addColorStop(0, w.gelap);
    grad.addColorStop(1, w.terang);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, ukuran, ukuran * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = w.garis + '55';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });

  // bagian tengah mawar yg masih ngegulung
  const tengah = R * (0.3 + 0.08 * (1 - mekar));
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, tengah);
  grad.addColorStop(0, w.gelap);
  grad.addColorStop(1, w.terang);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, tengah, 0, Math.PI * 2);
  ctx.fill();

  // garis spiral biar keliatan kelopaknya ngegulung
  ctx.strokeStyle = w.garis;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const r = tengah * (0.25 + i * 0.22);
    ctx.lineWidth = Math.max(1, 1.6 * skala);
    ctx.globalAlpha = alphaDasar * 0.65;
    ctx.beginPath();
    ctx.arc(i * 1.5 * skala - 2, i * skala, r, i * 1.7 + b.goyang, i * 1.7 + b.goyang + 3.6);
    ctx.stroke();
  }
  ctx.globalAlpha = alphaDasar;
}

// ===== gambar gerbera =====
function gambarGerbera(b, R, mekar) {
  const w = warnaGerbera[b.warna];
  b.kelopak.forEach(function (k, i) {
    const mekar = mekarKelopak(b, (i % 20) * 0.035 + (k.dalam ? 0.4 : 0));
    const panjang = R * k.panjang * (k.dalam ? 0.75 : 1) * mekar;
    if (panjang < 1) return;
    ctx.save();
    ctx.rotate(k.sudut);
    ctx.fillStyle = k.dalam ? w.dalam : w.luar;
    ctx.beginPath();
    ctx.ellipse(0, -panjang * 0.55, R * 0.085, panjang * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 70, 50, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  });
  ctx.fillStyle = '#e6b45a';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b3418';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.17, 0, Math.PI * 2);
  ctx.fill();
}

// kelopak hijau (kelopak kuncup) sebelum bunganya mekar
function gambarSepal(R, muncul, mekar) {
  const hilang = 1 - batasi(mekar * 1.6);
  if (hilang <= 0) return;
  ctx.fillStyle = 'rgba(93, 138, 62, ' + hilang * alphaDasar + ')';
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    const p = R * 0.3 * muncul;
    ctx.beginPath();
    ctx.moveTo(-p * 0.18, 0);
    ctx.quadraticCurveTo(-p * 0.2, -p * 0.7, 0, -p);
    ctx.quadraticCurveTo(p * 0.2, -p * 0.7, p * 0.18, 0);
    ctx.fill();
    ctx.restore();
  }
}

function gambarBunga(b, cx, cy) {
  const R = b.r * skala;
  const muncul = lembut(progres(b.mulai - 1.4, b.mulai + 0.2));
  if (muncul <= 0) return;
  let mekar = lembut(progres(b.mulai - 0.3, b.mulai + 3));
  if (b.maks) mekar *= b.maks;

  // setelah mekar, bunganya tetep "napas" dikit biar ga diem kaku
  const hidup = lembut(progres(b.mulai + 1.5, b.mulai + 5));
  const napas = 1 + angin(waktu * 1.4, b.goyang) * 0.02 * hidup;
  const geserY = angin(waktu, b.goyang + 2) * 2.2 * skala * hidup;

  ctx.save();
  ctx.translate(cx, cy + geserY + (1 - muncul) * 18 * skala);
  ctx.rotate(angin(waktu, b.goyang) * 0.03 * hidup + (1 - muncul) * 0.25); // goyang dikit kena angin
  const besar = (0.6 + 0.4 * muncul) * napas;
  ctx.scale(besar, besar);
  alphaDasar = muncul;
  ctx.globalAlpha = muncul;

  gambarSepal(R, 1, mekar);

  if (b.jenis === 'lily') gambarLily(b, R, mekar);
  else if (b.jenis === 'mawar') gambarMawar(b, R, mekar);
  else gambarGerbera(b, R, mekar);
  ctx.restore();
  alphaDasar = 1;
  ctx.globalAlpha = 1;
}

// ===== tanaman hijau =====
function gambarKuncup(k, lx, ly, u) {
  ctx.save();
  ctx.translate(lx + k.x * skala, ly + k.y * skala);
  ctx.rotate(k.a + angin(waktu, k.x) * 0.035);
  ctx.scale(skala * u, skala * u);
  const grad = ctx.createLinearGradient(-8, 0, 8, 0);
  grad.addColorStop(0, '#8fb565');
  grad.addColorStop(1, '#c5dc95');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, -18, 9, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function gambarDaun(d, lx, ly, u) {
  ctx.save();
  ctx.translate(lx + d.x * skala, ly + d.y * skala);
  ctx.rotate(d.a);
  ctx.scale(u * skala, u * skala);
  // daun kecil2 berjejer
  for (let i = 0; i < 4; i++) {
    const px = 12 + i * 13;
    [-1, 1].forEach(function (s) {
      ctx.fillStyle = i % 2 ? '#7fa45a' : '#97b874';
      ctx.beginPath();
      ctx.ellipse(px, s * 6, 8 - i * 0.8, 4, s * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

function gambarBabyBreath(g, lx, ly, u) {
  ctx.save();
  ctx.translate(lx + g.x * skala, ly + g.y * skala);
  ctx.scale(skala, skala);
  g.titik.forEach(function (t) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(230, 220, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r * u * 0.35, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// ===== kertas buket =====
const warnaKertas = ['#f8e4ea', '#f3d6df', '#f6dde4', '#efcdd8'];
const emas = '#c9a05a';

function lembarKertas(lebarK, panjang, warna) {
  ctx.beginPath();
  ctx.moveTo(-lebarK * 0.25, 0);
  ctx.lineTo(-lebarK / 2, -panjang + 20);
  ctx.quadraticCurveTo(0, -panjang - 22, lebarK / 2, -panjang + 20);
  ctx.lineTo(lebarK * 0.25, 0);
  ctx.closePath();
  ctx.fillStyle = warna;
  ctx.fill();
  // pinggiran emas
  ctx.strokeStyle = emas;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-lebarK / 2, -panjang + 20);
  ctx.quadraticCurveTo(0, -panjang - 22, lebarK / 2, -panjang + 20);
  ctx.stroke();
}

function gambarKertasBelakang(lx, ly, buka) {
  // kertas2 kayak kipas yg kebuka
  const jumlah = 9;
  for (let i = 0; i < jumlah; i++) {
    const posisi = (i / (jumlah - 1)) * 2 - 1;
    ctx.save();
    ctx.translate(lx, ly + 60 * skala);
    ctx.rotate(posisi * 0.72 * buka);
    ctx.scale(skala, skala);
    lembarKertas(160, 520 - Math.abs(posisi) * 50, warnaKertas[i % 4]);
    ctx.restore();
  }
}

function gambarKertasDepan(lx, ly) {
  ctx.save();
  ctx.translate(lx, ly);
  ctx.scale(skala, skala);

  // lembar kiri & kanan yg nyilang
  [-1, 1].forEach(function (s) {
    ctx.fillStyle = s < 0 ? '#f5dbe3' : '#f1d0db';
    ctx.beginPath();
    ctx.moveTo(s * 215, -120);
    ctx.quadraticCurveTo(s * 100, -60, -s * 25, -80);
    ctx.lineTo(-s * 30, 60);
    ctx.lineTo(-s * 8, 200);
    ctx.lineTo(s * 34, 200);
    ctx.lineTo(s * 48, 60);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = emas;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(s * 215, -120);
    ctx.quadraticCurveTo(s * 100, -60, -s * 25, -80);
    ctx.stroke();
    // garis emas lipatan
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s * 140, -88);
    ctx.quadraticCurveTo(s * 60, 0, s * 22, 195);
    ctx.stroke();
  });
  ctx.restore();
}

function gambarPita(x, y, ukuran) {
  if (ukuran <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(skala * ukuran, skala * ukuran);
  ctx.fillStyle = '#e0306e';
  ctx.strokeStyle = '#b81c52';
  ctx.lineWidth = 1.5;
  [-1, 1].forEach(function (s) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 25, -45, s * 75, -38, s * 58, 0);
    ctx.bezierCurveTo(s * 72, 34, s * 25, 40, 0, 0);
    ctx.fill();
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(-6, 6); ctx.quadraticCurveTo(-25, 60, -40, 105); ctx.lineTo(-26, 108); ctx.quadraticCurveTo(-12, 60, 4, 8);
  ctx.moveTo(6, 6); ctx.quadraticCurveTo(28, 60, 46, 100); ctx.lineTo(32, 105); ctx.quadraticCurveTo(14, 60, -4, 8);
  ctx.fill();
  ctx.fillStyle = '#f0558a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ===== efek =====
function gambarKelopakJatuh(k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.putar);
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#f4a9c4';
  ctx.beginPath();
  ctx.ellipse(0, 0, k.ukuran, k.ukuran * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function gambarHati(h) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(h.ukuran, h.ukuran);
  ctx.globalAlpha = h.alpha;
  ctx.fillStyle = h.warna;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(-6, -2, -3, -7, 0, -3);
  ctx.bezierCurveTo(3, -7, 6, -2, 0, 3);
  ctx.fill();
  ctx.restore();
}

function munculinHati(x, y, jumlah) {
  const pilihanWarna = ['#ff6f9a', '#ffb3c9', '#ff3d6e'];
  for (let i = 0; i < jumlah; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = acak(0.8, 2.5);
    hati.push({
      x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
      ukuran: acak(1.4, 2.6), alpha: 1, warna: pilihanWarna[i % 3]
    });
  }
}

// ===== pembukaan =====
// kalimat2 ini bisa diganti sesuka hati
const kataKata = [
  'Hai sayang...',
  'Lagi sibuk nugas ya?',
  'Biar kamu lebih semangat nugasnya...',
  'Aku mau kasih kado buat kamu'
];

const pembuka = document.getElementById('pembuka');
const kalimat = document.getElementById('kalimat');
const kado = document.getElementById('kado');
const ajakan = document.getElementById('ajakan');
let mulaiBunga = false;

function tunggu(ms) {
  return new Promise(function (r) { setTimeout(r, ms); });
}

let putaran = 0; // biar kalo diulang, pembuka yg lama berhenti

async function jalaninPembuka() {
  const ini = ++putaran;
  await tunggu(800);
  for (let i = 0; i < kataKata.length; i++) {
    if (ini !== putaran) return;
    kalimat.textContent = kataKata[i];
    kalimat.classList.add('muncul');
    // makin panjang kalimatnya makin lama tampilnya
    await tunggu(1800 + kataKata[i].length * 45);
    if (ini !== putaran) return;
    if (i < kataKata.length - 1) {
      kalimat.classList.remove('muncul');
      await tunggu(900);
    }
  }
  if (ini !== putaran) return;
  kado.classList.add('muncul');
  await tunggu(900);
  if (ini !== putaran) return;
  ajakan.classList.add('muncul');
}

kado.addEventListener('click', async function (e) {
  e.stopPropagation();
  if (mulaiBunga) return;
  kado.classList.add('kebuka');
  const kotak = kado.getBoundingClientRect();
  munculinHati(kotak.left + kotak.width / 2, kotak.top + 30, 35);
  await tunggu(900);
  pembuka.classList.add('hilang');
  sudahSiap = false;
  ubahUkuran(); // ukur ulang pas kado dibuka, font pasti udah kemuat
  waktu = 0;
  mulaiBunga = true;
});

jalaninPembuka();

// hati2 kecil yg terbang
function gambarEfek() {
  hati = hati.filter(function (h) { return h.alpha > 0; });
  hati.forEach(function (h) {
    h.x += h.vx * f;
    h.y += h.vy * f;
    h.vy -= 0.02 * f;
    h.alpha -= 0.012 * f;
    gambarHati(h);
  });
}

// ===== loop animasi =====
let sudahMuncul = false;
let waktuTerakhir = performance.now();
let jam = 0; // jalan terus, buat bintang & efek
let f = 1;

function animasi(sekarang) {
  if (sekarang === undefined) sekarang = performance.now();
  const selisih = Math.min((sekarang - waktuTerakhir) / 1000, 0.05);
  waktuTerakhir = sekarang;
  jam += selisih;
  // f = pengali biar gerakan per-frame sama cepetnya di 60hz, 120hz, 144hz
  f = selisih * 60;
  if (mulaiBunga) waktu += selisih;
  // kalo layar berubah ukuran, buketnya geser pelan2 ke posisi baru, ga loncat
  if (mulaiBunga) {
    sudahSiap = true;
    const k = Math.min(1, selisih * 5);
    skala += (skalaTujuan - skala) * k;
    lyBuket += (lyTujuan - lyBuket) * k;
  }
  ctx.clearRect(0, 0, lebar, tinggi);

  // bintang
  for (let i = 0; i < 80; i++) {
    const bx = (i * 137.5) % lebar;
    const by = (i * 71.3) % (tinggi * 0.7);
    const kedip = 0.2 + 0.2 * Math.sin(jam * 2 + i);
    ctx.fillStyle = 'rgba(255,230,240,' + kedip + ')';
    ctx.fillRect(bx, by, 1.5, 1.5);
  }

  // buket baru digambar setelah kadonya dibuka
  if (!mulaiBunga) {
    gambarEfek();
    requestAnimationFrame(animasi);
    return;
  }

  // posisi leher buket
  const naik = lembut(progres(0, 1.6));
  const lx = lebar / 2;
  // leher buket ditaro biar seluruh buket pas di tengah ruang kosong
  const ly = lyBuket + (1 - naik) * tinggi * 0.4;

  // seluruh buket goyang pelan
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(angin(waktu * 0.8, 0) * 0.018 * lembut(progres(5, 9)));
  ctx.translate(-lx, -ly);

  gambarKertasBelakang(lx, ly, lembut(progres(0.3, 2.2)));

  const ijo = lembut(progres(1.4, 3));
  daunHijau.forEach(function (d) { if (ijo > 0) gambarDaun(d, lx, ly, ijo); });
  kuncupHijau.forEach(function (k) { if (ijo > 0) gambarKuncup(k, lx, ly, ijo); });

  const bb = lembut(progres(4.2, 6));
  babyBreath.forEach(function (g) { if (!g.depan && bb > 0) gambarBabyBreath(g, lx, ly, bb); });

  // bunga, yg di belakang (atas) digambar duluan
  daftarBunga.forEach(function (b) {
    gambarBunga(b, lx + b.x * skala, ly + b.y * skala);
  });

  babyBreath.forEach(function (g) { if (g.depan && bb > 0) gambarBabyBreath(g, lx, ly, bb); });

  gambarKertasDepan(lx, ly);

  const pita = progres(6.2, 7);
  gambarPita(lx, ly + 110 * skala, halus(pita));
  ctx.restore();

  if (pita > 0.9 && !sudahMuncul) {
    sudahMuncul = true;
    munculinHati(lx, ly + 110 * skala, 30);
  }

  // kelopak jatoh
  if (waktu > 6.8) {
    kelopakJatuh.forEach(function (k, i) {
      k.y += k.turun * f;
      k.x += Math.sin(jam + i) * 0.4 * f;
      k.putar += k.kecPutar * f;
      if (k.y > tinggi + 20) {
        kelopakJatuh[i] = kelopakBaru();
        kelopakJatuh[i].y = -20;
      }
      gambarKelopakJatuh(k);
    });
  }

  gambarEfek();

  // efek ngetik tulisan
  const hurufKe = Math.floor(progres(7, 9) * pesan.length);
  judul.textContent = pesan.slice(0, hurufKe);

  if (waktu > 9.4) {
    petunjuk.classList.add('muncul');
    tombolUlang.classList.add('muncul');
  }

  requestAnimationFrame(animasi);
}

// ===== event =====
window.addEventListener('pointerdown', function (e) {
  if (mulaiBunga && waktu > 7) munculinHati(e.clientX, e.clientY, 18);
});

tombolUlang.addEventListener('pointerdown', function (e) {
  e.stopPropagation();
});

tombolUlang.addEventListener('click', function (e) {
  e.stopPropagation();
  // balik lagi ke awal banget (intro)
  mulaiBunga = false;
  sudahSiap = false;
  waktu = 0;
  sudahMuncul = false;
  hati = [];
  for (let i = 0; i < kelopakJatuh.length; i++) kelopakJatuh[i] = kelopakBaru();
  judul.textContent = '';
  petunjuk.classList.remove('muncul');
  tombolUlang.classList.remove('muncul');
  kalimat.classList.remove('muncul');
  kalimat.textContent = '';
  kado.classList.remove('muncul', 'kebuka');
  ajakan.classList.remove('muncul');
  pembuka.classList.remove('hilang');
  jalaninPembuka();
});

requestAnimationFrame(animasi);
