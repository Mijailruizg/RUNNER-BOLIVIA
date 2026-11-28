// Arte procedural del mundo: escenografía, obstáculos, objetos y fondos.
// Todo se dibuja en canvas con degradados, contornos y luces estilizadas.
import { makeCanvas, rng, rr, lin, rad, shade, ellipse } from './canvas.js';

const OL = '#231733';

function stroke(ctx, w = 3, c = OL) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = w;
  ctx.strokeStyle = c;
  ctx.stroke();
}

function glow(ctx, x, y, r, color, a = 0.8) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a;
  ctx.fillStyle = rad(ctx, x, y, 0, r, [color, 'rgba(0,0,0,0)']);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ======================= CIUDAD =======================
const CITY_COLORS = ['#e8735a', '#f2d091', '#5fb3a6', '#a58bd8', '#7f9cc9', '#f29e6d', '#d9e2ec'];
const SHOP_SIGNS = ['CAFÉ', 'PAN', 'MÚSICA', 'FLORES', 'ARTE', 'JUEGOS', 'DULCES'];

export function cityBuilding(seed, ppu) {
  const r = rng(seed * 977 + 13);
  const wM = 6 + r() * 1.5;
  const floors = 3 + Math.floor(r() * 5);
  const floorH = 2.4;
  const hM = 3.4 + floors * floorH + 0.9;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const base = CITY_COLORS[Math.floor(r() * CITY_COLORS.length)];
  const p = (m) => m * ppu;

  // cuerpo
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [shade(base, 0.15), base, shade(base, -0.12)]);
  ctx.fillRect(p(0.15), p(0.9), W - p(0.3), H - p(0.9));
  // textura de ladrillo sutil
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#000';
  for (let y = p(1); y < H; y += p(0.32)) ctx.fillRect(p(0.15), y, W - p(0.3), 1.2);
  ctx.globalAlpha = 1;
  // cornisa
  ctx.fillStyle = shade(base, -0.3);
  ctx.fillRect(0, p(0.6), W, p(0.42));
  ctx.fillStyle = shade(base, 0.35);
  ctx.fillRect(0, p(0.6), W, p(0.1));
  // azotea
  const roof = r();
  if (roof < 0.4) {
    ctx.fillStyle = '#8a6a55';
    rr(ctx, p(wM * 0.6), p(0.0), p(1.2), p(0.7), 6); ctx.fill(); stroke(ctx, 2);
    ctx.fillStyle = '#6d5243';
    ctx.fillRect(p(wM * 0.6 + 0.15), p(0.7), p(0.1), p(0.2));
    ctx.fillRect(p(wM * 0.6 + 0.95), p(0.7), p(0.1), p(0.2));
  } else if (roof < 0.75) {
    ctx.fillStyle = '#c8ccd6';
    rr(ctx, p(0.6), p(0.2), p(1.4), p(0.5), 4); ctx.fill(); stroke(ctx, 2);
    ctx.fillStyle = '#7d8494';
    ctx.beginPath(); ctx.arc(p(1.3), p(0.45), p(0.18), 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#3a3a48';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p(wM - 1), p(0.65)); ctx.lineTo(p(wM - 1), p(-0.2)); ctx.stroke();
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath(); ctx.arc(p(wM - 1), p(0.05), 4, 0, Math.PI * 2); ctx.fill();
  }

  // ventanas
  const cols = Math.max(3, Math.floor(wM / 1.6));
  const winW = p(0.85), winH = p(1.25);
  const gap = (W - p(0.3) - cols * winW) / (cols + 1);
  const balcony = r() < 0.4;
  for (let f = 0; f < floors; f++) {
    const y = p(1.3) + f * p(floorH);
    for (let i = 0; i < cols; i++) {
      const x = p(0.15) + gap + i * (winW + gap);
      const lit = r() < 0.25;
      ctx.fillStyle = shade(base, -0.35);
      rr(ctx, x - 4, y - 4, winW + 8, winH + 8, 5); ctx.fill();
      ctx.fillStyle = lit ? lin(ctx, 0, y, 0, y + winH, ['#fff3b0', '#ffc861']) : lin(ctx, 0, y, 0, y + winH, ['#bfe4ff', '#5d8fc9']);
      rr(ctx, x, y, winW, winH, 4); ctx.fill();
      // reflejo
      ctx.save();
      rr(ctx, x, y, winW, winH, 4); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(x, y + winH * 0.6); ctx.lineTo(x + winW * 0.6, y); ctx.lineTo(x + winW * 0.85, y); ctx.lineTo(x, y + winH * 0.95); ctx.fill();
      if (r() < 0.3) { ctx.fillStyle = r() < 0.5 ? '#ff7aa2' : '#7ad1ff'; ctx.fillRect(x, y, winW * 0.35, winH); }
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + winW / 2 - 1.5, y, 3, winH);
      ctx.fillRect(x, y + winH * 0.45, winW, 3);
      // macetas
      if (r() < 0.25) {
        ctx.fillStyle = '#b5543b'; ctx.fillRect(x - 2, y + winH + 2, winW + 4, p(0.18));
        ctx.fillStyle = '#3fa34d';
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + 6 + k * (winW / 4), y + winH + 2, p(0.12), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#ff5d8f';
        ctx.beginPath(); ctx.arc(x + winW * 0.4, y + winH - 2, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (balcony && f % 2 === 1) {
      ctx.fillStyle = shade(base, -0.4);
      ctx.fillRect(p(0.4), y + winH + 4, W - p(0.8), p(0.12));
      ctx.strokeStyle = shade(base, -0.45);
      ctx.lineWidth = 2;
      for (let x = p(0.5); x < W - p(0.5); x += p(0.25)) { ctx.beginPath(); ctx.moveTo(x, y + winH + 4); ctx.lineTo(x, y + winH - p(0.45)); ctx.stroke(); }
      ctx.fillRect(p(0.4), y + winH - p(0.5), W - p(0.8), 3);
    }
  }

  // planta baja: tienda
  const gy = H - p(3.2);
  ctx.fillStyle = shade(base, -0.2);
  ctx.fillRect(p(0.15), gy, W - p(0.3), p(3.2));
  ctx.fillStyle = lin(ctx, 0, gy + p(1), 0, H, ['#8fd3ff', '#2f6aa8']);
  rr(ctx, p(0.6), gy + p(1.1), W - p(2.4), p(1.9), 4); ctx.fill(); stroke(ctx, 3, shade(base, -0.5));
  ctx.save();
  rr(ctx, p(0.6), gy + p(1.1), W - p(2.4), p(1.9), 4); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath(); ctx.moveTo(p(1), H); ctx.lineTo(p(2.2), gy + p(1.1)); ctx.lineTo(p(2.8), gy + p(1.1)); ctx.lineTo(p(1.6), H); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,160,0.5)';
  ctx.fillRect(p(0.6), H - p(0.6), W, p(0.4));
  ctx.restore();
  // puerta
  ctx.fillStyle = shade(base, -0.55);
  rr(ctx, W - p(1.55), gy + p(1.0), p(1.0), p(2.2), 5); ctx.fill();
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(W - p(0.75), gy + p(2.2), 3, 0, Math.PI * 2); ctx.fill();
  // toldo
  const awn = ['#ff5d5d', '#2ec4b6', '#ffb703', '#8e7dff'][Math.floor(r() * 4)];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : awn;
    const x0 = p(0.3) + (i * (W - p(0.6))) / 10;
    ctx.beginPath();
    ctx.moveTo(x0, gy + p(0.3));
    ctx.lineTo(x0 + (W - p(0.6)) / 10, gy + p(0.3));
    ctx.lineTo(x0 + (W - p(0.6)) / 10, gy + p(0.95));
    ctx.quadraticCurveTo(x0 + (W - p(0.6)) / 20, gy + p(1.15), x0, gy + p(0.95));
    ctx.fill();
  }
  ctx.beginPath(); ctx.rect(p(0.3), gy + p(0.3), W - p(0.6), p(0.65)); stroke(ctx, 2.5);
  // cartel
  const sign = SHOP_SIGNS[Math.floor(r() * SHOP_SIGNS.length)];
  ctx.fillStyle = '#2b2140';
  rr(ctx, W / 2 - p(1.3), gy - p(0.35), p(2.6), p(0.6), 8); ctx.fill();
  ctx.font = `${Math.round(p(0.42))}px "Lilita One", "Arial Black", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe066';
  ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 8;
  ctx.fillText(sign, W / 2, gy - p(0.05));
  ctx.shadowBlur = 0;

  // volumen lateral
  ctx.fillStyle = 'rgba(20,10,40,0.18)';
  ctx.fillRect(W - p(0.65), p(0.9), p(0.5), H);
  ctx.beginPath(); ctx.rect(p(0.15), p(0.6), W - p(0.3), H - p(0.6)); stroke(ctx, 3);
  return { canvas: c, wM, hM };
}

export function cityLamp(ppu) {
  const W = 2.2 * ppu, H = 5.6 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  ctx.fillStyle = '#2f3d4f';
  rr(ctx, p(0.3) - 6, H - p(0.5), 12 + p(0.2), p(0.5), 4); ctx.fill();
  ctx.fillStyle = lin(ctx, p(0.4), 0, p(0.55), 0, ['#55708f', '#2a3a50']);
  ctx.fillRect(p(0.34), p(0.6), p(0.14), H - p(0.9));
  ctx.strokeStyle = '#2a3a50'; ctx.lineWidth = p(0.12); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p(0.41), p(0.8)); ctx.quadraticCurveTo(p(0.5), p(0.25), p(1.3), p(0.35)); ctx.stroke();
  ctx.fillStyle = '#2a3a50';
  rr(ctx, p(1.05), p(0.3), p(0.85), p(0.28), 8); ctx.fill();
  ctx.fillStyle = '#fff6c4';
  rr(ctx, p(1.12), p(0.52), p(0.7), p(0.1), 4); ctx.fill();
  glow(ctx, p(1.47), p(0.62), p(0.7), 'rgba(255,230,140,1)', 0.6);
  return c;
}

export function cityTree(ppu, seed = 1) {
  const r = rng(seed * 31);
  const W = 3 * ppu, H = 4.6 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  ctx.fillStyle = '#9b6a4a';
  rr(ctx, p(0.75), H - p(0.75), p(1.5), p(0.75), 6); ctx.fill(); stroke(ctx, 2.5);
  ctx.fillStyle = '#7d5235'; ctx.fillRect(p(0.75), H - p(0.75), p(1.5), p(0.15));
  ctx.fillStyle = '#6b4a32'; ctx.fillRect(p(1.4), p(2.2), p(0.22), H - p(2.9));
  const greens = ['#2f9e44', '#40c057', '#69db7c', '#2b8a3e'];
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = r() * p(0.8);
    const x = p(1.5) + Math.cos(a) * d, y = p(1.6) + Math.sin(a) * d * 0.8;
    const rad0 = p(0.45 + r() * 0.35);
    ctx.fillStyle = greens[Math.floor(r() * greens.length)];
    ctx.beginPath(); ctx.arc(x, y, rad0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.arc(p(1.2), p(1.1), p(0.5), 0, Math.PI * 2); ctx.fill();
  if (r() < 0.6) {
    ctx.fillStyle = '#ff8fab';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(p(0.8 + r() * 1.4), p(1 + r() * 1.2), 4, 0, Math.PI * 2); ctx.fill(); }
  }
  return c;
}

// ======================= JUNGLA =======================
export function jungleTree(ppu, seed) {
  const r = rng(seed * 71 + 5);
  const W = 7 * ppu, H = (9 + r() * 4) * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const cx = W / 2;
  // tronco con raíces
  ctx.fillStyle = lin(ctx, cx - p(0.6), 0, cx + p(0.6), 0, ['#8a5a3c', '#5c3a26']);
  ctx.beginPath();
  ctx.moveTo(cx - p(0.45), p(3));
  ctx.lineTo(cx - p(0.6), H - p(1));
  ctx.quadraticCurveTo(cx - p(1.6), H - p(0.2), cx - p(2), H);
  ctx.lineTo(cx + p(2), H);
  ctx.quadraticCurveTo(cx + p(1.6), H - p(0.2), cx + p(0.6), H - p(1));
  ctx.lineTo(cx + p(0.45), p(3));
  ctx.closePath(); ctx.fill(); stroke(ctx, 3);
  ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const x = cx - p(0.3) + r() * p(0.6); ctx.beginPath(); ctx.moveTo(x, p(3.5)); ctx.lineTo(x + (r() - 0.5) * 8, H - p(0.6)); ctx.stroke(); }
  // copa
  const greens = ['#1b6e3c', '#22894a', '#2fa35c', '#3fbf6e', '#178049'];
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = r() * p(2.3);
    const x = cx + Math.cos(a) * d * 1.2, y = p(2.6) + Math.sin(a) * d * 0.7;
    ctx.fillStyle = greens[Math.floor(r() * greens.length)];
    ctx.beginPath(); ctx.arc(x, y, p(0.7 + r() * 0.7), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(230,255,170,0.18)';
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx - p(1) + r() * p(1.5), p(1.6) + r() * p(1), p(0.4), 0, Math.PI * 2); ctx.fill(); }
  // lianas
  ctx.strokeStyle = '#2d7a3a'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const x = cx - p(2) + r() * p(4);
    ctx.beginPath(); ctx.moveTo(x, p(3.2)); ctx.quadraticCurveTo(x + 10, p(4.5), x - 4, p(4.5 + r() * 2.5)); ctx.stroke();
  }
  // flores
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ['#ff5c8a', '#ffd43b', '#ff8c42'][i % 3];
    ctx.beginPath(); ctx.arc(cx - p(2) + r() * p(4), p(1.5) + r() * p(2.4), 5, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

export function junglePalm(ppu, seed) {
  const r = rng(seed * 13 + 7);
  const W = 6 * ppu, H = 9 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const bend = (r() - 0.5) * p(1.6);
  const tx = W / 2 + bend, ty = p(1.8);
  for (let i = 0; i < 14; i++) {
    const t = i / 14;
    const x = W / 2 + bend * t * t, y = H - t * (H - ty);
    ctx.fillStyle = i % 2 ? '#a77548' : '#8c5e37';
    ellipse(ctx, x, y, p(0.32 - t * 0.08), p(0.34));
    ctx.fill();
  }
  const leafCols = ['#2fa35c', '#3fbf6e', '#1f8a4a'];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI + (i / 7) * Math.PI + (r() - 0.5) * 0.3;
    const len = p(2.2 + r() * 0.8);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
    ctx.fillStyle = leafCols[i % 3];
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -p(0.5), len, p(0.45));
    ctx.quadraticCurveTo(len * 0.5, p(0.2), 0, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(0,40,10,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -p(0.15), len, p(0.45)); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#6b4a2b';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(tx - 10 + i * 10, ty + 10, p(0.17), 0, Math.PI * 2); ctx.fill(); }
  return c;
}

export function jungleFern(ppu, seed) {
  const r = rng(seed * 17 + 1);
  const W = 3.4 * ppu, H = 2.2 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 0.9;
    const len = p(1.2 + r() * 0.7);
    ctx.save(); ctx.translate(W / 2, H); ctx.rotate(a);
    ctx.fillStyle = ['#2b8a3e', '#37b24d', '#51cf66'][i % 3];
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -p(0.28), len, 0);
    ctx.quadraticCurveTo(len * 0.5, p(0.28), 0, 0); ctx.fill();
    ctx.restore();
  }
  if (r() < 0.6) {
    ctx.fillStyle = '#ff6b6b';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(W * (0.3 + r() * 0.4), H * (0.3 + r() * 0.4), 6, 0, Math.PI * 2); ctx.fill(); }
  }
  return c;
}

export function jungleRock(ppu, seed) {
  const r = rng(seed * 5 + 3);
  const W = 3.2 * ppu, H = 2.2 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  ctx.beginPath();
  ctx.moveTo(p(0.1), H);
  ctx.quadraticCurveTo(p(0.2), p(0.6), p(1.2), p(0.3 + r() * 0.3));
  ctx.quadraticCurveTo(p(2.4), p(0.1), p(2.9), p(0.9));
  ctx.quadraticCurveTo(p(3.2), p(1.6), p(3.1), H);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, 0, W, H, ['#a8a9ad', '#6c6f7a', '#4b4d57']); ctx.fill(); stroke(ctx, 3);
  ctx.fillStyle = '#5fae4d';
  ctx.beginPath(); ctx.ellipse(p(1.4), p(0.45), p(0.9), p(0.25), -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath(); ctx.ellipse(p(0.9), p(0.9), p(0.3), p(0.15), -0.4, 0, Math.PI * 2); ctx.fill();
  return c;
}

export function jungleTotem(ppu) {
  const W = 1.6 * ppu, H = 4.4 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const faces = ['#c58b4d', '#9c6b3a', '#d9a066'];
  for (let i = 0; i < 3; i++) {
    const y = p(0.3) + i * p(1.35);
    ctx.fillStyle = lin(ctx, 0, 0, W, 0, [faces[i], shade(faces[i], -0.3)]);
    rr(ctx, p(0.15), y, W - p(0.3), p(1.3), 8); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(p(0.35), y + p(0.35), p(0.28), p(0.2));
    ctx.fillRect(W - p(0.63), y + p(0.35), p(0.28), p(0.2));
    ctx.fillStyle = i === 1 ? '#ff6b3d' : '#35c2a5';
    rr(ctx, p(0.45), y + p(0.8), W - p(0.9), p(0.25), 6); ctx.fill();
  }
  ctx.fillStyle = '#35c2a5';
  ctx.beginPath(); ctx.moveTo(0, p(0.5)); ctx.lineTo(W / 2, 0); ctx.lineTo(W, p(0.5)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
  return c;
}

// ======================= FUTURISTA =======================
export function futureTower(ppu, seed) {
  const r = rng(seed * 101 + 9);
  const wM = 5 + r() * 2.5, hM = 12 + r() * 10;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const neon = ['#00e5ff', '#ff3fd8', '#b6ff3b', '#ffb000'][Math.floor(r() * 4)];
  const neon2 = ['#7a5cff', '#00e5ff', '#ff3fd8'][Math.floor(r() * 3)];
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, ['#2b1f5c', '#1a1338', '#120d26']);
  ctx.beginPath();
  ctx.moveTo(p(0.4), H); ctx.lineTo(p(0.4), p(2)); ctx.lineTo(p(1.4), p(0.6)); ctx.lineTo(W - p(1.4), p(0.6)); ctx.lineTo(W - p(0.4), p(2)); ctx.lineTo(W - p(0.4), H); ctx.closePath();
  ctx.fill(); stroke(ctx, 3, '#0b0718');
  // ventanas en franjas
  for (let y = p(2.4); y < H - p(1); y += p(0.7)) {
    for (let x = p(0.8); x < W - p(0.9); x += p(0.55)) {
      if (r() < 0.45) continue;
      ctx.fillStyle = r() < 0.7 ? 'rgba(140,200,255,0.55)' : 'rgba(255,220,140,0.8)';
      ctx.fillRect(x, y, p(0.32), p(0.28));
    }
  }
  // tiras de neón
  ctx.save();
  ctx.shadowColor = neon; ctx.shadowBlur = 14; ctx.strokeStyle = neon; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(p(0.45), H); ctx.lineTo(p(0.45), p(2)); ctx.lineTo(p(1.4), p(0.65)); ctx.lineTo(W - p(1.4), p(0.65)); ctx.lineTo(W - p(0.45), p(2)); ctx.lineTo(W - p(0.45), H); ctx.stroke();
  ctx.strokeStyle = neon2; ctx.shadowColor = neon2; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const y = p(3 + i * (hM / 4)); ctx.beginPath(); ctx.moveTo(p(0.5), y); ctx.lineTo(W - p(0.5), y); ctx.stroke(); }
  ctx.restore();
  // panel holográfico
  if (r() < 0.7) {
    const y = H - p(5 + r() * 3);
    ctx.fillStyle = lin(ctx, 0, y, 0, y + p(2), [shade(neon2, 0.2), shade(neon2, -0.5)]);
    ctx.globalAlpha = 0.85;
    rr(ctx, p(1), y, W - p(2), p(2), 10); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(p(1.9), y + p(1), p(0.5), 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p(2.8), y + p(0.6), W - p(4.3), p(0.22));
    ctx.fillRect(p(2.8), y + p(1.15), (W - p(4.3)) * 0.6, p(0.22));
  }
  // antena
  ctx.strokeStyle = '#4a3f7a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(W / 2, p(0.6)); ctx.lineTo(W / 2, 0); ctx.stroke();
  glow(ctx, W / 2, p(0.1), p(0.5), 'rgba(255,60,80,1)', 0.9);
  // base iluminada
  ctx.fillStyle = lin(ctx, 0, H - p(2), 0, H, ['rgba(0,0,0,0)', shade(neon, -0.3)]);
  ctx.globalAlpha = 0.5; ctx.fillRect(p(0.4), H - p(2), W - p(0.8), p(2)); ctx.globalAlpha = 1;
  return { canvas: c, wM, hM };
}

export function futureCrystal(ppu, seed) {
  const r = rng(seed * 3 + 11);
  const W = 2.6 * ppu, H = 3.4 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const col = ['#00e5ff', '#ff3fd8', '#9d7bff'][Math.floor(r() * 3)];
  ctx.fillStyle = '#2c2450';
  rr(ctx, p(0.3), H - p(0.4), W - p(0.6), p(0.4), 6); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const x = p(0.5) + r() * (W - p(1)), h = p(1.2 + r() * 1.8), w = p(0.35 + r() * 0.2);
    ctx.save(); ctx.translate(x, H - p(0.35)); ctx.rotate((r() - 0.5) * 0.6);
    ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w, -h * 0.75); ctx.lineTo(0, -h); ctx.lineTo(w, -h * 0.75); ctx.lineTo(w, 0); ctx.closePath();
    ctx.fillStyle = lin(ctx, -w, 0, w, 0, [shade(col, 0.5), col, shade(col, -0.4)]);
    ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0;
    stroke(ctx, 2, shade(col, -0.6));
    ctx.restore();
  }
  return c;
}

export function futureHolo(ppu, seed) {
  const r = rng(seed * 29 + 2);
  const W = 3.4 * ppu, H = 5.6 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const col = ['#ff3fd8', '#00e5ff', '#ffb000'][Math.floor(r() * 3)];
  ctx.fillStyle = '#2a2350'; ctx.fillRect(W / 2 - p(0.12), p(2), p(0.24), H - p(2));
  ctx.fillStyle = '#3c3370'; rr(ctx, W / 2 - p(0.5), H - p(0.3), p(1), p(0.3), 4); ctx.fill();
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = 20;
  ctx.fillStyle = lin(ctx, 0, p(0.2), 0, p(2.2), [shade(col, 0.1), shade(col, -0.55)]);
  ctx.globalAlpha = 0.88;
  rr(ctx, p(0.1), p(0.2), W - p(0.2), p(2), 12); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = shade(col, 0.6); ctx.lineWidth = 3; rr(ctx, p(0.1), p(0.2), W - p(0.2), p(2), 12); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const shape = Math.floor(r() * 3);
  if (shape === 0) { ctx.beginPath(); ctx.arc(W / 2, p(1.2), p(0.6), 0, Math.PI * 2); ctx.fill(); }
  else if (shape === 1) { ctx.beginPath(); ctx.moveTo(W / 2, p(0.55)); ctx.lineTo(W / 2 + p(0.7), p(1.8)); ctx.lineTo(W / 2 - p(0.7), p(1.8)); ctx.fill(); }
  else { ctx.font = `${Math.round(p(0.9))}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RUSH', W / 2, p(1.25)); }
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = p(0.3); y < p(2.2); y += 6) ctx.fillRect(p(0.15), y, W - p(0.3), 2);
  return c;
}

