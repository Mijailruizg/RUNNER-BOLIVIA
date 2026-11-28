// Decorado de las regiones de Bolivia: edificios, árboles, objetos, animales y fondos.
// Todo es dibujo vectorial original en Canvas 2D (escala: ppu = píxeles por metro).
import { makeCanvas, rng, rr, lin, rad, shade, ellipse } from './canvas.js';
import { jungleTree, junglePalm, jungleFern, jungleRock } from './worldArt.js';

const OL = '#231733';

export function stroke(ctx, w = 3, c = OL) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = w;
  ctx.strokeStyle = c;
  ctx.stroke();
}

export function glow(ctx, x, y, r, color, a = 0.8) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a;
  ctx.fillStyle = rad(ctx, x, y, 0, r, [color, 'rgba(0,0,0,0)']);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

//  techos y ventanas
function tileRoof(ctx, x, y, w, h, col = '#c0502b') {
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [shade(col, 0.15), shade(col, -0.2)]);
  ctx.beginPath();
  ctx.moveTo(x - h * 0.4, y + h);
  ctx.lineTo(x + h * 0.3, y);
  ctx.lineTo(x + w - h * 0.3, y);
  ctx.lineTo(x + w + h * 0.4, y + h);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = shade(col, -0.35);
  ctx.lineWidth = 2;
  const step = Math.max(8, h / 4);
  for (let yy = y + step; yy < y + h; yy += step) {
    ctx.beginPath();
    for (let xx = x - h; xx < x + w + h; xx += step * 1.2) {
      ctx.moveTo(xx, yy);
      ctx.quadraticCurveTo(xx + step * 0.6, yy - step * 0.6, xx + step * 1.2, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function windowBox(ctx, x, y, w, h, opts = {}) {
  const frame = opts.frame || '#ffffff';
  ctx.fillStyle = frame;
  rr(ctx, x - 3, y - 3, w + 6, h + 6, opts.arch ? w / 2 : 4);
  ctx.fill();
  ctx.fillStyle = opts.lit ? lin(ctx, 0, y, 0, y + h, ['#fff3b0', '#ffc861']) : lin(ctx, 0, y, 0, y + h, ['#c4e6ff', '#4f83c2']);
  rr(ctx, x, y, w, h, opts.arch ? w / 2 : 3);
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, opts.arch ? w / 2 : 3);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.6); ctx.lineTo(x + w * 0.6, y); ctx.lineTo(x + w * 0.85, y); ctx.lineTo(x, y + h * 0.95); ctx.fill();
  ctx.restore();
  if (opts.bars) {
    ctx.strokeStyle = '#2b2b33';
    ctx.lineWidth = 2;
    for (let xx = x + w / 4; xx < x + w; xx += w / 4) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + h); ctx.stroke(); }
  } else {
    ctx.fillStyle = frame;
    ctx.fillRect(x + w / 2 - 1.5, y, 3, h);
  }
  if (opts.shutters) {
    ctx.fillStyle = opts.shutters;
    ctx.fillRect(x - w * 0.42, y - 2, w * 0.36, h + 4);
    ctx.fillRect(x + w * 1.06, y - 2, w * 0.36, h + 4);
    ctx.strokeStyle = shade(opts.shutters, -0.35);
    ctx.lineWidth = 1.5;
    for (let yy = y + 4; yy < y + h; yy += 6) {
      ctx.beginPath(); ctx.moveTo(x - w * 0.42, yy); ctx.lineTo(x - w * 0.06, yy); ctx.moveTo(x + w * 1.06, yy); ctx.lineTo(x + w * 1.42, yy); ctx.stroke();
    }
  }
}

