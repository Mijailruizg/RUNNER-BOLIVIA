// Monumentos y edificios emblemáticos de cada región, dibujados junto a la carretera.
// Son reinterpretaciones artísticas estilizadas (no planos exactos).
import { makeCanvas, rng, rr, lin, shade, ellipse } from './canvas.js';
import { stroke, glow } from './boliviaScenery.js';

const OL = '#231733';

function label(ctx, text, cx, cy, size, fill, bg) {
  ctx.font = `${Math.round(size)}px "Lilita One", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (bg) {
    const w = ctx.measureText(text).width + size;
    ctx.fillStyle = bg;
    rr(ctx, cx - w / 2, cy - size * 0.7, w, size * 1.4, size * 0.3);
    ctx.fill();
    stroke(ctx, 2);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, cx, cy + 1);
}

function arch(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function bellTower(ctx, x, y, w, h, wall, roof, dome) {
  ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [shade(wall, 0.1), shade(wall, -0.2)]);
  ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); stroke(ctx, 3);
  for (let k = 0; k < 2; k++) arch(ctx, x + w * 0.25, y + h * (0.12 + k * 0.3), w * 0.5, h * 0.18, '#2b2238');
  ctx.fillStyle = roof;
  if (dome) {
    ctx.beginPath(); ctx.arc(x + w / 2, y, w * 0.5, Math.PI, 0); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#d9d2c0'; ctx.fillRect(x + w / 2 - 2, y - w * 0.85, 4, w * 0.4);
    ctx.fillRect(x + w / 2 - 7, y - w * 0.72, 14, 3);
  } else {
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + w / 2, y - w * 0.9); ctx.lineTo(x + w + 4, y); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
  }
}

function statue(ctx, x, base, s, col, shadeCol) {
  // figura con los brazos abiertos (estilizada)
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, base);
  ctx.lineTo(x - 6 * s, base - 40 * s);
  ctx.lineTo(x - 34 * s, base - 46 * s);
  ctx.lineTo(x - 34 * s, base - 51 * s);
  ctx.lineTo(x + 34 * s, base - 51 * s);
  ctx.lineTo(x + 34 * s, base - 46 * s);
  ctx.lineTo(x + 6 * s, base - 40 * s);
  ctx.lineTo(x + 9 * s, base);
  ctx.closePath();
  ctx.fill();
  stroke(ctx, 2.5);
  ctx.beginPath(); ctx.arc(x, base - 58 * s, 7 * s, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2.5);
  ctx.fillStyle = shadeCol;
  ctx.fillRect(x + 1 * s, base - 40 * s, 6 * s, 40 * s);
}

export const LANDMARK_SIZES = {
  catedral_scz: [13, 17], cristo_scz: [7, 15], teleferico: [9, 16], cholet: [8, 15], iglesia_sf: [11, 14],
  train_cemetery: [10, 4.5], salt_monument: [8, 7], basilica_copa: [13, 12], cristo_concordia: [12, 19],
  casa_libertad: [13, 8.5], catedral_sucre: [7, 17], casa_moneda: [13, 10], torre_compania: [7, 17],
  bodega: [11, 6.5], iglesia_sanroque: [9, 14], campanario: [5, 13], mirador: [5, 10], plaza_cbba: [13, 8]
};

export function landmark(style, seed, ppu) {
  const r = rng(seed * 131 + style.length);
  const [wM, hM] = LANDMARK_SIZES[style] || [8, 10];
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const p = (m) => m * ppu;

  switch (style) {
    case 'catedral_scz': {
      // Catedral Metropolitana: ladrillo rojizo, dos torres con cúpula
      const brick = '#c1643f';
      ctx.fillStyle = lin(ctx, 0, p(5), 0, H, [shade(brick, 0.1), shade(brick, -0.1)]);
      ctx.fillRect(p(2.8), p(6), W - p(5.6), H - p(6));
      ctx.beginPath(); ctx.moveTo(p(2.6), p(6)); ctx.lineTo(W / 2, p(3.6)); ctx.lineTo(W - p(2.6), p(6)); ctx.closePath();
      ctx.fillStyle = shade(brick, 0.05); ctx.fill(); stroke(ctx, 3);
      ctx.fillStyle = '#f2e6d0'; ctx.beginPath(); ctx.arc(W / 2, p(5.1), p(0.55), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, p(5.1)); ctx.lineTo(W / 2, p(4.75)); ctx.moveTo(W / 2, p(5.1)); ctx.lineTo(W / 2 + p(0.25), p(5.1)); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#f2e6d0'; ctx.fillRect(p(3.2) + i * (W - p(6.4)) / 3 - p(0.2), p(6.2), p(0.4), H - p(6.2)); }
      arch(ctx, W / 2 - p(1.1), H - p(4), p(2.2), p(4), '#3d2b22');
      arch(ctx, p(3.8), H - p(3), p(1.3), p(3), '#3d2b22');
      arch(ctx, W - p(5.1), H - p(3), p(1.3), p(3), '#3d2b22');
      for (const x of [0.3, wM - 2.9]) bellTower(ctx, p(x), p(4.5), p(2.6), H - p(4.5), brick, '#e9dfcc', true);
      ctx.beginPath(); ctx.rect(p(2.8), p(6), W - p(5.6), H - p(6)); stroke(ctx, 3);
      label(ctx, 'CATEDRAL', W / 2, p(7), p(0.55), '#ffffff');
      break;
    }
    case 'cristo_scz':
    case 'cristo_concordia': {
      const scz = style === 'cristo_scz';
      if (scz) {
        // rotonda con flores y columna alta
        ctx.fillStyle = '#3f9a4c'; ellipse(ctx, W / 2, H - p(0.4), W / 2 - p(0.2), p(0.4)); ctx.fill(); stroke(ctx, 2);
        for (let i = 0; i < 16; i++) { ctx.fillStyle = ['#ff6fae', '#ffd23f', '#ffffff'][i % 3]; ctx.beginPath(); ctx.arc(p(0.6) + r() * (W - p(1.2)), H - p(0.5) + r() * p(0.3), p(0.12), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = lin(ctx, W / 2 - p(0.7), 0, W / 2 + p(0.7), 0, ['#efe9dc', '#bdb3a0']);
        ctx.fillRect(W / 2 - p(0.7), p(4.5), p(1.4), H - p(5));
        ctx.beginPath(); ctx.rect(W / 2 - p(0.7), p(4.5), p(1.4), H - p(5)); stroke(ctx, 2.5);
        ctx.fillStyle = '#d9d0bc'; ctx.fillRect(W / 2 - p(1.1), p(4.3), p(2.2), p(0.35));
        statue(ctx, W / 2, p(4.3), ppu / 26, '#f2eee6', '#c9c1b0');
      } else {
        // cerro con el Cristo de la Concordia y su escalinata
        ctx.fillStyle = lin(ctx, 0, p(8), 0, H, ['#8fae5f', '#6f8a46']);
        ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(W * 0.25, p(9), W / 2, p(8.4)); ctx.quadraticCurveTo(W * 0.75, p(9), W, H); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
        ctx.strokeStyle = '#d9cbb0'; ctx.lineWidth = p(0.12);
        ctx.beginPath(); ctx.moveTo(W * 0.2, H); ctx.lineTo(W * 0.35, p(12)); ctx.lineTo(W * 0.42, p(10.5)); ctx.lineTo(W / 2, p(8.6)); ctx.stroke();
        ctx.fillStyle = '#e9e4d8'; ctx.fillRect(W / 2 - p(0.9), p(6.6), p(1.8), p(2));
        ctx.beginPath(); ctx.rect(W / 2 - p(0.9), p(6.6), p(1.8), p(2)); stroke(ctx, 2.5);
        statue(ctx, W / 2, p(6.6), ppu / 13, '#f4f1ea', '#cfc8b8');
      }
      break;
    }
    case 'teleferico': {
      // estación y torre del teleférico con cabinas de colores (líneas roja, amarilla y verde)
      ctx.fillStyle = '#d9dde3'; ctx.fillRect(p(0.5), H - p(4), W - p(1), p(4));
      ctx.beginPath(); ctx.rect(p(0.5), H - p(4), W - p(1), p(4)); stroke(ctx, 3);
      ctx.fillStyle = lin(ctx, 0, H - p(3.6), 0, H, ['#9fd6ff', '#3c7fc4']); ctx.fillRect(p(1), H - p(3.4), W - p(2), p(2.4));
      ctx.fillStyle = '#e63946'; ctx.fillRect(p(0.5), H - p(4.4), W - p(1), p(0.45));
      label(ctx, 'MI TELEFÉRICO', W / 2, H - p(4.17), p(0.32), '#ffffff');
      ctx.strokeStyle = '#5a5f6a'; ctx.lineWidth = p(0.25);
      ctx.beginPath(); ctx.moveTo(W / 2 - p(1.6), H - p(4.4)); ctx.lineTo(W / 2, p(1.2)); ctx.lineTo(W / 2 + p(1.6), H - p(4.4)); ctx.stroke();
      ctx.lineWidth = p(0.1);
      for (let y = p(3); y < H - p(4.4); y += p(1.4)) { ctx.beginPath(); ctx.moveTo(W / 2 - p(1.6) * ((y - p(1.2)) / (H - p(5.6))), y); ctx.lineTo(W / 2 + p(1.6) * ((y - p(1.2)) / (H - p(5.6))), y); ctx.stroke(); }
      ctx.fillStyle = '#5a5f6a'; ctx.fillRect(W / 2 - p(1.4), p(1), p(2.8), p(0.4));
      ctx.strokeStyle = '#1d1d24'; ctx.lineWidth = 2;
      for (const yy of [1.1, 1.3]) { ctx.beginPath(); ctx.moveTo(0, p(yy + 0.6)); ctx.lineTo(W / 2 - p(1.4), p(yy)); ctx.lineTo(W / 2 + p(1.4), p(yy)); ctx.lineTo(W, p(yy + 0.9)); ctx.stroke(); }
      for (const [x, y, col] of [[0.8, 1.85, '#e63946'], [7.4, 2.1, '#ffd23f'], [2.2, 1.45, '#2ec27e']]) {
        ctx.strokeStyle = '#1d1d24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p(x + 0.3), p(y - 0.35)); ctx.lineTo(p(x + 0.3), p(y)); ctx.stroke();
        ctx.fillStyle = col; rr(ctx, p(x), p(y), p(0.65), p(0.6), 6); ctx.fill(); stroke(ctx, 2);
        ctx.fillStyle = '#bfe8ff'; ctx.fillRect(p(x + 0.08), p(y + 0.1), p(0.49), p(0.22));
      }
      break;
    }
    case 'cholet': {
      // edificio colorido con fachada geométrica de inspiración andina
      const cols = ['#ff3d7f', '#2ec4b6', '#ffd23f', '#7a5cff', '#ff7a1a', '#2e7d32'];
      ctx.fillStyle = '#f7f1e3'; ctx.fillRect(p(0.3), p(1), W - p(0.6), H - p(1));
      for (let y = p(1.2), k = 0; y < H - p(3.6); y += p(1.1), k++) {
        for (let x = p(0.3), j = 0; x < W - p(0.3); x += p(1.0), j++) {
          ctx.fillStyle = cols[(k + j) % cols.length];
          ctx.beginPath(); ctx.moveTo(x, y + p(1)); ctx.lineTo(x + p(0.5), y); ctx.lineTo(x + p(1), y + p(1)); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + p(0.3), y + p(1)); ctx.lineTo(x + p(0.5), y + p(0.5)); ctx.lineTo(x + p(0.7), y + p(1)); ctx.closePath(); ctx.fill();
        }
      }
      ctx.fillStyle = lin(ctx, 0, H - p(3.4), 0, H, ['#c4f1ff', '#3c7fc4']); ctx.fillRect(p(0.6), H - p(3.4), W - p(1.2), p(3.4));
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(p(0.6), H - p(3.4), W - p(1.2), p(0.2));
      label(ctx, 'SALÓN DE EVENTOS', W / 2, H - p(3.75), p(0.38), '#ffd23f', '#1d1530');
      // casita en la azotea
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(W / 2 - p(1.4), 0, p(2.8), p(1)); ctx.beginPath(); ctx.rect(W / 2 - p(1.4), 0, p(2.8), p(1)); stroke(ctx, 2);
      ctx.beginPath(); ctx.rect(p(0.3), p(1), W - p(0.6), H - p(1)); stroke(ctx, 3);
      break;
    }
    case 'iglesia_sf':
    case 'casa_moneda':
    case 'torre_compania': {
      const stone = style === 'iglesia_sf' ? '#c9b48a' : '#c9a77c';
      if (style === 'torre_compania') {
        // torre barroca de piedra con varios cuerpos de arcos
        ctx.fillStyle = lin(ctx, p(1), 0, W - p(1), 0, [shade(stone, 0.12), shade(stone, -0.2)]);
        ctx.fillRect(p(1), p(3), W - p(2), H - p(3)); ctx.beginPath(); ctx.rect(p(1), p(3), W - p(2), H - p(3)); stroke(ctx, 3);
        for (let k = 0; k < 4; k++) {
          const y = p(3.6) + k * p(2.6);
          for (let j = 0; j < 3; j++) arch(ctx, p(1.5) + j * p(1.4), y, p(0.9), p(1.8), '#2b2238');
          ctx.fillStyle = shade(stone, -0.3); ctx.fillRect(p(0.8), y + p(2.15), W - p(1.6), p(0.2));
        }
        for (const x of [1.2, 2.6, 4.0, 5.4]) { ctx.fillStyle = stone; ctx.beginPath(); ctx.moveTo(p(x - 0.3), p(3)); ctx.lineTo(p(x), p(1.6)); ctx.lineTo(p(x + 0.3), p(3)); ctx.fill(); stroke(ctx, 2); }
        ctx.fillStyle = '#d9d2c0'; ctx.fillRect(W / 2 - 2, 0, 4, p(1.6)); ctx.fillRect(W / 2 - p(0.3), p(0.4), p(0.6), 4);
        label(ctx, 'TORRE DE LA COMPAÑÍA', W / 2, H - p(1), p(0.32), '#ffffff', '#5e3622');
        break;
      }
      ctx.fillStyle = lin(ctx, 0, p(2), 0, H, [shade(stone, 0.1), shade(stone, -0.12)]);
      ctx.fillRect(p(0.4), p(2), W - p(0.8), H - p(2));
      ctx.strokeStyle = shade(stone, -0.25); ctx.lineWidth = 1.5;
      for (let y = p(2.5); y < H; y += p(0.55)) { ctx.beginPath(); ctx.moveTo(p(0.4), y); ctx.lineTo(W - p(0.4), y); ctx.stroke(); }
      // portada barroca central
      const px = W / 2 - p(2.2), pw = p(4.4);
      ctx.fillStyle = shade(stone, 0.18); ctx.fillRect(px, p(2.6), pw, H - p(2.6));
      ctx.beginPath(); ctx.rect(px, p(2.6), pw, H - p(2.6)); stroke(ctx, 2.5);
      for (const x of [px + p(0.4), px + pw - p(0.8)]) { ctx.fillStyle = shade(stone, -0.15); ctx.fillRect(x, p(3.2), p(0.4), H - p(3.2)); }
      arch(ctx, W / 2 - p(1.1), H - p(3.6), p(2.2), p(3.6), '#3d2b22');
      if (style === 'casa_moneda') {
        // el famoso mascarón sonriente sobre la puerta
        ctx.fillStyle = '#f2ead8'; ellipse(ctx, W / 2, p(4.2), p(0.9), p(1)); ctx.fill(); stroke(ctx, 2.5);
        ctx.fillStyle = '#3d2b22';
        ctx.beginPath(); ctx.arc(W / 2 - p(0.35), p(4), p(0.12), 0, Math.PI * 2); ctx.arc(W / 2 + p(0.35), p(4), p(0.12), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3d2b22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, p(4.3), p(0.4), 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.fillStyle = '#6b8f3a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(W / 2 + s * p(1), p(3.6), p(0.35), p(0.7), s * 0.5, 0, Math.PI * 2); ctx.fill(); }
        label(ctx, 'CASA DE LA MONEDA', W / 2, p(2.2), p(0.42), '#ffffff', '#5e3622');
        for (const x of [1.2, wM - 2.6]) for (const y of [3.4, 6.4]) { ctx.fillStyle = '#5e3622'; rr(ctx, p(x), p(y), p(1.4), p(1.6), 4); ctx.fill(); stroke(ctx, 2); ctx.fillStyle = '#bfe8ff'; ctx.fillRect(p(x + 0.2), p(y + 0.2), p(1), p(0.8)); }
      } else {
        // San Francisco (La Paz): portada con detalles y torre lateral
        ctx.fillStyle = shade(stone, -0.1);
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(px + p(0.7) + i * p(0.6), p(3.4), p(0.18), 0, Math.PI * 2); ctx.fill(); }
        bellTower(ctx, W - p(3), p(2.8), p(2.4), H - p(2.8), stone, '#9c6b44', false);
        label(ctx, 'SAN FRANCISCO', W / 2 - p(1), p(1.6), p(0.45), '#ffffff', '#5e3622');
      }
      ctx.beginPath(); ctx.rect(p(0.4), p(2), W - p(0.8), H - p(2)); stroke(ctx, 3);
      break;
    }
    case 'train_cemetery': {
      // cementerio de trenes: locomotora oxidada sobre rieles
      ctx.fillStyle = '#7a6a5a'; ctx.fillRect(0, H - p(0.25), W, p(0.12));
      ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 3; for (let x = p(0.3); x < W; x += p(0.6)) { ctx.beginPath(); ctx.moveTo(x, H - p(0.3)); ctx.lineTo(x + p(0.2), H); ctx.stroke(); }
      const rust = ctx.createLinearGradient(0, p(1), 0, H);
      rust.addColorStop(0, '#b5652d'); rust.addColorStop(0.5, '#8a4520'); rust.addColorStop(1, '#5e2e14');
      ctx.fillStyle = rust;
      rr(ctx, p(1.2), p(1.6), p(6.2), p(2.2), p(0.6)); ctx.fill(); stroke(ctx, 3);
      ctx.fillRect(p(6.4), p(0.6), p(2.6), p(3.2)); ctx.beginPath(); ctx.rect(p(6.4), p(0.6), p(2.6), p(3.2)); stroke(ctx, 3);
      ctx.fillStyle = '#2b2238'; ctx.fillRect(p(6.8), p(1), p(0.8), p(0.8)); ctx.fillRect(p(7.9), p(1), p(0.8), p(0.8));
      ctx.fillStyle = '#6b3a1a'; ctx.fillRect(p(2), p(0.6), p(0.7), p(1)); ctx.beginPath(); ctx.rect(p(2), p(0.6), p(0.7), p(1)); stroke(ctx, 2);
      ctx.fillStyle = '#3d2b22'; for (const x of [2.2, 3.6, 5.0, 7.0, 8.4]) { ctx.beginPath(); ctx.arc(p(x), H - p(0.6), p(0.5), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2); }
      ctx.fillStyle = 'rgba(80,40,20,0.5)'; for (let i = 0; i < 30; i++) ctx.fillRect(p(1.3) + r() * p(7.5), p(1) + r() * p(2.6), p(0.12), p(0.08));
      label(ctx, 'CEMENTERIO DE TRENES', W / 2, p(0.25), p(0.36), '#ffffff', '#5e2e14');
      break;
    }
    case 'salt_monument': {
      // monumento de bloques de sal con banderas
      ctx.fillStyle = '#f4f1ea';
      ctx.beginPath(); ctx.moveTo(p(1), H); ctx.lineTo(p(2), p(2.4)); ctx.lineTo(W - p(2), p(2.4)); ctx.lineTo(W - p(1), H); ctx.closePath(); ctx.fill(); stroke(ctx, 3, '#8aa2c2');
      ctx.strokeStyle = '#d6dde6'; ctx.lineWidth = 2;
      for (let y = p(2.8); y < H; y += p(0.45)) { ctx.beginPath(); ctx.moveTo(p(1.4), y); ctx.lineTo(W - p(1.4), y); ctx.stroke(); }
      const flags = [['#d52b1e', '#f9e300', '#007934'], ['#1f8a3e', '#ffffff', '#1f8a3e'], ['#e63946', '#ffffff', '#1d4ed8'], ['#74acdf', '#ffffff', '#74acdf'], ['#ffd23f', '#1d4ed8', '#e63946']];
      flags.forEach((f, i) => {
        const x = p(1.6) + i * p(1.2);
        ctx.fillStyle = '#9aa3b2'; ctx.fillRect(x, 0, 3, p(2.4));
        f.forEach((col, k) => { ctx.fillStyle = col; ctx.fillRect(x + 3, p(0.1) + k * p(0.18), p(0.8), p(0.18)); });
      });
      label(ctx, 'SALAR DE UYUNI', W / 2, p(4.4), p(0.5), '#1d4ed8');
      break;
    }
    case 'basilica_copa': {
      // Basílica de Copacabana: blanca, de estilo mudéjar, cúpulas de azulejo
      ctx.fillStyle = '#f7f4ec'; ctx.fillRect(p(1), p(4), W - p(2), H - p(4));
      ctx.beginPath(); ctx.rect(p(1), p(4), W - p(2), H - p(4)); stroke(ctx, 3);
      const tile = (x, y, rad) => {
        ctx.beginPath(); ctx.arc(x, y, rad, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = lin(ctx, x - rad, 0, x + rad, 0, ['#5fb3a6', '#2a7f8f']); ctx.fill(); stroke(ctx, 3);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
        for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * rad * 0.35, y); ctx.quadraticCurveTo(x + k * rad * 0.2, y - rad * 0.8, x, y - rad); ctx.stroke(); }
        ctx.fillStyle = '#f7f4ec'; ctx.fillRect(x - 2, y - rad - p(0.6), 4, p(0.6));
      };
      tile(W / 2, p(4), p(2.2));
      tile(p(2.6), p(5), p(1.1));
      tile(W - p(2.6), p(5), p(1.1));
      ctx.fillStyle = '#f7f4ec'; for (let x = p(1); x < W - p(1); x += p(0.6)) { ctx.beginPath(); ctx.moveTo(x, p(4)); ctx.lineTo(x + p(0.3), p(3.6)); ctx.lineTo(x + p(0.6), p(4)); ctx.fill(); }
      arch(ctx, W / 2 - p(1.4), H - p(5), p(2.8), p(5), '#5e3622');
      ctx.strokeStyle = '#2a7f8f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, H - p(3.6), p(1.6), Math.PI, 0); ctx.stroke();
      for (const x of [2, wM - 3]) arch(ctx, p(x), H - p(3.2), p(1), p(1.8), '#2b4a6f');
      label(ctx, 'COPACABANA', W / 2, p(6.6), p(0.5), '#2a7f8f');
      break;
    }
    case 'casa_libertad':
    case 'plaza_cbba': {
      const sucre = style === 'casa_libertad';
      const wall = sucre ? '#fbf9f3' : '#f2d5a0';
      ctx.fillStyle = wall; ctx.fillRect(p(0.3), p(1.2), W - p(0.6), H - p(1.2));
      ctx.fillStyle = '#c0502b';
      ctx.beginPath(); ctx.moveTo(0, p(1.4)); ctx.lineTo(p(0.6), p(0.4)); ctx.lineTo(W - p(0.6), p(0.4)); ctx.lineTo(W, p(1.4)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      if (sucre) {
        // balcón corrido de madera y portada central
        ctx.fillStyle = '#5e3c22'; ctx.fillRect(p(0.8), p(3.4), W - p(1.6), p(0.2));
        ctx.strokeStyle = '#5e3c22'; ctx.lineWidth = 3; for (let x = p(0.9); x < W - p(0.8); x += p(0.25)) { ctx.beginPath(); ctx.moveTo(x, p(3.4)); ctx.lineTo(x, p(2.7)); ctx.stroke(); }
        ctx.fillRect(p(0.8), p(2.65), W - p(1.6), p(0.1));
        for (let i = 0; i < 5; i++) { ctx.fillStyle = '#2e6b3a'; rr(ctx, p(1.2) + i * p(2.2), p(1.7), p(1), p(1.6), 4); ctx.fill(); stroke(ctx, 2); }
        ctx.fillStyle = '#e9e2d0'; ctx.fillRect(W / 2 - p(1.6), p(3.8), p(3.2), H - p(3.8));
        arch(ctx, W / 2 - p(1), H - p(3.6), p(2), p(3.6), '#5e3c22');
        for (let i = 0; i < 4; i++) { const x = i < 2 ? p(1.2) + i * p(2) : W - p(3.2) + (i - 2) * p(2); ctx.fillStyle = '#5e3c22'; rr(ctx, x, H - p(3), p(1), p(1.8), 3); ctx.fill(); }
        label(ctx, 'CASA DE LA LIBERTAD', W / 2, p(4.5), p(0.42), '#5e3c22');
      } else {
        // plaza con arcadas coloniales (soportales)
        for (let i = 0; i < 7; i++) arch(ctx, p(0.6) + i * p(1.75), H - p(3.6), p(1.35), p(3.6), '#6b4a2b');
        for (let i = 0; i < 6; i++) { ctx.fillStyle = '#ffffff'; rr(ctx, p(1.2) + i * p(1.9), p(1.8), p(0.9), p(1.4), 3); ctx.fill(); stroke(ctx, 2); }
        label(ctx, 'PLAZA 14 DE SEPTIEMBRE', W / 2, p(3.9), p(0.4), '#ffffff', '#c0392b');
      }
      ctx.beginPath(); ctx.rect(p(0.3), p(1.2), W - p(0.6), H - p(1.2)); stroke(ctx, 3);
      break;
    }
    case 'catedral_sucre':
    case 'iglesia_sanroque': {
      const sucre = style === 'catedral_sucre';
      const wall = sucre ? '#fbf9f3' : '#f6e6b0';
      ctx.fillStyle = wall; ctx.fillRect(p(0.5), p(6), W - p(1), H - p(6)); ctx.beginPath(); ctx.rect(p(0.5), p(6), W - p(1), H - p(6)); stroke(ctx, 3);
      bellTower(ctx, W / 2 - p(1.6), p(3), p(3.2), p(4), wall, sucre ? '#e9e2d0' : '#c0502b', sucre);
      ctx.fillStyle = sucre ? '#e9e2d0' : '#c0502b';
      ctx.beginPath(); ctx.moveTo(p(0.3), p(6)); ctx.lineTo(W / 2, p(4.8)); ctx.lineTo(W - p(0.3), p(6)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      // reloj
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, p(7.4), p(0.6), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2, p(7.4)); ctx.lineTo(W / 2, p(7.0)); ctx.moveTo(W / 2, p(7.4)); ctx.lineTo(W / 2 + p(0.3), p(7.5)); ctx.stroke();
      arch(ctx, W / 2 - p(1), H - p(3.6), p(2), p(3.6), '#5e3c22');
      for (const x of [0.9, wM - 1.9]) arch(ctx, p(x), H - p(5), p(1), p(2), '#2b2238');
      label(ctx, sucre ? 'CATEDRAL' : 'SAN ROQUE', W / 2, H - p(4.4), p(0.42), sucre ? '#5e3c22' : '#c0502b');
      break;
    }
    case 'bodega': {
      ctx.fillStyle = '#e9d6b0'; ctx.fillRect(p(0.4), p(1.6), W - p(0.8), H - p(1.6));
      ctx.fillStyle = '#c0502b';
      ctx.beginPath(); ctx.moveTo(0, p(1.8)); ctx.lineTo(p(0.8), p(0.6)); ctx.lineTo(W - p(0.8), p(0.6)); ctx.lineTo(W, p(1.8)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      arch(ctx, W / 2 - p(1.4), H - p(3.4), p(2.8), p(3.4), '#5e3c22');
      label(ctx, 'BODEGA · VINOS Y SINGANI', W / 2, p(2.4), p(0.42), '#6a2c7a', '#fff8e6');
      for (let i = 0; i < 4; i++) {
        const x = i < 2 ? p(0.8) + i * p(1.4) : W - p(3.6) + (i - 2) * p(1.4);
        ctx.fillStyle = lin(ctx, x, 0, x + p(1.2), 0, ['#a8744a', '#6b4429']);
        ellipse(ctx, x + p(0.6), H - p(0.75), p(0.6), p(0.75)); ctx.fill(); stroke(ctx, 2);
        ctx.fillStyle = '#3d3d44'; ctx.fillRect(x + p(0.05), H - p(1.1), p(1.1), 3); ctx.fillRect(x + p(0.05), H - p(0.5), p(1.1), 3);
      }
      ctx.fillStyle = '#5fae4d'; for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.arc(p(0.6) + r() * (W - p(1.2)), p(1.7) + r() * p(0.3), p(0.2), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#6a2c7a'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(p(0.6) + r() * (W - p(1.2)), p(2.0) + r() * p(0.2), p(0.07), 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.rect(p(0.4), p(1.6), W - p(0.8), H - p(1.6)); stroke(ctx, 3);
      break;
    }
    case 'campanario': {
      // campanario de madera de las misiones de Chiquitos
      ctx.fillStyle = '#5e3622';
      ctx.beginPath(); ctx.moveTo(-p(0.2), p(2.2)); ctx.lineTo(W / 2, p(0.4)); ctx.lineTo(W + p(0.2), p(2.2)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      for (const x of [0.6, wM - 0.9]) {
        ctx.fillStyle = '#8a5a2b'; ctx.fillRect(p(x), p(2.2), p(0.3), H - p(2.2));
        ctx.strokeStyle = '#5e3622'; ctx.lineWidth = 3; for (let y = p(2.4); y < H; y += p(0.5)) { ctx.beginPath(); ctx.moveTo(p(x), y); ctx.lineTo(p(x + 0.3), y + p(0.25)); ctx.stroke(); }
      }
      for (const y of [4, 7.5, 11]) { ctx.fillStyle = '#7a4a2b'; ctx.fillRect(p(0.5), p(y), W - p(1), p(0.25)); }
      ctx.fillStyle = '#d4a017';
      for (const y of [3.2, 6.6]) { ctx.beginPath(); ctx.moveTo(W / 2 - p(0.5), p(y + 0.8)); ctx.quadraticCurveTo(W / 2 - p(0.45), p(y), W / 2, p(y)); ctx.quadraticCurveTo(W / 2 + p(0.45), p(y), W / 2 + p(0.5), p(y + 0.8)); ctx.closePath(); ctx.fill(); stroke(ctx, 2); }
      ctx.fillStyle = '#e0a040'; ctx.fillRect(W / 2 - 2, 0, 4, p(0.8)); ctx.fillRect(W / 2 - p(0.25), p(0.2), p(0.5), 4);
      break;
    }
    case 'mirador': {
      // mirador de madera en la selva con una paraba
      for (const x of [0.8, wM - 1.1]) { ctx.fillStyle = '#7a5530'; ctx.fillRect(p(x), p(2.5), p(0.3), H - p(2.5)); }
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = p(0.12);
      for (let y = p(3); y < H; y += p(1.6)) { ctx.beginPath(); ctx.moveTo(p(0.9), y); ctx.lineTo(W - p(0.9), y + p(1.2)); ctx.moveTo(W - p(0.9), y); ctx.lineTo(p(0.9), y + p(1.2)); ctx.stroke(); }
      ctx.fillStyle = '#a8744a'; ctx.fillRect(p(0.4), p(2.3), W - p(0.8), p(0.35)); ctx.beginPath(); ctx.rect(p(0.4), p(2.3), W - p(0.8), p(0.35)); stroke(ctx, 2);
      ctx.fillStyle = lin(ctx, 0, 0, 0, p(1.6), ['#c9a24a', '#8f6f2a']);
      ctx.beginPath(); ctx.moveTo(0, p(1.6)); ctx.lineTo(W / 2, 0); ctx.lineTo(W, p(1.6)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      for (const x of [0.5, wM - 0.7]) { ctx.fillStyle = '#7a5530'; ctx.fillRect(p(x), p(1.5), p(0.2), p(0.9)); }
      // paraba
      ctx.fillStyle = '#e63946'; ellipse(ctx, p(1.4), p(1.95), p(0.18), p(0.3)); ctx.fill();
      ctx.fillStyle = '#1d6fd1'; ctx.beginPath(); ctx.moveTo(p(1.35), p(2.1)); ctx.lineTo(p(1.3), p(2.7)); ctx.lineTo(p(1.45), p(2.1)); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(p(1.5), p(1.75), p(0.06), 0, Math.PI * 2); ctx.fill();
      label(ctx, 'MIRADOR', W / 2, p(2.47), p(0.24), '#ffffff');
      break;
    }
    default:
      break;
  }
  return { canvas: c, wM };
}