// ======================= OBSTÁCULOS =======================
// Medidas en metros. PPU alto para nitidez.
function stripes(ctx, x, y, w, h, c1, c2, step) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = c1; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c2;
  for (let i = -h; i < w + h; i += step * 2) {
    ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.lineTo(x + i + h + step, y); ctx.lineTo(x + i + step, y + h); ctx.fill();
  }
  ctx.restore();
}

export function obstacleLow(biome, ppu) {
  const W = 2.3 * ppu, H = 1.15 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  if (biome === 'city') {
    for (const x of [0.25, 1.85]) {
      ctx.fillStyle = '#d0d4dc';
      ctx.beginPath(); ctx.moveTo(p(x), p(0.45)); ctx.lineTo(p(x - 0.18), H); ctx.lineTo(p(x - 0.06), H); ctx.lineTo(p(x + 0.06), p(0.5)); ctx.closePath(); ctx.fill(); stroke(ctx, 2);
      ctx.beginPath(); ctx.moveTo(p(x + 0.1), p(0.45)); ctx.lineTo(p(x + 0.28), H); ctx.lineTo(p(x + 0.16), H); ctx.lineTo(p(x + 0.04), p(0.5)); ctx.closePath(); ctx.fill(); stroke(ctx, 2);
    }
    rr(ctx, p(0.05), p(0.3), W - p(0.1), p(0.38), 8); ctx.save(); ctx.clip();
    stripes(ctx, 0, p(0.3), W, p(0.38), '#ffffff', '#ff4b3e', p(0.22));
    ctx.restore();
    rr(ctx, p(0.05), p(0.3), W - p(0.1), p(0.38), 8); stroke(ctx, 4);
    ctx.fillStyle = '#ffb000';
    for (const x of [0.4, 1.9]) {
      ctx.beginPath(); ctx.arc(p(x), p(0.22), p(0.11), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
      glow(ctx, p(x), p(0.22), p(0.3), 'rgba(255,190,40,1)', 0.7);
    }
  } else if (biome === 'jungle') {
    ctx.fillStyle = lin(ctx, 0, p(0.4), 0, H, ['#a8744a', '#6b4429']);
    rr(ctx, p(0.02), p(0.42), W - p(0.04), p(0.68), p(0.32)); ctx.fill(); stroke(ctx, 4);
    ctx.strokeStyle = 'rgba(50,25,10,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(p(0.2 + i * 0.3), p(0.5)); ctx.quadraticCurveTo(p(0.3 + i * 0.3), p(0.75), p(0.22 + i * 0.3), p(1.02)); ctx.stroke(); }
    // anillo del tronco
    ctx.fillStyle = '#e0b77f'; ellipse(ctx, W - p(0.2), p(0.76), p(0.17), p(0.33)); ctx.fill(); stroke(ctx, 3);
    ctx.strokeStyle = '#a8744a'; ctx.lineWidth = 2; ellipse(ctx, W - p(0.2), p(0.76), p(0.08), p(0.17)); ctx.stroke();
    ctx.fillStyle = '#5fae4d';
    ctx.beginPath(); ctx.ellipse(p(0.8), p(0.44), p(0.55), p(0.1), 0, 0, Math.PI * 2); ctx.fill();
    for (const [x, col] of [[1.4, '#ff6b6b'], [1.6, '#ffd43b']]) {
      ctx.fillStyle = '#f8f0e3'; ctx.fillRect(p(x) - 3, p(0.22), 6, p(0.2));
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(p(x), p(0.22), p(0.12), p(0.08), 0, Math.PI, 0); ctx.fill(); stroke(ctx, 2);
    }
  } else {
    for (const x of [0.12, 2.18]) {
      ctx.fillStyle = lin(ctx, p(x - 0.1), 0, p(x + 0.1), 0, ['#5a4f9a', '#2a2350']);
      rr(ctx, p(x - 0.12), p(0.05), p(0.24), H - p(0.05), 6); ctx.fill(); stroke(ctx, 2.5);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const y of [0.3, 0.6, 0.9]) {
      ctx.fillStyle = lin(ctx, 0, p(y - 0.07), 0, p(y + 0.07), ['rgba(0,229,255,0)', 'rgba(120,250,255,1)', 'rgba(0,229,255,0)']);
      ctx.fillRect(p(0.2), p(y - 0.08), W - p(0.4), p(0.16));
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(0,229,255,0.12)';
    ctx.fillRect(p(0.2), p(0.2), W - p(0.4), p(0.85));
  }
  return c;
}

export function obstacleHigh(biome, ppu) {
  const W = 2.5 * ppu, H = 2.75 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  // barra: de 1.15 a ~2.3 m de altura => y en canvas de H-2.3 a H-1.15
  const by0 = H - p(2.35), by1 = H - p(1.2);
  if (biome === 'city') {
    for (const x of [0.12, 2.38]) {
      ctx.fillStyle = lin(ctx, p(x - 0.1), 0, p(x + 0.1), 0, ['#8d99ae', '#4a5568']);
      ctx.fillRect(p(x - 0.08), p(0.2), p(0.16), H - p(0.2)); ctx.beginPath(); ctx.rect(p(x - 0.08), p(0.2), p(0.16), H - p(0.2)); stroke(ctx, 2);
    }
    rr(ctx, p(0.02), by0, W - p(0.04), by1 - by0, 10);
    ctx.save(); ctx.clip(); stripes(ctx, 0, by0, W, by1 - by0, '#ffd43b', '#1d1530', p(0.25)); ctx.restore();
    rr(ctx, p(0.02), by0, W - p(0.04), by1 - by0, 10); stroke(ctx, 4);
    ctx.fillStyle = '#1d1530'; rr(ctx, W / 2 - p(0.6), by0 + p(0.3), p(1.2), p(0.55), 8); ctx.fill();
    ctx.fillStyle = '#ffd43b'; ctx.font = `${Math.round(p(0.4))}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('▼ ▼', W / 2, by0 + p(0.58));
    for (const x of [0.5, 2.0]) { ctx.fillStyle = '#ff4b3e'; ctx.beginPath(); ctx.arc(p(x), by1 + p(0.1), p(0.08), 0, Math.PI * 2); ctx.fill(); glow(ctx, p(x), by1 + p(0.1), p(0.25), 'rgba(255,80,60,1)', 0.8); }
  } else if (biome === 'jungle') {
    for (const x of [0.15, 2.35]) {
      ctx.fillStyle = lin(ctx, p(x - 0.15), 0, p(x + 0.15), 0, ['#8a5a3c', '#5c3a26']);
      rr(ctx, p(x - 0.14), by0 - p(0.2), p(0.28), H - by0 + p(0.2), 8); ctx.fill(); stroke(ctx, 2.5);
    }
    ctx.fillStyle = lin(ctx, 0, by0, 0, by1, ['#9c6b44', '#5e3c25']);
    rr(ctx, 0, by0 + p(0.1), W, p(0.55), p(0.25)); ctx.fill(); stroke(ctx, 4);
    ctx.strokeStyle = '#2f8f46'; ctx.lineWidth = p(0.07); ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = p(0.25 + i * 0.25);
      ctx.beginPath(); ctx.moveTo(x, by0 + p(0.5)); ctx.quadraticCurveTo(x + 6, by1 - p(0.1), x - 2, by1 + p(0.05)); ctx.stroke();
      ctx.fillStyle = '#4cc764'; ellipse(ctx, x - 2, by1 + p(0.05), p(0.07), p(0.1)); ctx.fill();
    }
    ctx.fillStyle = '#3fbf6e';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(p(0.2 + i * 0.3), by0 + p(0.12), p(0.18), p(0.09), i, 0, Math.PI * 2); ctx.fill(); }
  } else {
    for (const x of [0.12, 2.38]) {
      ctx.fillStyle = lin(ctx, p(x - 0.1), 0, p(x + 0.1), 0, ['#5a4f9a', '#2a2350']);
      rr(ctx, p(x - 0.11), by0 - p(0.25), p(0.22), H - by0 + p(0.25), 6); ctx.fill(); stroke(ctx, 2.5);
      glow(ctx, p(x), by0 - p(0.15), p(0.3), 'rgba(255,63,216,1)', 0.9);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,63,216,0.25)';
    ctx.fillRect(p(0.2), by0, W - p(0.4), by1 - by0);
    for (let i = 0; i < 4; i++) {
      const y = by0 + p(0.15) + i * ((by1 - by0 - p(0.3)) / 3);
      ctx.fillStyle = lin(ctx, 0, y - 6, 0, y + 6, ['rgba(255,63,216,0)', 'rgba(255,170,240,1)', 'rgba(255,63,216,0)']);
      ctx.fillRect(p(0.2), y - 6, W - p(0.4), 12);
    }
    ctx.restore();
  }
  return c;
}

/** Frente de bloque largo (tren / carro / cápsula) y su corte transversal para extrusión */
export function obstacleBlock(biome, ppu, part) {
  const wM = 2.2, hM = 2.5;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const pal = {
    city: { body: '#2ec4b6', roof: '#e8fffb', stripe: '#ff9f1c', skirt: '#1b6d66' },
    jungle: { body: '#a0703f', roof: '#d7b081', stripe: '#5e3c25', skirt: '#4a2f1c' },
    future: { body: '#e6e9f5', roof: '#ffffff', stripe: '#00e5ff', skirt: '#5a5f7a' }
  }[biome];
  if (part === 'slice') {
    ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(pal.body, 0.1), pal.body, shade(pal.body, -0.25)]);
    rr(ctx, 0, 0, W, H, p(0.25)); ctx.fill();
    ctx.fillStyle = pal.roof; rr(ctx, p(0.08), 0, W - p(0.16), p(0.3), p(0.15)); ctx.fill();
    ctx.fillStyle = pal.stripe; ctx.fillRect(0, p(1.45), W, p(0.22));
    ctx.fillStyle = pal.skirt; ctx.fillRect(0, H - p(0.42), W, p(0.42));
    if (biome === 'jungle') {
      ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 3;
      for (let y = p(0.5); y < H - p(0.4); y += p(0.3)) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    ctx.lineWidth = 3; ctx.strokeStyle = OL; rr(ctx, 1.5, 1.5, W - 3, H - 3, p(0.25)); ctx.stroke();
    return c;
  }
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(pal.body, 0.15), pal.body, shade(pal.body, -0.2)]);
  rr(ctx, 0, 0, W, H, p(0.3)); ctx.fill(); stroke(ctx, 5);
  ctx.fillStyle = pal.roof; rr(ctx, p(0.1), p(0.02), W - p(0.2), p(0.2), p(0.1)); ctx.fill();
  if (biome === 'city') {
    // tranvía
    ctx.fillStyle = '#1d1530'; rr(ctx, p(0.45), p(0.18), W - p(0.9), p(0.32), 6); ctx.fill();
    ctx.fillStyle = '#ffb000'; ctx.font = `${Math.round(p(0.24))}px "Lilita One", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RUSH 7', W / 2, p(0.35));
    ctx.fillStyle = lin(ctx, 0, p(0.6), 0, p(1.5), ['#bfe8ff', '#3c7fc4']);
    rr(ctx, p(0.2), p(0.6), W - p(0.4), p(0.9), p(0.15)); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(p(0.35), p(1.4)); ctx.lineTo(p(0.95), p(0.65)); ctx.lineTo(p(1.25), p(0.65)); ctx.lineTo(p(0.65), p(1.4)); ctx.fill();
    ctx.fillStyle = pal.stripe; ctx.fillRect(0, p(1.6), W, p(0.2));
  } else if (biome === 'jungle') {
    // carro de mina con ídolo
    ctx.strokeStyle = 'rgba(40,20,10,0.5)'; ctx.lineWidth = 3;
    for (let y = p(0.4); y < H - p(0.4); y += p(0.3)) { ctx.beginPath(); ctx.moveTo(p(0.1), y); ctx.lineTo(W - p(0.1), y); ctx.stroke(); }
    ctx.fillStyle = '#6d7480';
    for (const x of [0.15, 1.85]) { ctx.fillRect(p(x), p(0.15), p(0.2), H - p(0.5)); }
    ctx.fillStyle = '#c4a24a';
    ctx.beginPath(); ctx.arc(W / 2, p(1.0), p(0.45), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#2b1a10';
    ctx.fillRect(W / 2 - p(0.22), p(0.85), p(0.12), p(0.12)); ctx.fillRect(W / 2 + p(0.1), p(0.85), p(0.12), p(0.12));
    ctx.fillRect(W / 2 - p(0.15), p(1.15), p(0.3), p(0.07));
    ctx.fillStyle = '#35c2a5'; ctx.beginPath(); ctx.arc(W / 2, p(0.62), p(0.08), 0, Math.PI * 2); ctx.fill();
  } else {
    // cápsula maglev
    ctx.fillStyle = lin(ctx, 0, p(0.4), 0, p(1.3), ['#1d1640', '#4b2a8f']);
    rr(ctx, p(0.25), p(0.4), W - p(0.5), p(0.85), p(0.4)); ctx.fill(); stroke(ctx, 3);
    ctx.save(); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#00e5ff'; rr(ctx, p(0.35), p(1.45), W - p(0.7), p(0.12), 6); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(p(0.7), p(0.65), p(0.25), p(0.08), -0.3, 0, Math.PI * 2); ctx.fill();
  }
  // faros
  for (const x of [0.4, 1.8]) {
    ctx.fillStyle = '#fff6c4'; ctx.beginPath(); ctx.arc(p(x), H - p(0.62), p(0.13), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2.5);
    glow(ctx, p(x), H - p(0.62), p(0.4), biome === 'future' ? 'rgba(0,229,255,1)' : 'rgba(255,240,170,1)', 0.75);
  }
  ctx.fillStyle = pal.skirt; rr(ctx, p(0.05), H - p(0.35), W - p(0.1), p(0.33), 8); ctx.fill();
  return c;
}

export function obstacleMover(biome, ppu, part) {
  const wM = 2.0, hM = 1.55;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const body = { city: '#ffc53d', jungle: '#4f8f3a', future: '#ff3fa0' }[biome];
  if (part === 'slice') {
    ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.3)]);
    rr(ctx, 0, p(0.25), W, H - p(0.25), p(0.2)); ctx.fill();
    ctx.fillStyle = shade(body, -0.4); rr(ctx, p(0.3), 0, W - p(0.6), p(0.45), p(0.15)); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = OL; rr(ctx, 1.5, p(0.25), W - 3, H - p(0.25) - 1.5, p(0.2)); ctx.stroke();
    return c;
  }
  // carrocería
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.2), body, shade(body, -0.25)]);
  ctx.beginPath();
  ctx.moveTo(p(0.05), H - p(0.1));
  ctx.lineTo(p(0.05), p(0.75));
  ctx.quadraticCurveTo(p(0.1), p(0.55), p(0.35), p(0.5));
  ctx.lineTo(p(0.45), p(0.08));
  ctx.lineTo(W - p(0.45), p(0.08));
  ctx.lineTo(W - p(0.35), p(0.5));
  ctx.quadraticCurveTo(W - p(0.1), p(0.55), W - p(0.05), p(0.75));
  ctx.lineTo(W - p(0.05), H - p(0.1));
  ctx.closePath(); ctx.fill(); stroke(ctx, 5);
  ctx.fillStyle = lin(ctx, 0, p(0.12), 0, p(0.5), ['#bfe8ff', '#3c7fc4']);
  ctx.beginPath(); ctx.moveTo(p(0.52), p(0.15)); ctx.lineTo(W - p(0.52), p(0.15)); ctx.lineTo(W - p(0.42), p(0.5)); ctx.lineTo(p(0.42), p(0.5)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.moveTo(p(0.7), p(0.48)); ctx.lineTo(p(0.85), p(0.17)); ctx.lineTo(p(1), p(0.17)); ctx.lineTo(p(0.85), p(0.48)); ctx.fill();
  // parrilla y faros
  ctx.fillStyle = '#2a2236'; rr(ctx, p(0.6), p(0.8), W - p(1.2), p(0.3), 6); ctx.fill();
  ctx.strokeStyle = '#6c6480'; ctx.lineWidth = 2;
  for (let x = p(0.7); x < W - p(0.65); x += p(0.12)) { ctx.beginPath(); ctx.moveTo(x, p(0.83)); ctx.lineTo(x, p(1.07)); ctx.stroke(); }
  const lc = biome === 'future' ? 'rgba(0,229,255,1)' : 'rgba(255,245,180,1)';
  for (const x of [0.32, 1.68]) {
    ctx.fillStyle = '#fffbe0'; ellipse(ctx, p(x), p(0.9), p(0.17), p(0.11)); ctx.fill(); stroke(ctx, 2.5);
    glow(ctx, p(x), p(0.9), p(0.5), lc, 0.9);
  }
  ctx.fillStyle = '#f4f4f4'; rr(ctx, W / 2 - p(0.28), p(1.18), p(0.56), p(0.16), 4); ctx.fill(); stroke(ctx, 1.5);
  if (biome === 'city') {
    ctx.fillStyle = '#1d1530'; rr(ctx, W / 2 - p(0.3), p(0.0), p(0.6), p(0.14), 4); ctx.fill();
    ctx.fillStyle = '#ffc53d'; ctx.font = `${Math.round(p(0.1))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TAXI', W / 2, p(0.07));
  }
  if (biome === 'future') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lin(ctx, 0, H - p(0.15), 0, H, ['rgba(0,229,255,0.9)', 'rgba(0,229,255,0)']);
    ctx.fillRect(p(0.1), H - p(0.15), W - p(0.2), p(0.15)); ctx.restore();
  } else {
    ctx.fillStyle = '#1d1530';
    for (const x of [0.15, 1.6]) { rr(ctx, p(x), H - p(0.22), p(0.25), p(0.22), 5); ctx.fill(); }
  }
  return c;
}

export function rampSlice(biome, ppu) {
  const W = 2.2 * ppu, H = 1 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const col = { city: '#8d99ae', jungle: '#a0703f', future: '#5a4f9a' }[biome];
  // corte de rampa: superficie clara arriba y lados oscuros (se apilan sin escalones marcados)
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(col, -0.05), col, shade(col, -0.35)]);
  ctx.fillRect(0, 0, W, H);
  const top = biome === 'future' ? '#5ef0ff' : biome === 'jungle' ? '#d9b07a' : '#c3cad6';
  ctx.fillStyle = top;
  ctx.fillRect(p(0.08), 0, W - p(0.16), p(0.1));
  ctx.fillStyle = biome === 'future' ? '#ff3fd8' : '#ffd43b';
  ctx.fillRect(0, 0, p(0.12), H);
  ctx.fillRect(W - p(0.12), 0, p(0.12), H);
  ctx.fillStyle = 'rgba(20,10,40,0.6)';
  ctx.fillRect(0, 0, 2, H);
  ctx.fillRect(W - 2, 0, 2, H);
  return c;
}

export function archArt(biome, ppu) {
  const wM = 20, hM = 10;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  if (biome === 'city') {
    for (const x of [1.2, 18.8]) {
      ctx.fillStyle = lin(ctx, p(x - 0.8), 0, p(x + 0.8), 0, ['#c9b8a6', '#8a7866']);
      ctx.fillRect(p(x - 0.8), p(2.5), p(1.6), H - p(2.5)); ctx.beginPath(); ctx.rect(p(x - 0.8), p(2.5), p(1.6), H - p(2.5)); stroke(ctx, 3);
    }
    ctx.fillStyle = lin(ctx, 0, p(1), 0, p(3.2), ['#ddd1c4', '#9d8b78']);
    ctx.fillRect(0, p(1.2), W, p(1.9)); ctx.beginPath(); ctx.rect(0, p(1.2), W, p(1.9)); stroke(ctx, 4);
    ctx.fillStyle = '#6c5c4b'; ctx.fillRect(0, p(2.9), W, p(0.25));
    ctx.fillStyle = '#56657a';
    for (let x = p(0.2); x < W; x += p(0.5)) ctx.fillRect(x, p(0.4), p(0.12), p(0.8));
    ctx.fillRect(0, p(0.4), W, p(0.12));
    ctx.fillStyle = '#2b2140'; rr(ctx, W / 2 - p(2.6), p(1.5), p(5.2), p(1.2), 10); ctx.fill();
    ctx.fillStyle = '#ffe066'; ctx.font = `${Math.round(p(0.8))}px "Lilita One", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 10; ctx.fillText('CIUDAD SOLAR', W / 2, p(2.12)); ctx.shadowBlur = 0;
  } else if (biome === 'jungle') {
    for (const x of [1.2, 18.8]) {
      ctx.fillStyle = lin(ctx, p(x - 1), 0, p(x + 1), 0, ['#a4a08a', '#6e6a58']);
      ctx.fillRect(p(x - 1), p(2), p(2), H - p(2)); ctx.beginPath(); ctx.rect(p(x - 1), p(2), p(2), H - p(2)); stroke(ctx, 3);
      ctx.strokeStyle = 'rgba(40,40,30,0.5)'; ctx.lineWidth = 2;
      for (let y = p(2.6); y < H; y += p(0.8)) { ctx.beginPath(); ctx.moveTo(p(x - 1), y); ctx.lineTo(p(x + 1), y); ctx.stroke(); }
    }
    ctx.fillStyle = lin(ctx, 0, 0, 0, p(2.6), ['#b5b097', '#7d785f']);
    ctx.beginPath(); ctx.moveTo(0, p(2.6)); ctx.lineTo(0, p(0.8)); ctx.quadraticCurveTo(W / 2, -p(0.6), W, p(0.8)); ctx.lineTo(W, p(2.6)); ctx.quadraticCurveTo(W / 2, p(1.4), 0, p(2.6)); ctx.fill(); stroke(ctx, 4);
    ctx.fillStyle = '#35c2a5'; ctx.beginPath(); ctx.arc(W / 2, p(1.0), p(0.45), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 3);
    glow(ctx, W / 2, p(1.0), p(1.2), 'rgba(80,255,200,1)', 0.6);
    ctx.strokeStyle = '#2f8f46'; ctx.lineWidth = p(0.12); ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const x = p(0.6 + i * 1.2); ctx.beginPath(); ctx.moveTo(x, p(1.2)); ctx.quadraticCurveTo(x + 10, p(2.5), x - 5, p(2.4 + (i % 4) * 0.6)); ctx.stroke(); }
    ctx.fillStyle = '#3fbf6e';
    for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse(p(0.3 + i * 0.66), p(0.9 + Math.sin(i) * 0.4), p(0.35), p(0.18), i, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.save();
    ctx.lineWidth = p(0.45); ctx.strokeStyle = '#2a2350';
    ctx.beginPath(); ctx.moveTo(p(1), H); ctx.lineTo(p(1), p(3)); ctx.lineTo(p(4), p(0.4)); ctx.lineTo(W - p(4), p(0.4)); ctx.lineTo(W - p(1), p(3)); ctx.lineTo(W - p(1), H); ctx.stroke();
    ctx.shadowBlur = 24;
    for (const [col, off] of [['#00e5ff', 0], ['#ff3fd8', p(0.5)]]) {
      ctx.shadowColor = col; ctx.strokeStyle = col; ctx.lineWidth = p(0.12);
      ctx.beginPath(); ctx.moveTo(p(1) + off, H); ctx.lineTo(p(1) + off, p(3) + off * 0.4); ctx.lineTo(p(4) + off * 0.3, p(0.4) + off); ctx.lineTo(W - p(4) - off * 0.3, p(0.4) + off); ctx.lineTo(W - p(1) - off, p(3) + off * 0.4); ctx.lineTo(W - p(1) - off, H); ctx.stroke();
    }
    ctx.restore();
  }
  return c;
}