function sign(ctx, text, cx, cy, w, h, bg, fg, fontPx) {
  ctx.fillStyle = bg;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(10, h / 3));
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.font = `${Math.round(fontPx)}px "Lilita One", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(text, cx, cy + 1);
}

function plants(ctx, x, y, w, r, s) {
  ctx.fillStyle = '#b5543b';
  ctx.fillRect(x, y, w, s * 0.2);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = k % 2 ? '#3fa34d' : '#2b8a3e';
    ctx.beginPath(); ctx.arc(x + 5 + k * (w / 4), y, s * 0.13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = pick(r, ['#ff5d8f', '#ffd23f', '#ff7a1a']);
  ctx.beginPath(); ctx.arc(x + w * 0.35, y - s * 0.05, 3.5, 0, Math.PI * 2); ctx.arc(x + w * 0.75, y - s * 0.02, 3.5, 0, Math.PI * 2); ctx.fill();
}

function bricks(ctx, x, y, w, h, col, s) {
  ctx.fillStyle = col;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = shade(col, -0.25);
  ctx.lineWidth = 1;
  const bh = s * 0.16, bw = s * 0.42;
  for (let yy = y, row = 0; yy < y + h; yy += bh, row++) {
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
    for (let xx = x + (row % 2 ? bw / 2 : 0); xx < x + w; xx += bw) {
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + bh); ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- edificios
const SCZ_SIGNS = ['SALTEÑAS', 'CUÑAPÉS', 'FARMACIA', 'LIBRERÍA', 'HELADOS', 'PAN DE ARROZ', 'MERCADO'];
const CBBA_SIGNS = ['SILPANCHO', 'MERCADO', 'HELADERÍA', 'PANADERÍA', 'FERRETERÍA'];

export function building(style, seed, ppu) {
  const r = rng(seed * 977 + style.length * 31);
  const p = (m) => m * ppu;
  let wM = 7, hM = 8;
  if (style === 'cruceno') { wM = 7 + r() * 1.5; hM = r() < 0.5 ? 5.4 : 7.8; }
  if (style === 'modern') { wM = 7; hM = 16 + r() * 8; }
  if (style === 'andean') { wM = 5.5 + r() * 1.5; hM = 10 + Math.floor(r() * 4) * 2.6; }
  if (style === 'colonial_white' || style === 'colonial_stone') { wM = 7 + r() * 2; hM = 7.4; }
  if (style === 'valley') { wM = 7; hM = 9 + Math.floor(r() * 3) * 2.6; }
  if (style === 'adobe' || style === 'chiquitano_house') { wM = 7; hM = 4.4; }
  if (style === 'lakehouse') { wM = 6.5; hM = 6.6; }
  if (style === 'hut') { wM = 6; hM = 6; }
  if (style === 'mission') { wM = 11; hM = 11; }
  if (style === 'salthotel') { wM = 8; hM = 5; }
  const W = p(wM), H = p(hM);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  if (style === 'cruceno') {
    const wall = pick(r, ['#f6d38b', '#f4a9a0', '#a8e0c5', '#f7f1e3', '#b7d3f2', '#f2b880']);
    const roofH = p(1.1);
    const gal = p(3.1); // galería (planta baja)
    ctx.fillStyle = lin(ctx, 0, roofH, 0, H, [shade(wall, 0.1), wall]);
    ctx.fillRect(p(0.2), roofH, W - p(0.4), H - roofH);
    tileRoof(ctx, p(0.2), 0, W - p(0.4), roofH);
    if (hM > 6) {
      // planta alta con balcones
      const n = Math.floor(wM / 2);
      for (let i = 0; i < n; i++) {
        const x = p(0.6) + i * ((W - p(1.2)) / n) + p(0.35);
        windowBox(ctx, x, roofH + p(0.6), p(0.9), p(1.4), { shutters: pick(r, ['#2e6b3a', '#7a4a2b', '#1d4e89']) });
        ctx.fillStyle = '#3a2a22';
        ctx.fillRect(x - p(0.2), roofH + p(2.05), p(1.3), p(0.12));
      }
    }
    // alero de la galería
    tileRoof(ctx, 0, H - gal - p(0.5), W, p(0.55));
    ctx.fillStyle = 'rgba(40,20,10,0.35)';
    ctx.fillRect(p(0.2), H - gal + p(0.05), W - p(0.4), gal);
    // fondo de la galería: puertas de tiendas
    const shops = 2;
    for (let i = 0; i < shops; i++) {
      const sx = p(0.9) + i * (W - p(1.8)) / shops;
      const sw = (W - p(1.8)) / shops - p(0.4);
      ctx.fillStyle = shade(wall, -0.15);
      ctx.fillRect(sx, H - gal + p(0.4), sw, gal - p(0.4));
      ctx.fillStyle = lin(ctx, 0, H - gal, 0, H, ['#9fd6ff', '#2f6aa8']);
      ctx.fillRect(sx + p(0.2), H - gal + p(1.1), sw - p(0.4), gal - p(1.1));
      sign(ctx, pick(r, SCZ_SIGNS), sx + sw / 2, H - gal + p(0.7), sw - p(0.1), p(0.5), '#2b2140', '#ffe066', p(0.3));
    }
    // pilares de madera
    const cols = Math.max(4, Math.floor(wM / 1.8));
    for (let i = 0; i <= cols; i++) {
      const x = p(0.25) + (i * (W - p(0.5))) / cols;
      ctx.fillStyle = lin(ctx, x - 6, 0, x + 6, 0, ['#9a6a3e', '#5e3c22']);
      ctx.fillRect(x - p(0.11), H - gal - p(0.05), p(0.22), gal);
      ctx.fillStyle = '#4a2e1a';
      ctx.fillRect(x - p(0.16), H - p(0.18), p(0.32), p(0.18));
    }
  } else if (style === 'modern') {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, ['#8fd3ff', '#3f7fc4', '#25507f']);
    ctx.fillRect(p(0.3), p(0.8), W - p(0.6), H - p(0.8));
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    for (let y = p(0.8); y < H; y += p(1.3)) { ctx.beginPath(); ctx.moveTo(p(0.3), y); ctx.lineTo(W - p(0.3), y); ctx.stroke(); }
    for (let x = p(0.3); x < W; x += p(1.15)) { ctx.beginPath(); ctx.moveTo(x, p(0.8)); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(p(0.3), H * 0.7); ctx.lineTo(W * 0.7, p(0.8)); ctx.lineTo(W - p(0.3), p(0.8)); ctx.lineTo(p(0.3), H * 0.95); ctx.fill();
    ctx.fillStyle = '#e8edf5';
    ctx.fillRect(0, p(0.5), W, p(0.4));
    ctx.fillRect(0, H - p(3.4), W, p(0.3));
    ctx.fillStyle = '#d9e2ec';
    ctx.fillRect(W / 2 - p(0.08), 0, p(0.16), p(0.6));
    glow(ctx, W / 2, p(0.05), p(0.4), 'rgba(255,60,80,1)');
    sign(ctx, 'EQUIPETROL', W / 2, H - p(3.9), p(4), p(0.6), '#1d1530', '#7fe3ff', p(0.38));
    ctx.beginPath(); ctx.rect(p(0.3), p(0.8), W - p(0.6), H - p(0.8)); stroke(ctx, 3);
  } else if (style === 'andean') {
    const painted = r() < 0.3;
    if (painted) {
      // fachada colorida de inspiración andina contemporánea
      const cols = ['#ff3d7f', '#2ec4b6', '#ffd23f', '#7a5cff', '#ff7a1a'];
      ctx.fillStyle = '#f7f1e3';
      ctx.fillRect(p(0.2), 0, W - p(0.4), H);
      for (let y = p(0.3), k = 0; y < H - p(3); y += p(1.3), k++) {
        ctx.fillStyle = cols[k % cols.length];
        for (let x = p(0.2); x < W - p(0.2); x += p(1)) {
          ctx.beginPath(); ctx.moveTo(x, y + p(1)); ctx.lineTo(x + p(0.5), y); ctx.lineTo(x + p(1), y + p(1)); ctx.closePath(); ctx.fill();
        }
      }
    } else bricks(ctx, p(0.2), 0, W - p(0.4), H, pick(r, ['#b5532f', '#a94c2b', '#c0623a']), ppu);
    const floors = Math.floor((H - p(3)) / p(2.6));
    for (let f = 0; f < floors; f++) {
      const y = p(0.8) + f * p(2.6);
      const n = Math.max(2, Math.floor(wM / 1.8));
      for (let i = 0; i < n; i++) {
        if (r() < 0.12) continue;
        const x = p(0.6) + i * ((W - p(1.2)) / n) + p(0.2);
        windowBox(ctx, x, y, p(0.95), p(1.2), { frame: painted ? '#1d1530' : '#e9e2d6', lit: r() < 0.2 });
      }
    }
    // planta baja: tienda con persiana metálica
    ctx.fillStyle = '#6d7480';
    ctx.fillRect(p(0.5), H - p(2.4), W - p(1), p(2.4));
    ctx.strokeStyle = '#4a5160'; ctx.lineWidth = 2;
    for (let y = H - p(2.3); y < H; y += 6) { ctx.beginPath(); ctx.moveTo(p(0.5), y); ctx.lineTo(W - p(0.5), y); ctx.stroke(); }
    sign(ctx, pick(r, ['ABARROTES', 'API', 'SALTEÑERÍA', 'FOTOCOPIAS']), W / 2, H - p(2.7), W * 0.7, p(0.55), '#ffd23f', '#1d1530', p(0.36));
    // fierros en la azotea
    ctx.strokeStyle = '#5a5a66'; ctx.lineWidth = 2;
    for (let x = p(0.5); x < W - p(0.4); x += p(1.1)) { ctx.beginPath(); ctx.moveTo(x, p(0.1)); ctx.lineTo(x, -p(0.6)); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(p(0.2), 0, W - p(0.4), H); stroke(ctx, 3);
  } else if (style === 'colonial_white' || style === 'colonial_stone' || style === 'lakehouse') {
    const stone = style === 'colonial_stone';
    const lake = style === 'lakehouse';
    const wall = stone ? pick(r, ['#c9a77c', '#b9a58a', '#d4b483']) : lake ? pick(r, ['#e9dcc4', '#d9c3a0', '#f2e6d0']) : '#f7f4ec';
    const roofH = p(1);
    ctx.fillStyle = lin(ctx, 0, roofH, 0, H, [shade(wall, 0.08), shade(wall, -0.08)]);
    ctx.fillRect(p(0.2), roofH, W - p(0.4), H - roofH);
    if (stone) {
      ctx.strokeStyle = shade(wall, -0.25); ctx.lineWidth = 1.5;
      for (let y = roofH + p(0.5); y < H; y += p(0.5)) { ctx.beginPath(); ctx.moveTo(p(0.2), y); ctx.lineTo(W - p(0.2), y); ctx.stroke(); }
    }
    tileRoof(ctx, p(0.2), 0, W - p(0.4), roofH, lake ? '#b5652f' : '#c0502b');
    const wood = lake ? '#1d6fd1' : stone ? '#4a2e1a' : pick(r, ['#2e6b3a', '#5e3c22', '#1d4e89']);
    // balcón de madera en el piso alto
    const bx = W * 0.2, bw = W * 0.6, by = roofH + p(0.5);
    if (stone) {
      ctx.fillStyle = wood;
      rr(ctx, bx, by, bw, p(2.1), 4); ctx.fill(); stroke(ctx, 2.5);
      for (let i = 0; i < 4; i++) windowBox(ctx, bx + p(0.25) + i * (bw - p(0.5)) / 4, by + p(0.3), (bw - p(0.5)) / 4 - p(0.2), p(1.1), { frame: '#6b4a2b' });
      ctx.fillStyle = shade(wood, 0.2);
      ctx.fillRect(bx, by + p(1.6), bw, p(0.15));
    } else {
      windowBox(ctx, bx + p(0.4), by, p(1), p(1.6), { frame: wood });
      windowBox(ctx, bx + bw - p(1.4), by, p(1), p(1.6), { frame: wood });
      ctx.fillStyle = wood;
      ctx.fillRect(bx - p(0.2), by + p(1.6), bw + p(0.4), p(0.18));
      ctx.strokeStyle = wood; ctx.lineWidth = 2.5;
      for (let x = bx - p(0.1); x < bx + bw + p(0.2); x += p(0.22)) { ctx.beginPath(); ctx.moveTo(x, by + p(1.6)); ctx.lineTo(x, by + p(0.95)); ctx.stroke(); }
      ctx.fillRect(bx - p(0.2), by + p(0.9), bw + p(0.4), p(0.1));
      plants(ctx, bx + bw * 0.4, by + p(0.85), p(1), r, ppu);
    }
    // puerta con arco
    const dx = W / 2 - p(0.75), dy = H - p(2.7);
    ctx.fillStyle = stone ? '#9c7a55' : shade(wall, -0.12);
    rr(ctx, dx - p(0.25), dy - p(0.25), p(2), p(3), p(1)); ctx.fill();
    ctx.fillStyle = lake ? '#1d6fd1' : '#5e3c22';
    rr(ctx, dx, dy, p(1.5), p(2.7), p(0.75)); ctx.fill(); stroke(ctx, 2.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dx + p(0.75), dy + p(0.3)); ctx.lineTo(dx + p(0.75), H); ctx.stroke();
    windowBox(ctx, p(0.8), H - p(2.2), p(0.9), p(1.2), { frame: wood, bars: true });
    windowBox(ctx, W - p(1.7), H - p(2.2), p(0.9), p(1.2), { frame: wood, bars: true });
    ctx.beginPath(); ctx.rect(p(0.2), roofH, W - p(0.4), H - roofH); stroke(ctx, 3);
  } else if (style === 'valley') {
    const wall = pick(r, ['#e9a66b', '#f2d5a0', '#d98c6b', '#c9e4b4']);
    ctx.fillStyle = lin(ctx, 0, 0, 0, H, [shade(wall, 0.1), wall]);
    ctx.fillRect(p(0.3), p(0.4), W - p(0.6), H - p(0.4));
    ctx.fillStyle = shade(wall, -0.3); ctx.fillRect(0, p(0.3), W, p(0.3));
    const floors = Math.floor((H - p(3.2)) / p(2.6));
    for (let f = 0; f < floors; f++) {
      const y = p(1) + f * p(2.6);
      for (let i = 0; i < 3; i++) windowBox(ctx, p(0.9) + i * (W - p(1.8)) / 3 + p(0.3), y, p(1.1), p(1.3), { lit: r() < 0.2 });
      if (f % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(p(0.6), y + p(1.45), W - p(1.2), p(0.12)); plants(ctx, p(1), y + p(1.4), p(1.4), r, ppu); }
    }
    ctx.fillStyle = lin(ctx, 0, H - p(2.6), 0, H, ['#9fd6ff', '#2f6aa8']);
    ctx.fillRect(p(0.7), H - p(2.2), W - p(1.4), p(2.2));
    sign(ctx, pick(r, CBBA_SIGNS), W / 2, H - p(2.6), W * 0.7, p(0.55), '#c0392b', '#fff', p(0.36));
    ctx.beginPath(); ctx.rect(p(0.3), p(0.4), W - p(0.6), H - p(0.4)); stroke(ctx, 3);
  } else if (style === 'adobe' || style === 'chiquitano_house') {
    const chiq = style === 'chiquitano_house';
    const wall = chiq ? '#f4efe4' : pick(r, ['#d9b48a', '#e2c49c', '#f1e4cf']);
    ctx.fillStyle = wall;
    ctx.fillRect(p(0.4), p(1.4), W - p(0.8), H - p(1.4));
    if (chiq) {
      // techo de paja con galería de horcones
      ctx.fillStyle = lin(ctx, 0, 0, 0, p(1.6), ['#d9b05a', '#a8803a']);
      ctx.beginPath(); ctx.moveTo(-p(0.2), p(1.8)); ctx.lineTo(p(1), 0); ctx.lineTo(W - p(1), 0); ctx.lineTo(W + p(0.2), p(1.8)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.strokeStyle = 'rgba(90,60,20,0.5)'; ctx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 6) { ctx.beginPath(); ctx.moveTo(x, p(1.7)); ctx.lineTo(x + 3, p(0.3)); ctx.stroke(); }
      for (let i = 0; i < 4; i++) { const x = p(0.5) + i * (W - p(1)) / 3; ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - p(0.1), p(1.7), p(0.2), H - p(1.7)); }
      ctx.fillStyle = '#b5532f'; ctx.fillRect(p(0.4), H - p(0.5), W - p(0.8), p(0.5));
    } else {
      tileRoof(ctx, p(0.4), p(0.4), W - p(0.8), p(1.0));
    }
    ctx.fillStyle = chiq ? '#8a5a2b' : '#1d6fd1';
    rr(ctx, W / 2 - p(0.6), H - p(2.4), p(1.2), p(2.4), 4); ctx.fill(); stroke(ctx, 2.5);
    windowBox(ctx, p(1.1), H - p(2.2), p(0.9), p(1), { frame: chiq ? '#8a5a2b' : '#1d6fd1', bars: true });
    windowBox(ctx, W - p(2), H - p(2.2), p(0.9), p(1), { frame: chiq ? '#8a5a2b' : '#1d6fd1', bars: true });
    if (!chiq) plants(ctx, p(0.8), H - p(0.4), p(1.6), r, ppu);
    ctx.beginPath(); ctx.rect(p(0.4), p(1.4), W - p(0.8), H - p(1.4)); stroke(ctx, 3);
  } else if (style === 'hut') {
    ctx.fillStyle = '#6b4a2b';
    for (const x of [0.8, 2.9, 5]) ctx.fillRect(p(x), p(3.3), p(0.25), H - p(3.3));
    ctx.fillStyle = lin(ctx, 0, p(1.6), 0, p(3.4), ['#b98a5a', '#8a5a3c']);
    ctx.fillRect(p(0.6), p(1.8), W - p(1.2), p(1.6));
    ctx.strokeStyle = 'rgba(50,25,10,0.4)'; ctx.lineWidth = 2;
    for (let x = p(0.8); x < W - p(0.6); x += p(0.35)) { ctx.beginPath(); ctx.moveTo(x, p(1.8)); ctx.lineTo(x, p(3.4)); ctx.stroke(); }
    ctx.fillStyle = '#3d2b1f'; ctx.fillRect(W / 2 - p(0.4), p(2.2), p(0.8), p(1.2));
    ctx.fillStyle = lin(ctx, 0, 0, 0, p(2), ['#c9a24a', '#8f6f2a']);
    ctx.beginPath(); ctx.moveTo(0, p(2)); ctx.lineTo(W / 2, 0); ctx.lineTo(W, p(2)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
    ctx.strokeStyle = 'rgba(80,60,10,0.5)';
    for (let i = 0; i < 20; i++) { const x = (i / 20) * W; ctx.beginPath(); ctx.moveTo(x, p(2)); ctx.lineTo(W / 2 + (x - W / 2) * 0.2, p(0.3)); ctx.stroke(); }
    ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p(0.9), H); ctx.lineTo(p(2.2), p(3.4)); ctx.stroke();
  } else if (style === 'mission') {
    // fachada inspirada en los templos misionales de Chiquitos (representación respetuosa)
    ctx.fillStyle = lin(ctx, 0, 0, 0, p(2.4), ['#7a4a2b', '#5e3622']);
    ctx.beginPath(); ctx.moveTo(-p(0.3), p(2.6)); ctx.lineTo(W / 2, 0); ctx.lineTo(W + p(0.3), p(2.6)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#f2e3c4';
    ctx.fillRect(p(0.8), p(2.6), W - p(1.6), H - p(2.6));
    // motivos pintados
    ctx.strokeStyle = '#a0522d'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const x = p(1.4) + i * (W - p(2.8)) / 5;
      ctx.beginPath(); ctx.arc(x, p(3.6), p(0.35), 0, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, p(3.6), p(0.15), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#c0732e';
    ctx.fillRect(p(0.8), p(4.3), W - p(1.6), p(0.3));
    ctx.fillStyle = '#2e6b3a';
    for (let x = p(1.2); x < W - p(1); x += p(0.7)) { ctx.beginPath(); ctx.ellipse(x, p(4.45), p(0.2), p(0.1), 0, 0, Math.PI * 2); ctx.fill(); }
    // columnas salomónicas de madera
    for (let i = 0; i < 6; i++) {
      const x = p(1) + i * (W - p(2)) / 5;
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - p(0.18), p(2.6), p(0.36), H - p(2.6));
      ctx.strokeStyle = '#5e3622'; ctx.lineWidth = 3;
      for (let y = p(2.8); y < H; y += p(0.5)) { ctx.beginPath(); ctx.moveTo(x - p(0.18), y); ctx.lineTo(x + p(0.18), y + p(0.25)); ctx.stroke(); }
    }
    ctx.fillStyle = '#5e3622';
    rr(ctx, W / 2 - p(1), H - p(3.6), p(2), p(3.6), p(1)); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#e0a040';
    ctx.beginPath(); ctx.arc(W / 2, p(1.4), p(0.5), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
    ctx.beginPath(); ctx.rect(p(0.8), p(2.6), W - p(1.6), H - p(2.6)); stroke(ctx, 3);
  } else if (style === 'salthotel') {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(p(0.3), p(1), W - p(0.6), H - p(1));
    ctx.strokeStyle = '#d6cfc0'; ctx.lineWidth = 2;
    for (let y = p(1); y < H; y += p(0.4)) {
      ctx.beginPath(); ctx.moveTo(p(0.3), y); ctx.lineTo(W - p(0.3), y); ctx.stroke();
      for (let x = p(0.3) + ((y / p(0.4)) % 2) * p(0.4); x < W; x += p(0.8)) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + p(0.4)); ctx.stroke(); }
    }
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(0, p(0.7), W, p(0.35));
    windowBox(ctx, p(1.2), p(1.8), p(1.1), p(1.1), { frame: '#8a6a4a' });
    windowBox(ctx, W - p(2.3), p(1.8), p(1.1), p(1.1), { frame: '#8a6a4a' });
    ctx.fillStyle = '#8a6a4a'; rr(ctx, W / 2 - p(0.6), H - p(2.3), p(1.2), p(2.3), 4); ctx.fill();
    sign(ctx, 'HOTEL DE SAL', W / 2, p(1.3), p(3.6), p(0.5), '#1d4ed8', '#fff', p(0.32));
    ctx.beginPath(); ctx.rect(p(0.3), p(1), W - p(0.6), H - p(1)); stroke(ctx, 3);
    // banderas
    const flags = [['#e63946', '#ffd23f', '#2a9d8f'], ['#e63946', '#ffffff', '#1d4ed8'], ['#2a9d8f', '#ffffff', '#2a9d8f']];
    flags.forEach((f, i) => {
      const x = p(1 + i * 3);
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(x, 0, 3, p(0.8));
      f.forEach((col, k) => { ctx.fillStyle = col; ctx.fillRect(x + 3, k * p(0.12), p(0.6), p(0.12)); });
    });
  }
  return { canvas: c, wM };
}

// ---------------------------------------------------------------- árboles
export function tree(style, seed, ppu) {
  const r = rng(seed * 53 + style.length * 7);
  const p = (m) => m * ppu;
  if (style === 'palm') return { canvas: junglePalm(ppu, seed + 2) };
  if (style === 'giant') return { canvas: jungleTree(ppu, seed) };
  let wM = 5, hM = 7;
  if (style === 'cactus') { wM = 2.6; hM = 5; }
  if (style === 'eucalyptus') { wM = 3.5; hM = 11; }
  if (style === 'totora') { wM = 3.5; hM = 2.6; }
  if (style === 'vineyard') { wM = 7; hM = 2.2; }
  if (style === 'toborochi') { wM = 6; hM = 8; }
  if (style === 'dryforest') { wM = 6; hM = 7.5; }
  if (style === 'molle') { wM = 6; hM = 6.5; }
  const W = p(wM), H = p(hM);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const cx = W / 2;
  const blobs = (cols, n, x0, y0, rx, ry, rMin, rMax) => {
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = r();
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.beginPath(); ctx.arc(x0 + Math.cos(a) * d * rx, y0 + Math.sin(a) * d * ry, rMin + r() * (rMax - rMin), 0, Math.PI * 2); ctx.fill();
    }
  };
  const trunk = (x, y0, y1, w, col) => {
    ctx.fillStyle = lin(ctx, x - w, 0, x + w, 0, [shade(col, 0.15), shade(col, -0.25)]);
    ctx.beginPath(); ctx.moveTo(x - w * 0.6, y0); ctx.lineTo(x - w, y1); ctx.lineTo(x + w, y1); ctx.lineTo(x + w * 0.6, y0); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
  };
  if (style === 'tajibo_pink' || style === 'tajibo_yellow' || style === 'jacaranda') {
    const flowers = style === 'tajibo_pink' ? ['#ff6fae', '#ff9fcf', '#ff4f9a', '#ffc2de'] : style === 'tajibo_yellow' ? ['#ffd23f', '#ffe680', '#ffc300', '#fff1a8'] : ['#9b6bff', '#b48cff', '#7a5cff', '#d0b8ff'];
    trunk(cx, p(2.5), H, p(0.35), '#7a6a5a');
    ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = p(0.16); ctx.lineCap = 'round';
    for (const [dx, dy] of [[-1.4, 1.6], [1.3, 1.4], [-0.4, 0.9], [0.6, 1.1]]) { ctx.beginPath(); ctx.moveTo(cx, p(3.4)); ctx.quadraticCurveTo(cx + p(dx * 0.4), p(2.6), cx + p(dx), p(dy + 0.6)); ctx.stroke(); }
    blobs(['#3f9a4c', '#2f8a3e'], 6, cx, p(2.2), p(1.6), p(0.9), p(0.4), p(0.7));
    blobs(flowers, 34, cx, p(2.2), p(2.1), p(1.3), p(0.35), p(0.75));
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(cx - p(0.6), p(1.6), p(0.5), 0, Math.PI * 2); ctx.fill();
  } else if (style === 'cactus') {
    ctx.fillStyle = '#8a8070'; ellipse(ctx, cx, H - p(0.3), p(1.2), p(0.35)); ctx.fill(); stroke(ctx, 2);
    const col = (x, y0, y1, w) => {
      ctx.fillStyle = lin(ctx, x - w, 0, x + w, 0, ['#7fb069', '#4f7f3a']);
      rr(ctx, x - w, y0, w * 2, y1 - y0, w); ctx.fill(); stroke(ctx, 2.5);
      ctx.strokeStyle = 'rgba(30,60,20,0.5)'; ctx.lineWidth = 1.5;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * w * 0.5, y0 + w); ctx.lineTo(x + k * w * 0.5, y1 - 4); ctx.stroke(); }
    };
    col(cx, p(0.3), H - p(0.3), p(0.32));
    col(cx - p(0.75), p(1.4), p(2.8), p(0.24));
    col(cx + p(0.75), p(1), p(2.4), p(0.24));
    ctx.fillStyle = '#4f7f3a';
    ctx.fillRect(cx - p(0.75), p(2.5), p(0.5), p(0.3));
    ctx.fillRect(cx + p(0.25), p(2.1), p(0.5), p(0.3));
  } else if (style === 'eucalyptus') {
    trunk(cx, p(2), H, p(0.25), '#d9d4c8');
    ctx.strokeStyle = '#bdb6a6'; ctx.lineWidth = 3;
    blobs(['#7a9e8a', '#6a8f7b', '#8fb09c'], 20, cx, p(3.5), p(1.3), p(3), p(0.3), p(0.6));
  } else if (style === 'totora') {
    for (let i = 0; i < 40; i++) {
      const x = p(0.3) + r() * (W - p(0.6)), h = p(1.2 + r() * 1.3);
      ctx.strokeStyle = r() < 0.5 ? '#9fb34a' : '#c9b458'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + (r() - 0.5) * 12, H - h / 2, x + (r() - 0.5) * 20, H - h); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,110,180,0.5)'; ctx.fillRect(0, H - p(0.2), W, p(0.2));
  } else if (style === 'vineyard') {
    for (let i = 0; i < 6; i++) { const x = p(0.4) + i * p(1.25); ctx.fillStyle = '#7a5a38'; ctx.fillRect(x, p(0.4), p(0.12), H - p(0.4)); }
    ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 1.5;
    for (const y of [0.6, 1.2]) { ctx.beginPath(); ctx.moveTo(0, p(y)); ctx.lineTo(W, p(y)); ctx.stroke(); }
    blobs(['#5fae4d', '#4c9a3e', '#7cc35f'], 60, W / 2, p(0.9), W / 2, p(0.45), p(0.22), p(0.4));
    for (let i = 0; i < 14; i++) {
      const x = p(0.4) + r() * (W - p(0.8)), y = p(1.05) + r() * p(0.4);
      ctx.fillStyle = r() < 0.7 ? '#6a2c7a' : '#9bd16a';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (k % 2) * 5 - 2, y + Math.floor(k / 2) * 5, 3.2, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (style === 'toborochi') {
    // tronco de botella característico del oriente boliviano
    ctx.fillStyle = lin(ctx, cx - p(1), 0, cx + p(1), 0, ['#a9c08a', '#7f9a62']);
    ctx.beginPath();
    ctx.moveTo(cx - p(0.35), p(2.6));
    ctx.bezierCurveTo(cx - p(1.4), p(4), cx - p(1.3), H - p(0.8), cx - p(0.6), H);
    ctx.lineTo(cx + p(0.6), H);
    ctx.bezierCurveTo(cx + p(1.3), H - p(0.8), cx + p(1.4), p(4), cx + p(0.35), p(2.6));
    ctx.closePath(); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#5f7a4a';
    for (let i = 0; i < 18; i++) { const y = p(3) + r() * (H - p(3.5)); const x = cx + (r() - 0.5) * p(1.8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 3); ctx.lineTo(x + 2, y + 2); ctx.fill(); }
    ctx.strokeStyle = '#7f9a62'; ctx.lineWidth = p(0.12); ctx.lineCap = 'round';
    for (const dx of [-1.8, -0.8, 0.9, 1.9]) { ctx.beginPath(); ctx.moveTo(cx, p(2.7)); ctx.quadraticCurveTo(cx + p(dx * 0.5), p(1.6), cx + p(dx), p(1.2)); ctx.stroke(); }
    blobs(['#ff8fc8', '#ff6fae', '#ffd1e8', '#7cb342'], 26, cx, p(1.2), p(2.4), p(0.8), p(0.25), p(0.5));
  } else if (style === 'dryforest' || style === 'molle') {
    const molle = style === 'molle';
    trunk(cx, p(3), H, p(0.28), '#7a5a3a');
    ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = p(0.12); ctx.lineCap = 'round';
    for (const [dx, dy] of [[-2, 1.6], [1.8, 1.4], [-0.8, 0.8], [0.9, 0.9]]) { ctx.beginPath(); ctx.moveTo(cx, p(3.8)); ctx.quadraticCurveTo(cx + p(dx * 0.5), p(2.8), cx + p(dx), p(dy + 0.4)); ctx.stroke(); }
    blobs(molle ? ['#6fa04a', '#5f9040', '#86b85c'] : ['#a9b84a', '#c2c45c', '#8fa040', '#d6b44a'], molle ? 40 : 26, cx, p(2), p(2.4), p(1.3), p(0.3), p(0.6));
    if (molle) { ctx.fillStyle = '#d6336c'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * p(4), p(2.6) + r() * p(1.2), 2.5, 0, Math.PI * 2); ctx.fill(); } }
  }
  return { canvas: c };
}

// ---------------------------------------------------------------- objetos y animales
export function prop(name, seed, ppu) {
  const r = rng(seed * 19 + name.length);
  const p = (m) => m * ppu;
  if (name === 'fern') return { canvas: jungleFern(ppu, seed) };
  if (name === 'rock') return { canvas: jungleRock(ppu, seed) };
  const dims = {
    traffic_light: [2.4, 5.4], pole_wires: [6, 8], bus_stop: [3.4, 3.2], flag_scz: [2.2, 5.5], flag_pole: [2.2, 5.5], jardinera: [2.4, 2], market_stall: [3.4, 2.8],
    kiosk: [2.4, 2.8], bench: [2.2, 1.2], farol: [1.4, 4.6], macetero: [1.4, 1.4], capybara: [1.8, 1.2], monkey: [1.6, 1.8], toucan: [1.2, 2.4], canoe: [4, 1],
    salt_pile: [3.4, 1.4], llama: [1.9, 2.1], sign_tour: [2.4, 2.8], boat_totora: [5, 1.8], pier_post: [2, 1.6], mine_cart: [2.2, 1.6], wine_barrel: [2.2, 1.6],
    oxcart_decor: [4, 2.4], cross_mission: [1.6, 3.2], mineframe: [5, 5]
  }[name] || [2, 2];
  const W = p(dims[0]), H = p(dims[1]);
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  switch (name) {
    case 'traffic_light': {
      ctx.fillStyle = '#3a3f4b'; ctx.fillRect(p(0.3), p(0.6), p(0.14), H - p(0.6));
      ctx.fillRect(p(0.3), p(0.6), p(1.5), p(0.12));
      ctx.fillStyle = '#1d1d24'; rr(ctx, p(1.4), p(0.2), p(0.5), p(1.4), 6); ctx.fill(); stroke(ctx, 2);
      [['#ff3b30', 0.45], ['#ffcc00', 0.9], ['#34c759', 1.35]].forEach(([col, y], i) => {
        ctx.fillStyle = i === 2 ? col : shade(col, -0.6); ctx.beginPath(); ctx.arc(p(1.65), p(y), p(0.15), 0, Math.PI * 2); ctx.fill();
        if (i === 2) glow(ctx, p(1.65), p(y), p(0.5), 'rgba(80,255,120,1)', 0.6);
      });
      break;
    }
    case 'pole_wires': {
      ctx.fillStyle = lin(ctx, W / 2 - 6, 0, W / 2 + 6, 0, ['#c9c1b2', '#8f8778']);
      ctx.fillRect(W / 2 - p(0.13), p(0.4), p(0.26), H - p(0.4));
      ctx.fillStyle = '#6b5a48'; ctx.fillRect(W / 2 - p(1.2), p(0.8), p(2.4), p(0.12)); ctx.fillRect(W / 2 - p(0.9), p(1.5), p(1.8), p(0.1));
      ctx.strokeStyle = '#1d1d24'; ctx.lineWidth = 1.6;
      for (const [x, y] of [[-1.1, 0.8], [-0.4, 0.8], [0.4, 0.8], [1.1, 0.8], [-0.8, 1.5], [0.8, 1.5]]) {
        ctx.beginPath(); ctx.moveTo(0, p(y + 0.6 + r() * 0.5)); ctx.quadraticCurveTo(W / 2 + p(x) / 2, p(y + 0.8), W / 2 + p(x), p(y)); ctx.quadraticCurveTo(W * 0.75 + p(x) / 2, p(y + 0.8), W, p(y + 0.6 + r() * 0.5)); ctx.stroke();
      }
      ctx.fillStyle = '#5a5a66'; rr(ctx, W / 2 + p(0.15), p(2.4), p(0.5), p(0.6), 3); ctx.fill();
      break;
    }
    case 'bus_stop': {
      ctx.fillStyle = '#2a9d8f'; ctx.fillRect(p(0.2), p(0.3), W - p(0.4), p(0.25));
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(p(0.3), p(0.5), p(0.1), H - p(0.5)); ctx.fillRect(W - p(0.4), p(0.5), p(0.1), H - p(0.5));
      ctx.fillStyle = 'rgba(160,220,255,0.45)'; ctx.fillRect(p(0.4), p(0.6), W - p(0.8), p(1.8));
      ctx.fillStyle = '#7a4a2b'; ctx.fillRect(p(0.6), H - p(0.9), W - p(1.2), p(0.15));
      sign(ctx, 'PARADA', W / 2, p(0.1) + p(0.05), p(1.6), p(0.4), '#ffd23f', '#1d1530', p(0.26));
      sign(ctx, 'L-18 · L-75', W / 2, p(1.2), p(2.2), p(0.38), '#ffffff', '#1d1530', p(0.24));
      break;
    }
    case 'flag_scz':
    case 'flag_pole': {
      ctx.fillStyle = '#d0d4dc'; ctx.fillRect(p(0.2), p(0.1), p(0.08), H);
      const cols = name === 'flag_scz' ? ['#1f8a3e', '#ffffff', '#1f8a3e'] : ['#d52b1e', '#f9e300', '#007934'];
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = cols[k];
        ctx.beginPath();
        const y0 = p(0.3) + k * p(0.4);
        ctx.moveTo(p(0.28), y0);
        ctx.bezierCurveTo(p(0.8), y0 - p(0.15), p(1.3), y0 + p(0.15), p(1.9), y0);
        ctx.lineTo(p(1.9), y0 + p(0.4));
        ctx.bezierCurveTo(p(1.3), y0 + p(0.55), p(0.8), y0 + p(0.25), p(0.28), y0 + p(0.4));
        ctx.fill();
      }
      ctx.beginPath(); ctx.rect(p(0.28), p(0.3), p(1.62), p(1.2)); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.stroke();
      break;
    }
    case 'jardinera': {
      ctx.fillStyle = '#b5543b'; rr(ctx, p(0.2), H - p(0.6), W - p(0.4), p(0.6), 6); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#2b8a3e';
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(p(0.4) + i * (W - p(0.8)) / 7, H - p(0.65), p(0.25), 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 10; i++) { ctx.fillStyle = pick(r, ['#ff5d8f', '#ffd23f', '#ffffff', '#ff7a1a']); ctx.beginPath(); ctx.arc(p(0.3) + r() * (W - p(0.6)), H - p(0.7) - r() * p(0.3), 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#2f8a3e'; ctx.lineWidth = 3;
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(W / 2, H - p(0.8)); ctx.quadraticCurveTo(W / 2 + (k - 2) * p(0.3), p(0.4), W / 2 + (k - 2) * p(0.5), p(0.5)); ctx.stroke(); }
      break;
    }
    case 'market_stall':
    case 'kiosk': {
      const stall = name === 'market_stall';
      const awn = pick(r, ['#e63946', '#2a9d8f', '#ff7a1a', '#7a5cff']);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : awn; ctx.fillRect(p(0.1) + i * (W - p(0.2)) / 8, p(0.2), (W - p(0.2)) / 8, p(0.55)); }
      ctx.beginPath(); ctx.rect(p(0.1), p(0.2), W - p(0.2), p(0.55)); stroke(ctx, 2);
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(p(0.2), p(0.7), p(0.08), H - p(0.7)); ctx.fillRect(W - p(0.28), p(0.7), p(0.08), H - p(0.7));
      ctx.fillStyle = stall ? '#8a5a3c' : '#2a9d8f'; ctx.fillRect(p(0.3), H - p(1.1), W - p(0.6), p(1.1)); ctx.beginPath(); ctx.rect(p(0.3), H - p(1.1), W - p(0.6), p(1.1)); stroke(ctx, 2);
      if (stall) {
        const fruits = ['#ff9f1c', '#ffd23f', '#e63946', '#7cb342', '#ff7a1a'];
        for (let i = 0; i < 26; i++) { ctx.fillStyle = pick(r, fruits); ctx.beginPath(); ctx.arc(p(0.45) + r() * (W - p(0.9)), H - p(1.15) - r() * p(0.3), p(0.1), 0, Math.PI * 2); ctx.fill(); }
      } else sign(ctx, 'SNACKS', W / 2, H - p(0.6), p(1.4), p(0.4), '#ffd23f', '#1d1530', p(0.26));
      break;
    }
    case 'bench': {
      ctx.fillStyle = '#7a4a2b'; for (const y of [0.3, 0.55]) ctx.fillRect(p(0.1), p(y), W - p(0.2), p(0.14));
      ctx.fillRect(p(0.1), p(0.85), W - p(0.2), p(0.14));
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(p(0.25), p(0.3), p(0.08), H - p(0.3)); ctx.fillRect(W - p(0.33), p(0.3), p(0.08), H - p(0.3));
      break;
    }
    case 'farol': {
      ctx.fillStyle = '#1d1d24'; ctx.fillRect(W / 2 - p(0.07), p(0.9), p(0.14), H - p(0.9));
      ctx.fillRect(W / 2 - p(0.25), H - p(0.3), p(0.5), p(0.3));
      ctx.beginPath(); ctx.moveTo(W / 2 - p(0.3), p(0.9)); ctx.lineTo(W / 2 + p(0.3), p(0.9)); ctx.lineTo(W / 2 + p(0.22), p(0.25)); ctx.lineTo(W / 2 - p(0.22), p(0.25)); ctx.closePath();
      ctx.fillStyle = '#ffe08a'; ctx.fill(); stroke(ctx, 3, '#1d1d24');
      ctx.fillStyle = '#1d1d24'; ctx.beginPath(); ctx.moveTo(W / 2 - p(0.35), p(0.28)); ctx.lineTo(W / 2, 0); ctx.lineTo(W / 2 + p(0.35), p(0.28)); ctx.fill();
      glow(ctx, W / 2, p(0.6), p(0.8), 'rgba(255,220,130,1)', 0.55);
      break;
    }
    case 'macetero': {
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, ['#d9733f', '#a84f2a']);
      ctx.beginPath(); ctx.moveTo(p(0.2), p(0.6)); ctx.lineTo(W - p(0.2), p(0.6)); ctx.lineTo(W - p(0.35), H); ctx.lineTo(p(0.35), H); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#2b8a3e'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(p(0.3) + i * p(0.17), p(0.5), p(0.18), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#e63946'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(p(0.3) + r() * p(0.8), p(0.25) + r() * p(0.25), 4, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'capybara': {
      ctx.fillStyle = '#8a5a3a';
      ellipse(ctx, p(0.85), p(0.75), p(0.7), p(0.38)); ctx.fill(); stroke(ctx, 2.5);
      ellipse(ctx, p(1.45), p(0.55), p(0.3), p(0.24)); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#6a4228'; ctx.fillRect(p(0.4), p(1), p(0.14), p(0.2)); ctx.fillRect(p(1.1), p(1), p(0.14), p(0.2));
      ctx.fillStyle = '#1d1530'; ctx.beginPath(); ctx.arc(p(1.5), p(0.5), 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6a4228'; ellipse(ctx, p(1.32), p(0.33), p(0.06), p(0.05)); ctx.fill();
      break;
    }
    case 'monkey': {
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p(0.4), p(1.2), p(0.8), p(0.6)); ctx.beginPath(); ctx.rect(p(0.4), p(1.2), p(0.8), p(0.6)); stroke(ctx, 2);
      ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = p(0.08); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p(1), p(1)); ctx.quadraticCurveTo(p(1.5), p(1.1), p(1.4), p(0.6)); ctx.arc(p(1.3), p(0.6), p(0.1), 0, Math.PI, true); ctx.stroke();
      ctx.fillStyle = '#8a5a3a'; ellipse(ctx, p(0.8), p(0.9), p(0.3), p(0.35)); ctx.fill(); stroke(ctx, 2);
      ctx.beginPath(); ctx.arc(p(0.8), p(0.4), p(0.24), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
      ctx.fillStyle = '#e8c39e'; ellipse(ctx, p(0.8), p(0.45), p(0.15), p(0.13)); ctx.fill();
      ctx.fillStyle = '#1d1530'; ctx.beginPath(); ctx.arc(p(0.74), p(0.4), 2, 0, Math.PI * 2); ctx.arc(p(0.86), p(0.4), 2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'toucan': {
      ctx.fillStyle = '#7a5a38'; ctx.fillRect(W / 2 - p(0.08), p(1.2), p(0.16), H - p(1.2));
      ctx.fillStyle = '#1d1530'; ellipse(ctx, W / 2, p(0.85), p(0.26), p(0.42)); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ellipse(ctx, W / 2 + p(0.08), p(0.6), p(0.14), p(0.16)); ctx.fill();
      ctx.fillStyle = lin(ctx, W / 2, 0, W / 2 + p(0.5), 0, ['#ff9f1c', '#ffd23f']);
      ctx.beginPath(); ctx.moveTo(W / 2 + p(0.1), p(0.45)); ctx.quadraticCurveTo(W / 2 + p(0.55), p(0.4), W / 2 + p(0.6), p(0.6)); ctx.quadraticCurveTo(W / 2 + p(0.35), p(0.6), W / 2 + p(0.1), p(0.6)); ctx.fill(); stroke(ctx, 2);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2 + p(0.02), p(0.48), 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1530'; ctx.beginPath(); ctx.arc(W / 2 + p(0.02), p(0.48), 1.6, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'canoe': {
      ctx.fillStyle = lin(ctx, 0, p(0.3), 0, H, ['#a8744a', '#6b4429']);
      ctx.beginPath(); ctx.moveTo(0, p(0.4)); ctx.quadraticCurveTo(W / 2, H + p(0.2), W, p(0.4)); ctx.lineTo(W - p(0.3), p(0.35)); ctx.lineTo(p(0.3), p(0.35)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.strokeStyle = '#d9b07a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p(1), 0); ctx.lineTo(p(2.4), p(0.8)); ctx.stroke();
      break;
    }
    case 'salt_pile': {
      for (let i = 0; i < 4; i++) {
        const x = p(0.4) + i * p(0.85), h = p(0.8 + r() * 0.5);
        ctx.fillStyle = lin(ctx, x - p(0.4), 0, x + p(0.4), 0, ['#ffffff', '#d6dde6']);
        ctx.beginPath(); ctx.moveTo(x - p(0.45), H); ctx.lineTo(x, H - h); ctx.lineTo(x + p(0.45), H); ctx.closePath(); ctx.fill(); stroke(ctx, 2, '#8aa2c2');
      }
      break;
    }
    case 'llama': {
      const wool = pick(r, ['#f4ece0', '#c9a27a', '#8a6a4a', '#ffffff']);
      ctx.fillStyle = wool;
      ellipse(ctx, p(0.8), p(1.25), p(0.55), p(0.32)); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillRect(p(1.15), p(0.45), p(0.22), p(0.85)); ctx.beginPath(); ctx.rect(p(1.15), p(0.45), p(0.22), p(0.85)); stroke(ctx, 2);
      ellipse(ctx, p(1.35), p(0.42), p(0.24), p(0.15)); ctx.fill(); stroke(ctx, 2);
      for (const x of [0.45, 0.65, 0.95, 1.1]) { ctx.fillStyle = shade(wool, -0.2); ctx.fillRect(p(x), p(1.45), p(0.1), H - p(1.45)); }
      ctx.fillStyle = '#ff3d7f'; ctx.beginPath(); ctx.arc(p(1.2), p(0.22), p(0.07), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2ec4b6'; ctx.beginPath(); ctx.arc(p(1.36), p(0.2), p(0.07), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1530'; ctx.beginPath(); ctx.arc(p(1.42), p(0.38), 2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'sign_tour': {
      ctx.fillStyle = '#7a5a38'; ctx.fillRect(W / 2 - p(0.08), p(0.3), p(0.16), H - p(0.3));
      sign(ctx, 'INCAHUASI →', W / 2 + p(0.2), p(0.6), p(2), p(0.45), '#d9b07a', '#3d2b1f', p(0.24));
      sign(ctx, '← COLCHANI', W / 2 - p(0.2), p(1.25), p(2), p(0.45), '#d9b07a', '#3d2b1f', p(0.24));
      break;
    }
    case 'boat_totora': {
      ctx.fillStyle = lin(ctx, 0, p(0.6), 0, H, ['#e0c060', '#a8862f']);
      ctx.beginPath(); ctx.moveTo(p(0.2), p(0.3)); ctx.quadraticCurveTo(p(0.6), H, W / 2, H - p(0.1)); ctx.quadraticCurveTo(W - p(0.6), H, W - p(0.2), p(0.3)); ctx.quadraticCurveTo(W / 2, p(1.1), p(0.2), p(0.3)); ctx.fill(); stroke(ctx, 2.5);
      ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 2;
      for (let x = p(0.8); x < W - p(0.6); x += p(0.35)) { ctx.beginPath(); ctx.moveTo(x, p(0.8)); ctx.lineTo(x, H - p(0.2)); ctx.stroke(); }
      ctx.fillStyle = '#1f5f9c'; ctx.globalAlpha = 0.6; ctx.fillRect(0, H - p(0.2), W, p(0.2)); ctx.globalAlpha = 1;
      break;
    }
    case 'pier_post': {
      for (const x of [0.4, 1.6]) { ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p(x) - p(0.1), p(0.2), p(0.2), H - p(0.2)); }
      ctx.strokeStyle = '#d9c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p(0.4), p(0.4)); ctx.quadraticCurveTo(W / 2, p(0.8), p(1.6), p(0.4)); ctx.stroke();
      break;
    }
    case 'mine_cart': {
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(0, H - p(0.12), W, p(0.12));
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, ['#8a8f99', '#5a5f6a']);
      ctx.beginPath(); ctx.moveTo(p(0.2), p(0.5)); ctx.lineTo(W - p(0.2), p(0.5)); ctx.lineTo(W - p(0.4), H - p(0.4)); ctx.lineTo(p(0.4), H - p(0.4)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#a0522d'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(p(0.4) + r() * (W - p(0.8)), p(0.5), p(0.15), Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#2b2b33'; for (const x of [0.6, 1.6]) { ctx.beginPath(); ctx.arc(p(x), H - p(0.3), p(0.18), 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'wine_barrel': {
      for (let i = 0; i < 3; i++) {
        const x = p(0.2) + i * p(0.65), y = i === 1 ? p(0.1) : p(0.5);
        ctx.fillStyle = lin(ctx, x, 0, x + p(0.6), 0, ['#a8744a', '#6b4429']);
        rr(ctx, x, y, p(0.6), H - y, p(0.2)); ctx.fill(); stroke(ctx, 2);
        ctx.fillStyle = '#3d3d44'; ctx.fillRect(x, y + (H - y) * 0.25, p(0.6), 3); ctx.fillRect(x, y + (H - y) * 0.7, p(0.6), 3);
      }
      break;
    }
    case 'oxcart_decor': {
      ctx.fillStyle = '#8d5a2b'; ctx.fillRect(p(0.6), p(0.9), p(2.6), p(0.6)); ctx.beginPath(); ctx.rect(p(0.6), p(0.9), p(2.6), p(0.6)); stroke(ctx, 2);
      ctx.fillStyle = '#e8d9b0'; ctx.beginPath(); ctx.moveTo(p(0.7), p(0.9)); ctx.quadraticCurveTo(p(1.9), -p(0.1), p(3.1), p(0.9)); ctx.fill(); stroke(ctx, 2);
      ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = p(0.08);
      ctx.beginPath(); ctx.arc(p(1.9), p(1.6), p(0.7), 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(p(1.9), p(1.6)); ctx.lineTo(p(1.9) + Math.cos(a) * p(0.7), p(1.6) + Math.sin(a) * p(0.7)); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(p(3.2), p(1.2)); ctx.lineTo(W, p(1.4)); ctx.stroke();
      break;
    }
    case 'cross_mission': {
      ctx.fillStyle = '#b5a48a'; rr(ctx, p(0.2), H - p(0.6), W - p(0.4), p(0.6), 4); ctx.fill(); stroke(ctx, 2);
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(W / 2 - p(0.1), p(0.2), p(0.2), H - p(0.8)); ctx.fillRect(W / 2 - p(0.5), p(0.7), p(1), p(0.18));
      break;
    }
    case 'mineframe': {
      // bocamina de madera estilizada (elemento histórico, solo decorativo)
      ctx.fillStyle = '#8a7a6a';
      ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(p(0.6), p(1)); ctx.lineTo(W - p(0.6), p(1)); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#1d1512'; rr(ctx, p(1.4), p(2), p(2.2), H - p(2), p(1.1)); ctx.fill();
      ctx.fillStyle = '#7a5a38';
      ctx.fillRect(p(1.2), p(1.8), p(0.3), H - p(1.8)); ctx.fillRect(W - p(1.5), p(1.8), p(0.3), H - p(1.8)); ctx.fillRect(p(1.1), p(1.7), p(2.8), p(0.3));
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(p(1.8), H - p(0.1), p(1.4), p(0.1));
      break;
    }
    default:
      break;
  }
  return { canvas: c };
}

// ---------------------------------------------------------------- fondos con monumentos
function mountains(ctx, W, Hh, col, base, amp, k, snow) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, Hh);
  const pts = [];
  for (let x = 0; x <= W; x += 6) {
    const t = (x / W) * Math.PI * 2;
    const y = base - amp * (0.5 * Math.sin(t * 2 + k) + 0.3 * Math.sin(t * 5 + k * 2) + 0.2 * Math.sin(t * 9 + k));
    pts.push([x, y]);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, Hh); ctx.closePath(); ctx.fill();
  if (snow) {
    ctx.fillStyle = snow;
    for (const [x, y] of pts) if (y < base - amp * 0.45) ctx.fillRect(x - 3, y, 7, Math.min(16, base - amp * 0.45 - y + 4));
  }
}

function wrapRect(ctx, W, x, y, w, h) {
  ctx.fillRect(x, y, w, h);
  if (x + w > W) ctx.fillRect(x - W, y, w, h);
}

function statueChrist(ctx, x, base, s, col, arms = true) {
  ctx.fillStyle = col;
  ctx.fillRect(x - 8 * s, base - 40 * s, 16 * s, 40 * s); // pedestal
  ctx.fillRect(x - 12 * s, base - 44 * s, 24 * s, 5 * s);
  ctx.beginPath(); ctx.moveTo(x - 6 * s, base - 44 * s); ctx.lineTo(x - 4 * s, base - 80 * s); ctx.lineTo(x + 4 * s, base - 80 * s); ctx.lineTo(x + 6 * s, base - 44 * s); ctx.fill();
  if (arms) ctx.fillRect(x - 22 * s, base - 78 * s, 44 * s, 5 * s);
  ctx.beginPath(); ctx.arc(x, base - 85 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
}

function churchTowers(ctx, x, base, s, col, dome) {
  ctx.fillStyle = col;
  ctx.fillRect(x - 30 * s, base - 50 * s, 60 * s, 50 * s);
  for (const dx of [-26, 26]) {
    ctx.fillRect(x + dx * s - 9 * s, base - 85 * s, 18 * s, 85 * s);
    if (dome) { ctx.beginPath(); ctx.arc(x + dx * s, base - 85 * s, 9 * s, Math.PI, 0); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(x + dx * s - 10 * s, base - 85 * s); ctx.lineTo(x + dx * s, base - 105 * s); ctx.lineTo(x + dx * s + 10 * s, base - 85 * s); ctx.fill(); }
  }
  ctx.beginPath(); ctx.moveTo(x - 30 * s, base - 50 * s); ctx.lineTo(x, base - 70 * s); ctx.lineTo(x + 30 * s, base - 50 * s); ctx.fill();
}

function town(ctx, W, base, r, cols, roof, count, hMin, hMax) {
  for (let i = 0; i < count; i++) {
    const w = 20 + r() * 34, h = hMin + r() * (hMax - hMin), x = r() * W;
    ctx.fillStyle = cols[Math.floor(r() * cols.length)];
    wrapRect(ctx, W, x, base - h, w, h);
    if (roof) { ctx.fillStyle = roof; wrapRect(ctx, W, x - 2, base - h - 4, w + 4, 5); }
    ctx.fillStyle = 'rgba(40,30,60,0.35)';
    for (let y = base - h + 6; y < base - 4; y += 10) for (let xx = x + 4; xx < x + w - 4; xx += 9) if (r() < 0.5) wrapRect(ctx, W, xx, y, 4, 5);
  }
}

export function backgroundLayers(map) {
  const W = 1024;
  const r = rng(map.id.length * 7919 + map.id.charCodeAt(0));
  const far = makeCanvas(W, 300), mid = makeCanvas(W, 260);
  const f = far.getContext('2d'), m = mid.getContext('2d');
  switch (map.bg.far) {
    case 'scz':
      town(f, W, 300, r, ['#a9bde8', '#b8c9ef', '#9fb2e2'], null, 30, 40, 150);
      statueChrist(f, 640, 300, 1.6, '#8ea2d8');
      churchTowers(f, 250, 300, 1.3, '#9fb2e2', false);
      // calle media: palmeras, tajibos y techos de teja
      town(m, W, 260, r, ['#f2c48d', '#f4a9a0', '#a8e0c5', '#f7f1e3'], '#c0502b', 22, 30, 70);
      for (let i = 0; i < 14; i++) {
        const x = r() * W, col = pick(r, ['#ff6fae', '#ffd23f', '#3f9a4c', '#ff9fcf']);
        m.fillStyle = '#6a5a4a'; wrapRect(m, W, x, 190, 4, 70);
        m.fillStyle = col; for (let k = 0; k < 7; k++) { m.beginPath(); m.arc(x + (r() - 0.5) * 40, 180 + (r() - 0.5) * 22, 12 + r() * 8, 0, Math.PI * 2); m.fill(); }
      }
      break;
    case 'amazon':
      mountains(f, W, 300, '#8cc9a8', 170, 60, 1); mountains(f, W, 300, '#6fb08f', 210, 45, 3);
      f.fillStyle = 'rgba(160,220,230,0.8)'; f.fillRect(0, 262, W, 14);
      mountains(m, W, 260, '#2f7a55', 120, 40, 2);
      for (let i = 0; i < 10; i++) {
        const x = (i / 10) * W + 40; m.strokeStyle = '#255f43'; m.lineWidth = 6;
        m.beginPath(); m.moveTo(x, 200); m.quadraticCurveTo(x + 10, 120, x + 4, 70); m.stroke();
        m.fillStyle = '#255f43';
        for (let k = 0; k < 6; k++) { m.save(); m.translate(x + 4, 70); m.rotate(-Math.PI + (k / 5) * Math.PI); m.beginPath(); m.ellipse(28, 0, 30, 7, 0.3, 0, Math.PI * 2); m.fill(); m.restore(); }
      }
      break;
    case 'uyuni':
      mountains(f, W, 300, '#b9a8d8', 270, 40, 2, '#ffffff');
      mountains(f, W, 300, '#cdbde6', 288, 18, 5);
      // isla Incahuasi con cardones
      m.fillStyle = '#9c8f88';
      m.beginPath(); m.moveTo(560, 260); m.quadraticCurveTo(640, 200, 720, 230); m.quadraticCurveTo(780, 215, 830, 260); m.fill();
      m.fillStyle = '#5f8a4a'; for (let i = 0; i < 18; i++) wrapRect(m, W, 590 + r() * 220, 225 + r() * 20, 3, 12 + r() * 8);
      m.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const x = 60 + i * 40; m.beginPath(); m.moveTo(x - 10, 260); m.lineTo(x, 244); m.lineTo(x + 10, 260); m.fill(); }
      break;
    case 'lapaz': {
      // Illimani: tres cumbres nevadas
      f.fillStyle = '#8f9fc6';
      f.beginPath(); f.moveTo(200, 300); f.lineTo(380, 120); f.lineTo(430, 150); f.lineTo(480, 90); f.lineTo(540, 140); f.lineTo(590, 110); f.lineTo(780, 300); f.fill();
      f.fillStyle = '#ffffff';
      f.beginPath(); f.moveTo(340, 160); f.lineTo(380, 120); f.lineTo(430, 150); f.lineTo(480, 90); f.lineTo(540, 140); f.lineTo(590, 110); f.lineTo(640, 160); f.lineTo(560, 170); f.lineTo(500, 150); f.lineTo(430, 180); f.closePath(); f.fill();
      mountains(f, W, 300, '#a7b4d6', 260, 30, 4);
      // laderas con casas de ladrillo y teleféricos
      mountains(m, W, 260, '#b58a64', 110, 50, 1);
      for (let i = 0; i < 520; i++) {
        const x = r() * W, y = 120 + r() * 140;
        m.fillStyle = pick(r, ['#c0623a', '#a94c2b', '#d98c6b', '#e9dcc4', '#8a4a2a']);
        m.fillRect(x, y, 6 + r() * 6, 5 + r() * 4);
      }
      for (const [col, y0, y1] of [['#e63946', 60, 150], ['#ffd23f', 90, 190], ['#2a9d8f', 40, 120]]) {
        m.strokeStyle = '#2b2b33'; m.lineWidth = 1.2;
        m.beginPath(); m.moveTo(0, y0); m.quadraticCurveTo(W / 2, (y0 + y1) / 2 + 30, W, y1); m.stroke();
        for (let k = 0; k < 6; k++) {
          const t = (k + 0.5) / 6, x = t * W, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + 30) + t * t * y1;
          m.fillStyle = col; rr(m, x - 5, y + 2, 10, 8, 3); m.fill();
        }
      }
      break;
    }
    case 'titicaca':
      mountains(f, W, 300, '#a9b8de', 200, 50, 2, '#ffffff');
      f.fillStyle = '#2a6fc0'; f.fillRect(0, 250, W, 50);
      f.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 60; i++) f.fillRect(r() * W, 255 + r() * 40, 10 + r() * 14, 2);
      f.fillStyle = '#8f8a7a'; f.beginPath(); f.ellipse(300, 252, 70, 12, 0, Math.PI, 0); f.fill(); f.beginPath(); f.ellipse(820, 252, 50, 9, 0, Math.PI, 0); f.fill();
      mountains(m, W, 260, '#8fa86a', 170, 40, 3);
      m.strokeStyle = 'rgba(70,90,40,0.5)'; m.lineWidth = 2;
      for (let y = 180; y < 250; y += 10) { m.beginPath(); m.moveTo(0, y); m.lineTo(W, y + 4); m.stroke(); }
      // basílica blanca con cúpulas
      m.fillStyle = '#f4f1ea'; m.fillRect(470, 180, 90, 60); m.beginPath(); m.arc(515, 180, 22, Math.PI, 0); m.fill();
      for (const x of [470, 560]) { m.fillRect(x - 6, 160, 12, 80); m.beginPath(); m.arc(x, 160, 7, Math.PI, 0); m.fill(); }
      m.fillStyle = '#2a6fc0'; m.fillRect(0, 240, W, 20);
      break;
    case 'cochabamba':
      mountains(f, W, 300, '#9ab08a', 190, 70, 1, '#f4f4f4');
      mountains(f, W, 300, '#b4c49a', 250, 30, 4);
      m.fillStyle = '#8fa86a'; m.beginPath(); m.moveTo(300, 260); m.quadraticCurveTo(420, 120, 560, 260); m.fill();
      statueChrist(m, 430, 150, 1.0, '#f4f1ea');
      town(m, W, 260, r, ['#e9a66b', '#f2d5a0', '#d98c6b', '#f7f1e3'], '#c0502b', 26, 20, 60);
      break;
    case 'sucre':
      mountains(f, W, 300, '#b5c79a', 230, 50, 2); mountains(f, W, 300, '#a3b88a', 270, 25, 6);
      town(m, W, 260, r, ['#ffffff', '#f7f4ec', '#f2eee4'], '#c0502b', 40, 25, 70);
      churchTowers(m, 300, 260, 0.9, '#ffffff', true);
      churchTowers(m, 760, 260, 0.8, '#ffffff', false);
      break;
    case 'potosi':
      // Cerro Rico: cono rojizo
      f.fillStyle = '#b8684a'; f.beginPath(); f.moveTo(250, 300); f.lineTo(470, 70); f.lineTo(520, 72); f.lineTo(760, 300); f.fill();
      f.fillStyle = 'rgba(255,255,255,0.15)'; f.beginPath(); f.moveTo(470, 70); f.lineTo(520, 72); f.lineTo(560, 160); f.lineTo(450, 150); f.fill();
      mountains(f, W, 300, '#a08a7a', 255, 35, 3);
      town(m, W, 260, r, ['#c9a77c', '#d4b483', '#e9dcc4', '#b9a58a'], '#a94c2b', 34, 25, 60);
      churchTowers(m, 600, 260, 0.9, '#c9a77c', false);
      break;
    case 'tarija':
      mountains(f, W, 300, '#8fbf6a', 210, 50, 2); mountains(f, W, 300, '#a5cc80', 260, 30, 5);
      mountains(m, W, 260, '#7cb342', 170, 30, 1);
      m.strokeStyle = '#4c8a2e'; m.lineWidth = 3;
      for (let y = 180; y < 260; y += 9) { m.beginPath(); m.moveTo(0, y); m.bezierCurveTo(300, y - 10, 700, y + 12, W, y); m.stroke(); }
      m.fillStyle = '#f7f1e3'; m.fillRect(700, 150, 40, 30); m.fillStyle = '#c0502b'; m.beginPath(); m.moveTo(695, 150); m.lineTo(720, 135); m.lineTo(745, 150); m.fill();
      break;
    case 'chiquitania':
      mountains(f, W, 300, '#9fb0c8', 250, 30, 2);
      mountains(m, W, 260, '#6f7f3a', 180, 25, 4);
      for (let i = 0; i < 12; i++) {
        const x = r() * W;
        m.fillStyle = '#8fa070'; m.beginPath(); m.ellipse(x, 215, 9, 26, 0, 0, Math.PI * 2); m.fill();
        m.fillStyle = pick(r, ['#ff8fc8', '#a9b84a', '#c2c45c']); m.beginPath(); m.arc(x, 185, 18, 0, Math.PI * 2); m.fill();
      }
      // templo misional con campanario de madera
      m.fillStyle = '#5e3622'; m.beginPath(); m.moveTo(420, 200); m.lineTo(500, 160); m.lineTo(580, 200); m.fill();
      m.fillStyle = '#f2e3c4'; m.fillRect(432, 200, 136, 50);
      m.fillStyle = '#8a5a2b'; for (let x = 440; x < 568; x += 22) m.fillRect(x, 200, 5, 50);
      m.fillStyle = '#5e3622'; m.fillRect(600, 160, 26, 90); m.beginPath(); m.moveTo(596, 160); m.lineTo(613, 140); m.lineTo(630, 160); m.fill();
      break;
    default:
      break;
  }
  // nubes / neblina
  const clouds = makeCanvas(W, 200);
  const cx = clouds.getContext('2d');
  const kind = map.bg.clouds;
  const col = kind === 'mist' ? 'rgba(255,255,255,0.5)' : kind === 'thin' ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.9)';
  for (let i = 0; i < (kind === 'thin' ? 4 : 7); i++) {
    const x = (i / 7) * W + r() * 60, y = 40 + r() * 100;
    cx.fillStyle = col;
    for (let k = 0; k < 6; k++) {
      const px = x + k * 22 - 50, py = y + Math.sin(k * 2) * 8, rad0 = (kind === 'thin' ? 10 : 20) + r() * 16;
      for (const off of [0, -W, W]) { cx.beginPath(); cx.ellipse(px + off, py, rad0 * (kind === 'thin' ? 2.5 : 1), rad0, 0, 0, Math.PI * 2); cx.fill(); }
    }
  }
  return { far, mid, clouds };
}

// ---------------------------------------------------------------- aves y mariposas (2 fotogramas)
export function flyerSheet(kind) {
  const S = 64;
  const c = makeCanvas(S * 2, S);
  const ctx = c.getContext('2d');
  for (let fr = 0; fr < 2; fr++) {
    ctx.save();
    ctx.translate(fr * S + S / 2, S / 2);
    const up = fr === 0;
    if (kind === 'butterfly') {
      const col = '#3fa9ff';
      for (const s of [-1, 1]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(s * 10, -6, up ? 12 : 5, 14, s * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath(); ctx.ellipse(s * 8, 8, up ? 8 : 4, 9, -s * 0.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#1d1530'; ctx.fillRect(-2, -12, 4, 24);
    } else {
      const body = kind === 'paraba' ? '#e63946' : kind === 'gull' ? '#ffffff' : '#9aa3b2';
      const wing = kind === 'paraba' ? '#1d6fd1' : kind === 'gull' ? '#dfe6ee' : '#7d8696';
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
      if (kind === 'paraba') { ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-30, 6); ctx.lineTo(-14, 4); ctx.fill(); }
      ctx.beginPath(); ctx.arc(15, -3, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = kind === 'paraba' ? '#ffd23f' : '#ffb000';
      ctx.beginPath(); ctx.moveTo(20, -3); ctx.lineTo(26, 0); ctx.lineTo(20, 1); ctx.fill();
      ctx.fillStyle = wing;
      ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(2, up ? -26 : 14, 10, up ? -22 : 18); ctx.lineTo(6, -2); ctx.fill();
      if (kind === 'paraba') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.quadraticCurveTo(2, up ? -14 : 8, 6, up ? -12 : 10); ctx.lineTo(4, -2); ctx.fill(); }
      ctx.fillStyle = '#1d1530'; ctx.beginPath(); ctx.arc(17, -4, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  return c;
}