// ======================= OBJETOS =======================
export function coinFrames(size = 72, frames = 8) {
  const c = makeCanvas(size * frames, size);
  const ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const sx = Math.cos((f / frames) * Math.PI * 2);
    const w = Math.max(0.14, Math.abs(sx));
    const cx = f * size + size / 2, cy = size / 2, r = size * 0.42;
    ctx.save();
    ctx.translate(cx, cy);
    // canto
    ctx.fillStyle = '#c77d00';
    ellipse(ctx, 0, 0, r * w + 3, r); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#6b3d00'; ctx.stroke();
    ctx.scale(w, 1);
    ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.3, 2, r, ['#fff7b0', '#ffd43b', '#f29f05']);
    ctx.beginPath(); ctx.arc(-2, 0, r - 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d98a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-2, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    if (sx > 0.2 || sx < -0.2) {
      ctx.fillStyle = '#e07b00';
      ctx.beginPath(); ctx.moveTo(2, -r * 0.5); ctx.lineTo(-r * 0.3, r * 0.06); ctx.lineTo(-2, r * 0.06); ctx.lineTo(-6, r * 0.5); ctx.lineTo(r * 0.28, -r * 0.08); ctx.lineTo(0, -r * 0.08); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.3 * w, cy - r * 0.45, r * 0.2 * w, r * 0.1, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

export function powerUpArt(id, size = 128) {
  const c = makeCanvas(size, size); const ctx = c.getContext('2d');
  const cx = size / 2, cy = size / 2, r = size * 0.44;
  const col = { magnet: '#ff4d6d', shield: '#3fa9ff', boots: '#43d17a', turbo: '#ff9f1c', multiplier: '#b36bff' }[id];
  glow(ctx, cx, cy, r * 1.15, col, 0.6);
  ctx.fillStyle = rad(ctx, cx - r * 0.3, cy - r * 0.35, 4, r, ['rgba(255,255,255,0.95)', shade(col, 0.35), shade(col, -0.35)]);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy);
  const s = r / 50;
  ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const out = () => { ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); };
  if (id === 'magnet') {
    ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(-20, 4); ctx.arc(0, 4, 20, Math.PI, 0, true); ctx.lineTo(20, -18); ctx.lineTo(9, -18); ctx.lineTo(9, 4); ctx.arc(0, 4, 9, 0, Math.PI); ctx.lineTo(-9, -18); ctx.closePath();
    out(); ctx.fillStyle = '#ff3d5a'; ctx.fill();
    ctx.fillStyle = '#e9edf5'; ctx.fillRect(-20, -26, 11, 9); ctx.fillRect(9, -26, 11, 9);
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.strokeRect(-20, -26, 11, 9); ctx.strokeRect(9, -26, 11, 9);
  } else if (id === 'shield') {
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(18, -20, 24, -20); ctx.quadraticCurveTo(24, 14, 0, 28); ctx.quadraticCurveTo(-24, 14, -24, -20); ctx.quadraticCurveTo(-18, -20, 0, -28); ctx.closePath();
    out(); ctx.fillStyle = '#e9f4ff'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(12, -14, 16, -14); ctx.quadraticCurveTo(16, 10, 0, 20); ctx.closePath(); ctx.fillStyle = '#3fa9ff'; ctx.fill();
  } else if (id === 'boots') {
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(0, -22); ctx.lineTo(2, 2); ctx.quadraticCurveTo(22, 4, 24, 14); ctx.lineTo(24, 20); ctx.lineTo(-18, 20); ctx.closePath();
    out(); ctx.fillStyle = '#43d17a'; ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-18, 14, 42, 6);
    ctx.beginPath(); ctx.moveTo(-18, -14); ctx.quadraticCurveTo(-34, -24, -36, -6); ctx.quadraticCurveTo(-30, -10, -26, -2); ctx.quadraticCurveTo(-24, -8, -18, -4); ctx.closePath();
    ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (id === 'turbo') {
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(14, -14, 12, 12); ctx.lineTo(-12, 12); ctx.quadraticCurveTo(-14, -14, 0, -30); ctx.closePath();
    out(); ctx.fillStyle = '#f4f6fb'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fillStyle = '#3fa9ff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-22, 16); ctx.lineTo(-12, 14); ctx.closePath(); ctx.fillStyle = '#ff3d5a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(22, 16); ctx.lineTo(12, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 14); ctx.quadraticCurveTo(0, 38, 8, 14); ctx.closePath(); ctx.fillStyle = '#ffb000'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-4, 14); ctx.quadraticCurveTo(0, 28, 4, 14); ctx.closePath(); ctx.fillStyle = '#fff3b0'; ctx.fill();
  } else {
    ctx.font = '900 34px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.strokeText('x2', 0, 2);
    ctx.fillStyle = '#ffe066'; ctx.fillText('x2', 0, 2);
  }
  ctx.restore();
  return c;
}

// ======================= PARTÍCULAS Y UTILIDADES =======================
export function particleArt() {
  const out = {};
  let c = makeCanvas(32, 32); let ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 16, 16, 0, 16, ['rgba(255,255,255,1)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0)']);
  ctx.fillRect(0, 0, 32, 32); out.p_soft = c;

  c = makeCanvas(32, 32); ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.quadraticCurveTo(18, 14, 32, 16); ctx.quadraticCurveTo(18, 18, 16, 32); ctx.quadraticCurveTo(14, 18, 0, 16); ctx.quadraticCurveTo(14, 14, 16, 0); ctx.fill();
  out.p_spark = c;

  c = makeCanvas(24, 24); ctx = c.getContext('2d');
  ctx.fillStyle = '#5fcf6a';
  ctx.beginPath(); ctx.moveTo(2, 12); ctx.quadraticCurveTo(12, 0, 22, 12); ctx.quadraticCurveTo(12, 24, 2, 12); ctx.fill();
  ctx.strokeStyle = '#2b8a3e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(22, 12); ctx.stroke();
  out.p_leaf = c;

  c = makeCanvas(32, 32); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 16, 16, 2, 15, ['rgba(235,220,200,0.95)', 'rgba(200,185,165,0)']);
  ctx.beginPath(); ctx.arc(16, 16, 15, 0, Math.PI * 2); ctx.fill(); out.p_dust = c;

  c = makeCanvas(6, 64); ctx = c.getContext('2d');
  ctx.fillStyle = lin(ctx, 0, 0, 0, 64, ['rgba(255,255,255,0)', 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0)']);
  ctx.fillRect(0, 0, 6, 64); out.p_line = c;

  c = makeCanvas(14, 8); ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 14, 8); out.p_rect = c;

  c = makeCanvas(256, 96); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 128, 48, 4, 128, ['rgba(20,10,30,0.55)', 'rgba(20,10,30,0.3)', 'rgba(20,10,30,0)']);
  ctx.save(); ctx.scale(1, 96 / 256); ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.restore(); ctx.fill();
  out.shadow = c;

  c = makeCanvas(256, 256); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 128, 128, 0, 128, ['rgba(255,255,255,1)', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']);
  ctx.fillRect(0, 0, 256, 256); out.glow = c;

  c = makeCanvas(512, 512); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 256, 256, 150, 362, ['rgba(10,5,25,0)', 'rgba(10,5,25,0.25)', 'rgba(10,5,25,0.7)']);
  ctx.fillRect(0, 0, 512, 512); out.vignette = c;

  // burbuja del escudo
  c = makeCanvas(256, 300); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 128, 150, 60, 125, ['rgba(120,200,255,0.05)', 'rgba(120,200,255,0.22)', 'rgba(170,230,255,0.75)']);
  ctx.beginPath(); ctx.ellipse(128, 150, 122, 146, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(80, 70, 30, 14, -0.6, 0, Math.PI * 2); ctx.fill();
  out.shield_bubble = c;
  return out;
}

// ======================= FONDOS (capas parallax) =======================
function wrapRect(ctx, W, x, y, w, h) {
  ctx.fillRect(x, y, w, h);
  if (x + w > W) ctx.fillRect(x - W, y, w, h);
}

export function backgroundLayers(biome) {
  const W = 1024;
  const layers = {};
  const r = rng(biome.length * 7919);
  if (biome === 'city') {
    // lejana
    let c = makeCanvas(W, 300); let ctx = c.getContext('2d');
    ctx.fillStyle = '#a9b8e8';
    for (let i = 0; i < 26; i++) {
      const w = 30 + r() * 60, h = 70 + r() * 200, x = r() * W;
      wrapRect(ctx, W, x, 300 - h, w, h);
      if (r() < 0.3) wrapRect(ctx, W, x + w / 2 - 2, 300 - h - 30, 4, 30);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 160; i++) wrapRect(ctx, W, r() * W, 120 + r() * 170, 3, 4);
    layers.far = c;
    // media
    c = makeCanvas(W, 260); ctx = c.getContext('2d');
    for (let i = 0; i < 18; i++) {
      const w = 60 + r() * 90, h = 60 + r() * 170, x = r() * W;
      ctx.fillStyle = ['#6d82c4', '#7a8fd0', '#5f73b5'][i % 3];
      wrapRect(ctx, W, x, 260 - h, w, h);
      ctx.fillStyle = 'rgba(255,236,170,0.75)';
      for (let y = 260 - h + 10; y < 250; y += 16) for (let xx = x + 8; xx < x + w - 8; xx += 14) if (r() < 0.35) wrapRect(ctx, W, xx, y, 6, 8);
    }
    layers.mid = c;
    layers.sky = ['#3d7bd9', '#8ec5ff', '#ffd9a8'];
    layers.sun = { color: '#fff1c1', x: 0.22, y: 0.55, r: 90 };
  } else if (biome === 'jungle') {
    let c = makeCanvas(W, 300); let ctx = c.getContext('2d');
    const mount = (col, base, amp, seedK) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 300);
      for (let x = 0; x <= W; x += 8) {
        const t = (x / W) * Math.PI * 2;
        const y = base - amp * (0.55 * Math.sin(t * 2 + seedK) + 0.3 * Math.sin(t * 5 + seedK * 2) + 0.15 * Math.sin(t * 11));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, 300); ctx.closePath(); ctx.fill();
    };
    mount('#9fcfb6', 150, 90, 1); mount('#7db89c', 200, 60, 3);
    // cascada
    ctx.fillStyle = 'rgba(230,255,255,0.7)'; ctx.fillRect(610, 110, 14, 120);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(617, 232, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    layers.far = c;
    c = makeCanvas(W, 260); ctx = c.getContext('2d');
    ctx.fillStyle = '#2f7a55';
    ctx.beginPath(); ctx.moveTo(0, 260);
    for (let x = 0; x <= W; x += 4) {
      const t = (x / W) * Math.PI * 2;
      ctx.lineTo(x, 130 - 30 * Math.sin(t * 3) - 18 * Math.abs(Math.sin(t * 17)) - 10 * Math.sin(t * 7));
    }
    ctx.lineTo(W, 260); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const x = (i / 9) * W + 40;
      ctx.strokeStyle = '#255f43'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 200); ctx.quadraticCurveTo(x + 10, 120, x + 4, 70); ctx.stroke();
      ctx.fillStyle = '#255f43';
      for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(x + 4, 70); ctx.rotate(-Math.PI + (k / 5) * Math.PI); ctx.beginPath(); ctx.ellipse(28, 0, 30, 7, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    }
    layers.mid = c;
    layers.sky = ['#2b8f8a', '#9ee0c4', '#f6f7c9'];
    layers.sun = { color: '#fffbe0', x: 0.7, y: 0.45, r: 70 };
  } else {
    let c = makeCanvas(W, 300); let ctx = c.getContext('2d');
    for (let i = 0; i < 30; i++) {
      const w = 26 + r() * 50, h = 80 + r() * 210, x = r() * W;
      ctx.fillStyle = '#3a2470';
      wrapRect(ctx, W, x, 300 - h, w, h);
      ctx.fillStyle = r() < 0.5 ? 'rgba(0,229,255,0.7)' : 'rgba(255,63,216,0.7)';
      wrapRect(ctx, W, x, 300 - h, w, 3);
      for (let y = 300 - h + 12; y < 295; y += 12) if (r() < 0.5) wrapRect(ctx, W, x + 4, y, w - 8, 2);
    }
    layers.far = c;
    c = makeCanvas(W, 260); ctx = c.getContext('2d');
    for (let i = 0; i < 16; i++) {
      const w = 50 + r() * 80, h = 90 + r() * 160, x = r() * W;
      ctx.fillStyle = '#1f1446';
      wrapRect(ctx, W, x, 260 - h, w, h);
      const nc = ['#00e5ff', '#ff3fd8', '#b6ff3b'][i % 3];
      ctx.fillStyle = nc;
      wrapRect(ctx, W, x + 3, 260 - h, 3, h);
      wrapRect(ctx, W, x + w - 6, 260 - h + 20, 3, h - 20);
      ctx.fillStyle = 'rgba(160,200,255,0.4)';
      for (let y = 260 - h + 14; y < 250; y += 14) for (let xx = x + 10; xx < x + w - 10; xx += 10) if (r() < 0.3) wrapRect(ctx, W, xx, y, 5, 5);
    }
    layers.mid = c;
    layers.sky = ['#0b0526', '#3a1a6e', '#ff4fa3'];
    layers.sun = { color: '#ffd1f0', x: 0.75, y: 0.35, r: 80, planet: true };
    layers.stars = true;
  }
  // nubes / niebla
  const c = makeCanvas(W, 200); const ctx = c.getContext('2d');
  const cloudCol = biome === 'future' ? 'rgba(180,120,255,0.35)' : biome === 'jungle' ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 7; i++) {
    const x = (i / 7) * W + r() * 60, y = 40 + r() * 100;
    ctx.fillStyle = cloudCol;
    for (let k = 0; k < 6; k++) {
      const cx = x + k * 22 - 50, cy = y + Math.sin(k * 2) * 8;
      for (const off of [0, -W, W]) { ctx.beginPath(); ctx.arc(cx + off, cy, 20 + r() * 16, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  layers.clouds = c;
  return layers;
}
