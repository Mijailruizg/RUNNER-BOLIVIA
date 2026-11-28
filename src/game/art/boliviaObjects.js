// Objetos jugables de Bolivia Runner: vehículos, obstáculos, rampas, arcos de bienvenida,
// hojas coleccionables y potenciadores. Arte vectorial original.
import { makeCanvas, rng, rr, lin, rad, shade, ellipse } from './canvas.js';
import { stroke, glow } from './boliviaScenery.js';
import { obstacleLow as legacyLow, obstacleHigh as legacyHigh } from './worldArt.js';

const OL = '#231733';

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

function label(ctx, text, cx, cy, size, color, outline = OL) {
  ctx.font = `${Math.round(size)}px "Lilita One", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, size * 0.18);
  ctx.strokeStyle = outline;
  ctx.strokeText(text, cx, cy);
  ctx.fillStyle = color;
  ctx.fillText(text, cx, cy);
}

/** Patrón de aguayo (tejido andino) usado como detalle decorativo */
export function aguayo(ctx, x, y, w, h) {
  const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#ff7a1a', '#7a5cff', '#ff3d7f'];
  const band = h / 6;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i];
    ctx.fillRect(x, y + i * band, w, band + 0.5);
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let xx = x; xx < x + w; xx += band * 1.4) {
        ctx.beginPath(); ctx.moveTo(xx, y + i * band + band / 2); ctx.lineTo(xx + band * 0.35, y + i * band + 1); ctx.lineTo(xx + band * 0.7, y + i * band + band / 2); ctx.lineTo(xx + band * 0.35, y + (i + 1) * band - 1); ctx.closePath(); ctx.fill();
      }
    }
  }
}

// ======================================================================= OBSTÁCULO BAJO (saltar)
export function lowObstacle(spec, ppu) {
  if (spec.kind === 'log') return legacyLow('jungle', ppu);
  if (spec.kind === 'barricade') return legacyLow('city', ppu);
  const W = 2.3 * ppu, H = 1.15 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const r = rng(spec.kind.length * 13);
  if (spec.kind === 'cones') {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = p(0.06);
    ctx.beginPath(); ctx.moveTo(p(0.35), p(0.5)); ctx.lineTo(W - p(0.35), p(0.5)); ctx.stroke();
    stripes(ctx, p(0.3), p(0.47), W - p(0.6), p(0.07), '#ffd23f', '#1d1530', p(0.1));
    for (const x of [0.35, 1.15, 1.95]) {
      ctx.fillStyle = lin(ctx, p(x - 0.3), 0, p(x + 0.3), 0, ['#ff9a4d', '#e8590c']);
      ctx.beginPath(); ctx.moveTo(p(x - 0.08), p(0.1)); ctx.lineTo(p(x + 0.08), p(0.1)); ctx.lineTo(p(x + 0.3), H - p(0.12)); ctx.lineTo(p(x - 0.3), H - p(0.12)); ctx.closePath(); ctx.fill(); stroke(ctx, 2.5);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(p(x - 0.18), p(0.45), p(0.36), p(0.12)); ctx.fillRect(p(x - 0.24), p(0.75), p(0.48), p(0.1));
      ctx.fillStyle = '#2b2b33'; rr(ctx, p(x - 0.38), H - p(0.14), p(0.76), p(0.14), 4); ctx.fill();
    }
  } else if (spec.kind === 'saltmound') {
    ctx.fillStyle = lin(ctx, 0, 0, 0, H, ['#ffffff', '#cfd9e4']);
    ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(p(0.4), p(0.1), W / 2, p(0.05)); ctx.quadraticCurveTo(W - p(0.4), p(0.1), W, H); ctx.closePath(); ctx.fill(); stroke(ctx, 3.5, '#5f7ea6');
    ctx.strokeStyle = 'rgba(95,126,166,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const x = p(0.3) + r() * (W - p(0.6)); ctx.beginPath(); ctx.moveTo(x, H - p(0.1)); ctx.lineTo(x + p(0.15), H - p(0.4)); ctx.lineTo(x + p(0.35), H - p(0.35)); ctx.stroke(); }
    // banderín de advertencia para que se distinga sobre el suelo blanco
    ctx.fillStyle = '#5a5a66'; ctx.fillRect(W / 2 - 2, -2, 4, p(0.3));
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(W / 2 + 2, 0); ctx.lineTo(W / 2 + p(0.3), p(0.08)); ctx.lineTo(W / 2 + 2, p(0.16)); ctx.fill();
  } else if (spec.kind === 'crates' || spec.kind === 'grapecrates') {
    for (let i = 0; i < 3; i++) {
      const x = p(0.08) + i * p(0.73);
      ctx.fillStyle = lin(ctx, x, 0, x + p(0.7), 0, ['#d9a466', '#a87440']);
      ctx.fillRect(x, p(0.3), p(0.7), H - p(0.3)); ctx.beginPath(); ctx.rect(x, p(0.3), p(0.7), H - p(0.3)); stroke(ctx, 3);
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, p(0.3)); ctx.lineTo(x + p(0.7), H); ctx.moveTo(x, p(0.62)); ctx.lineTo(x + p(0.7), p(0.62)); ctx.stroke();
      if (spec.label && i === 1) label(ctx, spec.label.slice(0, 5), x + p(0.35), p(0.75), p(0.17), '#fff3c4');
      if (spec.kind === 'grapecrates') {
        for (let k = 0; k < 7; k++) { ctx.fillStyle = r() < 0.8 ? '#6a2c7a' : '#9bd16a'; ctx.beginPath(); ctx.arc(x + p(0.1) + r() * p(0.5), p(0.3) - r() * p(0.15), p(0.07), 0, Math.PI * 2); ctx.fill(); }
      }
    }
  } else if (spec.kind === 'macetero') {
    for (let i = 0; i < 3; i++) {
      const x = p(0.4) + i * p(0.75);
      ctx.fillStyle = lin(ctx, x - p(0.35), 0, x + p(0.35), 0, ['#d9733f', '#a84f2a']);
      ctx.beginPath(); ctx.moveTo(x - p(0.35), p(0.5)); ctx.lineTo(x + p(0.35), p(0.5)); ctx.lineTo(x + p(0.26), H); ctx.lineTo(x - p(0.26), H); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      ctx.fillStyle = '#2b8a3e'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x - p(0.25) + k * p(0.125), p(0.42), p(0.12), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = ['#e63946', '#ff5d8f', '#ffffff'][i]; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x - p(0.2) + r() * p(0.4), p(0.25) + r() * p(0.15), p(0.06), 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (spec.kind === 'wheelbarrow') {
    // carretilla cargada de piedras / tierra
    ctx.fillStyle = '#2b2b33';
    ctx.beginPath(); ctx.arc(p(1.75), H - p(0.22), p(0.2), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a5a66'; ctx.lineWidth = p(0.06);
    ctx.beginPath(); ctx.moveTo(p(0.1), p(0.65)); ctx.lineTo(p(1.7), H - p(0.3)); ctx.moveTo(p(0.4), H); ctx.lineTo(p(0.55), p(0.75)); ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, p(0.35), 0, p(0.95), ['#e63946', '#a3101f']);
    ctx.beginPath(); ctx.moveTo(p(0.4), p(0.35)); ctx.lineTo(p(2.2), p(0.35)); ctx.lineTo(p(1.95), p(0.95)); ctx.lineTo(p(0.65), p(0.95)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
    ctx.fillStyle = '#9c8f80';
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(p(0.6) + i * p(0.18), p(0.35) - Math.sin(i) * p(0.05), p(0.14), Math.PI, 0); ctx.fill(); }
  } else if (spec.kind === 'rocks') {
    for (let i = 0; i < 4; i++) {
      const x = p(0.3) + i * p(0.55), w = p(0.45 + r() * 0.2), h = p(0.55 + r() * 0.4);
      ctx.fillStyle = lin(ctx, x - w, 0, x + w, H, ['#b5a490', '#7f6f60']);
      ctx.beginPath(); ctx.moveTo(x - w, H); ctx.quadraticCurveTo(x - w, H - h, x, H - h - p(0.05)); ctx.quadraticCurveTo(x + w, H - h, x + w, H); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
    }
  }
  return c;
}

// ======================================================================= OBSTÁCULO ALTO (deslizarse)
export function highObstacle(spec, ppu) {
  if (spec.kind === 'branch') return legacyHigh('jungle', ppu);
  const W = 2.5 * ppu, H = 2.75 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const by0 = H - p(2.35), by1 = H - p(1.2);
  const posts = (col) => {
    for (const x of [0.12, 2.38]) {
      ctx.fillStyle = lin(ctx, p(x - 0.1), 0, p(x + 0.1), 0, [shade(col, 0.2), shade(col, -0.25)]);
      ctx.fillRect(p(x - 0.1), by0 - p(0.25), p(0.2), H - by0 + p(0.25)); ctx.beginPath(); ctx.rect(p(x - 0.1), by0 - p(0.25), p(0.2), H - by0 + p(0.25)); stroke(ctx, 2);
    }
  };
  switch (spec.kind) {
    case 'banner': {
      posts('#8d99ae');
      rr(ctx, p(0.02), by0, W - p(0.04), by1 - by0, 10);
      ctx.save(); ctx.clip(); stripes(ctx, 0, by0, W, by1 - by0, spec.c1, spec.c2, p(0.25)); ctx.restore();
      rr(ctx, p(0.02), by0, W - p(0.04), by1 - by0, 10); stroke(ctx, 4);
      ctx.fillStyle = '#1d1530'; rr(ctx, W / 2 - p(0.8), by0 + p(0.25), p(1.6), p(0.6), 8); ctx.fill();
      label(ctx, spec.text, W / 2, by0 + p(0.56), p(0.4), spec.c1);
      for (const x of [0.4, 2.1]) { ctx.fillStyle = '#ff4b3e'; ctx.beginPath(); ctx.arc(p(x), by1 + p(0.08), p(0.07), 0, Math.PI * 2); ctx.fill(); glow(ctx, p(x), by1 + p(0.08), p(0.25), 'rgba(255,80,60,1)'); }
      break;
    }
    case 'cables': {
      // postes con cables caídos y letrero de peligro (deslizarse por debajo)
      posts('#8f8778');
      ctx.strokeStyle = '#1d1d24'; ctx.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        ctx.lineWidth = k % 2 ? 4 : 5;
        const y0 = by0 + p(0.05) + k * p(0.12);
        ctx.beginPath(); ctx.moveTo(p(0.12), y0); ctx.quadraticCurveTo(W / 2, by1 - p(0.15) + k * p(0.02), W - p(0.12), y0 + p(0.05)); ctx.stroke();
      }
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.moveTo(W / 2, by0 + p(0.25)); ctx.lineTo(W / 2 + p(0.38), by0 + p(0.9)); ctx.lineTo(W / 2 - p(0.38), by0 + p(0.9)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
      label(ctx, '!', W / 2, by0 + p(0.66), p(0.4), '#1d1530', '#ffd23f');
      for (const x of [0.6, 1.9]) { ctx.fillStyle = '#ff4b3e'; ctx.beginPath(); ctx.arc(p(x), by1 - p(0.05), p(0.07), 0, Math.PI * 2); ctx.fill(); glow(ctx, p(x), by1 - p(0.05), p(0.25), 'rgba(255,80,60,1)'); }
      break;
    }
    case 'arch_sign': {
      posts('#a8744a');
      ctx.fillStyle = lin(ctx, 0, by0, 0, by1, ['#d9a466', '#a87440']);
      rr(ctx, 0, by0 + p(0.05), W, by1 - by0 - p(0.05), 8); ctx.fill(); stroke(ctx, 4);
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 2;
      for (let y = by0 + p(0.3); y < by1; y += p(0.28)) { ctx.beginPath(); ctx.moveTo(p(0.1), y); ctx.lineTo(W - p(0.1), y); ctx.stroke(); }
      label(ctx, spec.text, W / 2, (by0 + by1) / 2, p(0.48), '#1d4ed8', '#ffffff');
      ctx.fillStyle = '#ff7a1a'; for (const x of [0.25, 2.25]) { ctx.beginPath(); ctx.moveTo(p(x), by0 - p(0.2)); ctx.lineTo(p(x) + p(0.3), by0 - p(0.1)); ctx.lineTo(p(x), by0); ctx.fill(); }
      break;
    }
    case 'net': {
      posts('#6b4a2b');
      ctx.strokeStyle = '#3d3d44'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p(0.2), by0); ctx.lineTo(W - p(0.2), by0); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,40,50,0.85)'; ctx.lineWidth = 1.6;
      for (let x = p(0.2); x <= W - p(0.2); x += p(0.15)) { ctx.beginPath(); ctx.moveTo(x, by0); ctx.lineTo(x + p(0.3), by1); ctx.moveTo(x, by0); ctx.lineTo(x - p(0.3), by1); ctx.stroke(); }
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(0, by1, W, H - by1); ctx.fillRect(0, by0 - p(0.3), p(0.02), 1); ctx.restore();
      posts('#6b4a2b');
      for (let x = p(0.35); x < W - p(0.2); x += p(0.4)) { ctx.fillStyle = x % 2 ? '#ff7a1a' : '#ffd23f'; ctx.beginPath(); ctx.arc(x, by1, p(0.08), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 1.5); }
      break;
    }
    case 'balcony': {
      ctx.fillStyle = '#f7f4ec';
      for (const x of [0, 2.2]) { ctx.fillRect(p(x), 0, p(0.3), H); ctx.beginPath(); ctx.rect(p(x), 0, p(0.3), H); stroke(ctx, 2); }
      ctx.fillStyle = '#2e6b3a';
      rr(ctx, 0, by0, W, by1 - by0, 6); ctx.fill(); stroke(ctx, 4);
      ctx.strokeStyle = '#1f4a28'; ctx.lineWidth = 3;
      for (let x = p(0.2); x < W; x += p(0.22)) { ctx.beginPath(); ctx.moveTo(x, by0 + p(0.15)); ctx.lineTo(x, by1 - p(0.1)); ctx.stroke(); }
      ctx.fillStyle = '#e63946'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(p(0.2) + i * p(0.26), by0 + p(0.05), p(0.08), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#3fa34d'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(p(0.32) + i * p(0.26), by0 + p(0.1), p(0.07), 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'minebeam': {
      posts('#7a5a38');
      ctx.fillStyle = lin(ctx, 0, by0, 0, by1, ['#9c6b44', '#5e3c25']);
      ctx.fillRect(0, by0 + p(0.15), W, p(0.55)); ctx.beginPath(); ctx.rect(0, by0 + p(0.15), W, p(0.55)); stroke(ctx, 4);
      ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 2;
      for (let x = p(0.3); x < W; x += p(0.5)) { ctx.beginPath(); ctx.arc(x, by0 + p(0.42), p(0.04), 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, by0 + p(0.75), W, p(0.12));
      stripes(ctx, 0, by0 + p(0.75), W, p(0.12), '#ffd23f', '#1d1530', p(0.15));
      ctx.fillStyle = '#3d3d44'; ctx.fillRect(W / 2 - 2, by0 + p(0.87), 4, p(0.15));
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(W / 2, by0 + p(1.08), p(0.08), 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2);
      glow(ctx, W / 2, by0 + p(1.08), p(0.35), 'rgba(255,220,130,1)');
      break;
    }
    case 'pergola': {
      posts('#7a5a38');
      ctx.fillStyle = '#7a5a38'; ctx.fillRect(0, by0, W, p(0.15));
      ctx.fillStyle = '#5fae4d';
      for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(p(0.1) + (i % 20) * p(0.12), by0 + p(0.15) + Math.floor(i / 20) * p(0.25) + Math.sin(i) * 4, p(0.17), 0, Math.PI * 2); ctx.fill(); }
      for (let i = 0; i < 8; i++) {
        const x = p(0.25) + i * p(0.29);
        ctx.fillStyle = '#6a2c7a';
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (k % 2) * 5 - 2, by0 + p(0.6) + Math.floor(k / 2) * 6, 4, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.fillStyle = '#4c9a3e'; ctx.fillRect(0, by1 - p(0.2), W, p(0.12));
      break;
    }
    case 'tranquera': {
      posts('#8a5a2b');
      for (const y of [by0 + p(0.15), by0 + p(0.55), by0 + p(0.9)]) {
        ctx.fillStyle = lin(ctx, 0, y, 0, y + p(0.22), ['#b98a5a', '#7a5530']);
        rr(ctx, 0, y, W, p(0.22), p(0.1)); ctx.fill(); stroke(ctx, 3);
      }
      ctx.strokeStyle = '#7a5530'; ctx.lineWidth = p(0.1);
      ctx.beginPath(); ctx.moveTo(p(0.2), by0 + p(1.1)); ctx.lineTo(W - p(0.2), by0 + p(0.2)); ctx.stroke();
      break;
    }
    default:
      break;
  }
  return c;
}

// ======================================================================= VEHÍCULOS
function headlight(ctx, x, y, r, lightCol) {
  ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2.5);
  glow(ctx, x, y, r * 3, lightCol || 'rgba(255,245,180,1)', 0.85);
}

function windshield(ctx, x, y, w, h, rTop, split) {
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, ['#c8ecff', '#4b86c6']);
  rr(ctx, x, y, w, h, rTop); ctx.fill(); stroke(ctx, 3);
  ctx.save(); rr(ctx, x, y, w, h, rTop); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(x + w * 0.1, y + h); ctx.lineTo(x + w * 0.35, y); ctx.lineTo(x + w * 0.48, y); ctx.lineTo(x + w * 0.23, y + h); ctx.fill();
  ctx.restore();
  if (split) { ctx.fillStyle = OL; ctx.fillRect(x + w / 2 - 2, y, 4, h); }
}

function wheelsFront(ctx, W, H, p, inset = 0.15) {
  ctx.fillStyle = '#1d1530';
  for (const x of [inset, 2 - inset - 0.25]) { rr(ctx, p(x) * (W / p(2)), H - p(0.25), p(0.3), p(0.25), 5); ctx.fill(); }
}

/**
 * Cara frontal (o trasera) de un vehículo / obstáculo largo.
 * size: 'block' (2.2 × 2.5 m) o 'mover' (2.0 × 1.55 m)
 */
export function vehicleFront(spec, size, ppu) {
  const block = size === 'block';
  const wM = block ? 2.2 : 2.0, hM = block ? 2.5 : 1.55;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const body = spec.body, stripe = spec.stripe, stripe2 = spec.stripe2 || stripe;
  const r = rng(spec.vehicle.length * 31 + body.length);
  switch (spec.vehicle) {
    case 'micro': {
      // Micro boliviano: cara frontal redondeada, letrero de línea, flecos y franjas de colores
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.1), body, shade(body, -0.2)]);
      rr(ctx, p(0.02), p(0.05), W - p(0.04), H - p(0.1), p(0.35)); ctx.fill(); stroke(ctx, 5);
      ctx.fillStyle = '#1d1530'; rr(ctx, p(0.3), p(0.15), W - p(0.6), p(0.36), 6); ctx.fill();
      label(ctx, spec.text, W / 2, p(0.34), p(0.26), '#ffb000', '#1d1530');
      windshield(ctx, p(0.15), p(0.6), W - p(0.3), p(0.95), p(0.12), true);
      // flecos decorativos en el parabrisas
      for (let i = 0; i < 18; i++) { ctx.fillStyle = ['#e63946', '#ffd23f', '#2a9d8f'][i % 3]; ctx.fillRect(p(0.18) + i * (W - p(0.36)) / 18, p(0.6), (W - p(0.36)) / 18 - 1, p(0.1)); }
      if (spec.plate) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; rr(ctx, p(0.3), p(1.2), p(0.6), p(0.22), 4); ctx.fill();
        label(ctx, spec.plate, p(0.6), p(1.31), p(0.14), '#1d1530', '#ffffff');
      }
      ctx.fillStyle = stripe; ctx.fillRect(0, p(1.62), W, p(0.18));
      ctx.fillStyle = stripe2; ctx.fillRect(0, p(1.82), W, p(0.12));
      headlight(ctx, p(0.38), H - p(0.5), p(0.12));
      headlight(ctx, W - p(0.38), H - p(0.5), p(0.12));
      ctx.fillStyle = '#3d3d44'; rr(ctx, p(0.6), H - p(0.62), W - p(1.2), p(0.25), 5); ctx.fill();
      ctx.fillStyle = '#c9ccd4'; rr(ctx, p(0.05), H - p(0.3), W - p(0.1), p(0.22), 6); ctx.fill(); stroke(ctx, 2);
      // retrovisores
      ctx.fillStyle = '#1d1530'; for (const x of [-0.02, wM - 0.12]) { rr(ctx, p(x), p(0.75), p(0.14), p(0.32), 4); ctx.fill(); }
      break;
    }
    case 'trufi':
    case 'taxi':
    case 'pickup': {
      const van = spec.vehicle === 'trufi';
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.25)]);
      ctx.beginPath();
      ctx.moveTo(p(0.05), H - p(0.1)); ctx.lineTo(p(0.05), p(0.7));
      ctx.quadraticCurveTo(p(0.1), van ? p(0.25) : p(0.55), p(0.4), van ? p(0.22) : p(0.5));
      ctx.lineTo(p(0.45), van ? p(0.22) : p(0.12)); ctx.lineTo(W - p(0.45), van ? p(0.22) : p(0.12));
      ctx.lineTo(W - p(0.4), van ? p(0.22) : p(0.5)); ctx.quadraticCurveTo(W - p(0.1), van ? p(0.25) : p(0.55), W - p(0.05), p(0.7));
      ctx.lineTo(W - p(0.05), H - p(0.1)); ctx.closePath(); ctx.fill(); stroke(ctx, 5);
      windshield(ctx, p(0.38), van ? p(0.3) : p(0.18), W - p(0.76), van ? p(0.4) : p(0.32), p(0.06), false);
      ctx.fillStyle = stripe; ctx.fillRect(p(0.05), p(0.78), W - p(0.1), p(0.08));
      ctx.fillStyle = '#2a2236'; rr(ctx, p(0.62), p(0.9), W - p(1.24), p(0.22), 5); ctx.fill();
      headlight(ctx, p(0.34), p(0.98), p(0.11));
      headlight(ctx, W - p(0.34), p(0.98), p(0.11));
      ctx.fillStyle = '#f4f4f4'; rr(ctx, W / 2 - p(0.28), p(1.18), p(0.56), p(0.15), 4); ctx.fill(); stroke(ctx, 1.5);
      if (spec.text) {
        ctx.fillStyle = '#1d1530'; rr(ctx, W / 2 - p(0.45), 0, p(0.9), p(0.16), 4); ctx.fill();
        label(ctx, spec.text, W / 2, p(0.08), p(0.11), '#ffd23f', '#1d1530');
      }
      if (spec.vehicle === 'pickup') { ctx.fillStyle = '#7a5530'; ctx.fillRect(p(0.15), p(0.05), W - p(0.3), p(0.12)); }
      ctx.fillStyle = '#1d1530'; for (const x of [0.15, 1.6]) { rr(ctx, p(x), H - p(0.22), p(0.25), p(0.22), 5); ctx.fill(); }
      break;
    }
    case 'jeep4x4': {
      // 4x4 turístico con parrilla cargada de equipaje
      const top = block ? p(0.75) : p(0.32);
      ctx.fillStyle = '#3d3d44'; ctx.fillRect(p(0.15), top - p(0.08), W - p(0.3), p(0.08));
      const bags = ['#e63946', '#2a9d8f', '#ffd23f', '#7a5cff', '#ff7a1a'];
      const bagH = block ? p(0.65) : p(0.22);
      for (let i = 0; i < 4; i++) {
        const x = p(0.2) + i * (W - p(0.4)) / 4;
        ctx.fillStyle = bags[i % bags.length];
        rr(ctx, x, top - p(0.08) - bagH, (W - p(0.4)) / 4 - 3, bagH, 6); ctx.fill(); stroke(ctx, 2);
        if (i === 1) { ctx.save(); rr(ctx, x, top - p(0.08) - bagH, (W - p(0.4)) / 4 - 3, bagH, 6); ctx.clip(); aguayo(ctx, x, top - p(0.08) - bagH, (W - p(0.4)) / 4, bagH); ctx.restore(); }
      }
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.1), body, shade(body, -0.2)]);
      rr(ctx, p(0.04), top, W - p(0.08), H - top - p(0.08), p(0.12)); ctx.fill(); stroke(ctx, 5);
      const bodyH = H - top;
      windshield(ctx, p(0.25), top + p(0.08), W - p(0.5), bodyH * 0.32, p(0.04), false);
      ctx.fillStyle = stripe; ctx.fillRect(p(0.04), top + bodyH * 0.45, W - p(0.08), p(0.07));
      ctx.fillStyle = '#2a2236'; rr(ctx, W / 2 - p(0.45), top + bodyH * 0.55, p(0.9), bodyH * 0.2, 4); ctx.fill();
      ctx.strokeStyle = '#6c6480'; ctx.lineWidth = 2;
      for (let x = W / 2 - p(0.4); x < W / 2 + p(0.45); x += p(0.1)) { ctx.beginPath(); ctx.moveTo(x, top + bodyH * 0.57); ctx.lineTo(x, top + bodyH * 0.73); ctx.stroke(); }
      headlight(ctx, p(0.33), top + bodyH * 0.64, p(0.12));
      headlight(ctx, W - p(0.33), top + bodyH * 0.64, p(0.12));
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(p(0.1), H - p(0.28), W - p(0.2), p(0.1));
      ctx.fillStyle = '#1d1530'; for (const x of [0.1, wM - 0.42]) { rr(ctx, p(x), H - p(0.25), p(0.32), p(0.25), 5); ctx.fill(); }
      break;
    }
    case 'logtruck': {
      // parte trasera de un camión maderero (troncos apilados)
      ctx.fillStyle = '#3d3d44'; ctx.fillRect(p(0.1), H - p(0.75), W - p(0.2), p(0.35));
      for (let row = 0; row < 3; row++) {
        const n = 3 - (row === 2 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const rr0 = p(0.33);
          const x = W / 2 + (i - (n - 1) / 2) * rr0 * 2.05, y = H - p(1.05) - row * rr0 * 1.75;
          ctx.fillStyle = '#e0b77f'; ctx.beginPath(); ctx.arc(x, y, rr0, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 3, '#6b4429');
          ctx.strokeStyle = '#a8744a'; ctx.lineWidth = 2;
          for (const k of [0.65, 0.35]) { ctx.beginPath(); ctx.arc(x, y, rr0 * k, 0, Math.PI * 2); ctx.stroke(); }
        }
      }
      ctx.fillStyle = body; for (const x of [0.05, wM - 0.2]) ctx.fillRect(p(x), H - p(2.4), p(0.15), p(1.7));
      for (const x of [0.25, wM - 0.25]) { ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(p(x), H - p(0.58), p(0.08), 0, Math.PI * 2); ctx.fill(); glow(ctx, p(x), H - p(0.58), p(0.3), 'rgba(255,60,40,1)'); }
      ctx.fillStyle = '#1d1530'; for (const x of [0.1, wM - 0.5]) { rr(ctx, p(x), H - p(0.4), p(0.4), p(0.4), 6); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; rr(ctx, W / 2 - p(0.3), H - p(0.62), p(0.6), p(0.16), 3); ctx.fill();
      break;
    }
    case 'motocarro':
    case 'cart': {
      const moto = spec.vehicle === 'motocarro';
      ctx.fillStyle = shade(body, -0.2);
      ctx.fillRect(p(0.2), p(0.05), W - p(0.4), p(0.12));
      ctx.fillStyle = '#5a5a66'; for (const x of [0.25, wM - 0.3]) ctx.fillRect(p(x), p(0.15), p(0.05), p(0.75));
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.25)]);
      rr(ctx, p(0.2), p(0.8), W - p(0.4), H - p(1.05), p(0.15)); ctx.fill(); stroke(ctx, 4);
      if (moto) {
        windshield(ctx, p(0.5), p(0.25), W - p(1), p(0.5), p(0.1), false);
        ctx.strokeStyle = '#1d1530'; ctx.lineWidth = p(0.06); ctx.beginPath(); ctx.moveTo(p(0.55), p(0.85)); ctx.lineTo(W - p(0.55), p(0.85)); ctx.stroke();
        headlight(ctx, W / 2, p(1.05), p(0.12));
        ctx.fillStyle = stripe; ctx.fillRect(p(0.2), p(1.22), W - p(0.4), p(0.06));
      } else {
        for (let i = 0; i < 3; i++) { ctx.fillStyle = '#d9a466'; ctx.fillRect(p(0.35) + i * p(0.45), p(0.3), p(0.4), p(0.5)); ctx.beginPath(); ctx.rect(p(0.35) + i * p(0.45), p(0.3), p(0.4), p(0.5)); stroke(ctx, 2); }
        headlight(ctx, p(0.4), p(1.05), p(0.09)); headlight(ctx, W - p(0.4), p(1.05), p(0.09));
      }
      ctx.fillStyle = '#1d1530'; for (const x of [0.25, wM - 0.55]) { rr(ctx, p(x), H - p(0.3), p(0.3), p(0.3), 6); ctx.fill(); }
      break;
    }
    case 'boatcart': {
      // embarcación sobre remolque, vista de popa
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(p(0.15), H - p(0.55), W - p(0.3), p(0.15));
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.25)]);
      ctx.beginPath(); ctx.moveTo(p(0.05), p(0.5)); ctx.lineTo(W - p(0.05), p(0.5)); ctx.lineTo(W - p(0.4), H - p(0.6)); ctx.lineTo(p(0.4), H - p(0.6)); ctx.closePath(); ctx.fill(); stroke(ctx, 4);
      ctx.strokeStyle = shade(body, -0.35); ctx.lineWidth = 2;
      for (let y = p(0.75); y < H - p(0.6); y += p(0.25)) { ctx.beginPath(); ctx.moveTo(p(0.1), y); ctx.lineTo(W - p(0.1), y); ctx.stroke(); }
      ctx.fillStyle = stripe; ctx.fillRect(p(0.1), p(0.55), W - p(0.2), p(0.12));
      label(ctx, 'COPACABANA', W / 2, p(1.1), p(0.2), '#ffffff');
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(W / 2 - p(0.05), 0, p(0.1), p(0.5));
      ctx.fillStyle = '#1d1530'; for (const x of [0.2, wM - 0.5]) { rr(ctx, p(x), H - p(0.35), p(0.3), p(0.35), 6); ctx.fill(); }
      break;
    }
    case 'wagon': {
      ctx.fillStyle = '#5a5a66'; ctx.fillRect(0, H - p(0.1), W, p(0.1));
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, ['#8a8f99', '#5a5f6a']);
      ctx.beginPath(); ctx.moveTo(p(0.05), p(0.7)); ctx.lineTo(W - p(0.05), p(0.7)); ctx.lineTo(W - p(0.25), H - p(0.45)); ctx.lineTo(p(0.25), H - p(0.45)); ctx.closePath(); ctx.fill(); stroke(ctx, 4);
      ctx.fillStyle = '#3d3d44'; for (let x = p(0.2); x < W - p(0.1); x += p(0.3)) for (const y of [0.85, 1.6]) { ctx.beginPath(); ctx.arc(x, p(y), 2.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = stripe; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(p(0.2) + r() * (W - p(0.4)), p(0.7) - r() * p(0.2), p(0.18), Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(p(0.05), p(1.2), W - p(0.1), p(0.12));
      ctx.fillStyle = '#1d1530'; for (const x of [0.25, wM - 0.6]) { ctx.beginPath(); ctx.arc(p(x + 0.17), H - p(0.28), p(0.2), 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'truck': {
      ctx.fillStyle = '#7a5530'; ctx.fillRect(p(0.1), 0, W - p(0.2), block ? p(0.6) : p(0.15));
      const top = block ? p(0.6) : p(0.12);
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.25)]);
      rr(ctx, p(0.05), top, W - p(0.1), H - top - p(0.1), p(0.15)); ctx.fill(); stroke(ctx, 5);
      const bh = H - top;
      windshield(ctx, p(0.22), top + p(0.08), W - p(0.44), bh * 0.33, p(0.05), true);
      ctx.fillStyle = '#c9ccd4'; rr(ctx, p(0.45), top + bh * 0.5, W - p(0.9), bh * 0.22, 4); ctx.fill(); stroke(ctx, 2);
      ctx.strokeStyle = '#6c6480'; ctx.lineWidth = 2;
      for (let y = top + bh * 0.53; y < top + bh * 0.7; y += 5) { ctx.beginPath(); ctx.moveTo(p(0.5), y); ctx.lineTo(W - p(0.5), y); ctx.stroke(); }
      headlight(ctx, p(0.3), top + bh * 0.62, p(0.11)); headlight(ctx, W - p(0.3), top + bh * 0.62, p(0.11));
      ctx.fillStyle = stripe; ctx.fillRect(p(0.05), top + bh * 0.42, W - p(0.1), p(0.06));
      ctx.fillStyle = '#1d1530'; for (const x of [0.12, wM - 0.45]) { rr(ctx, p(x), H - p(0.25), p(0.33), p(0.25), 5); ctx.fill(); }
      break;
    }
    case 'tractor': {
      // remolque con fardos de heno (vista trasera)
      for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - (row === 2 ? 1 : 0); i++) {
        const n = 3 - (row === 2 ? 1 : 0);
        const w = p(0.66), h = p(0.5);
        const x = W / 2 + (i - n / 2) * w, y = H - p(0.95) - (row + 1) * h;
        ctx.fillStyle = lin(ctx, 0, y, 0, y + h, ['#f2d07a', '#d4a94a']);
        ctx.fillRect(x, y, w - 2, h - 2); ctx.beginPath(); ctx.rect(x, y, w - 2, h - 2); stroke(ctx, 2.5, '#8a6a20');
        ctx.strokeStyle = '#b08a30'; ctx.lineWidth = 1.5; for (let yy = y + 6; yy < y + h; yy += 6) { ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.lineTo(x + w - 4, yy); ctx.stroke(); }
      }
      ctx.fillStyle = body; ctx.fillRect(p(0.05), H - p(0.95), W - p(0.1), p(0.45)); ctx.beginPath(); ctx.rect(p(0.05), H - p(0.95), W - p(0.1), p(0.45)); stroke(ctx, 3);
      ctx.fillStyle = stripe; ctx.fillRect(p(0.05), H - p(0.75), W - p(0.1), p(0.08));
      ctx.fillStyle = '#ff3b30'; for (const x of [0.2, wM - 0.2]) { ctx.beginPath(); ctx.arc(p(x), H - p(0.7), p(0.07), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#1d1530'; for (const x of [0.05, wM - 0.5]) { rr(ctx, p(x), H - p(0.5), p(0.45), p(0.5), 8); ctx.fill(); }
      break;
    }
    case 'oxcart': {
      // carreta chiquitana vista desde atrás: ruedas grandes y toldo
      ctx.fillStyle = '#e8d9b0';
      ctx.beginPath(); ctx.moveTo(p(0.15), p(1.3)); ctx.quadraticCurveTo(W / 2, -p(0.2), W - p(0.15), p(1.3)); ctx.closePath(); ctx.fill(); stroke(ctx, 4);
      ctx.strokeStyle = '#c9b88a'; ctx.lineWidth = 2;
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(p(0.15) + i * (W - p(0.3)) / 5, p(1.3)); ctx.quadraticCurveTo(W / 2, p(0.2), W / 2, p(0.15)); ctx.stroke(); }
      ctx.fillStyle = '#3d2b1f'; ellipse(ctx, W / 2, p(1.15), p(0.5), p(0.3)); ctx.fill();
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.15), body, shade(body, -0.25)]);
      ctx.fillRect(p(0.15), p(1.3), W - p(0.3), p(0.6)); ctx.beginPath(); ctx.rect(p(0.15), p(1.3), W - p(0.3), p(0.6)); stroke(ctx, 3);
      ctx.strokeStyle = stripe; ctx.lineWidth = 2; for (let y = p(1.45); y < p(1.9); y += p(0.15)) { ctx.beginPath(); ctx.moveTo(p(0.15), y); ctx.lineTo(W - p(0.15), y); ctx.stroke(); }
      for (const x of [0.08, wM - 0.08]) {
        ctx.fillStyle = '#5d3a1a'; ctx.beginPath(); ctx.ellipse(p(x), H - p(0.55), p(0.12), p(0.55), 0, 0, Math.PI * 2); ctx.fill(); stroke(ctx, 2.5);
      }
      ctx.fillStyle = '#5d3a1a'; ctx.fillRect(W / 2 - p(0.05), p(1.9), p(0.1), p(0.6));
      break;
    }
    default:
      break;
  }
  return c;
}

/** Corte lateral repetible para extruir vehículos largos en profundidad */
export function vehicleSlice(spec, size, ppu) {
  const block = size === 'block';
  const wM = block ? 2.2 : 2.0, hM = block ? 2.5 : 1.55;
  const W = wM * ppu, H = hM * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const v = spec.vehicle;
  const body = spec.body;
  const woody = v === 'oxcart' || v === 'boatcart' || v === 'logtruck' || v === 'tractor';
  const topCol = v === 'logtruck' ? '#c49060' : v === 'tractor' ? '#f2d07a' : v === 'oxcart' ? '#e8d9b0' : v === 'wagon' ? spec.stripe : shade(body, 0.35);
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(body, 0.1), body, shade(body, -0.3)]);
  rr(ctx, 0, 0, W, H, p(0.2)); ctx.fill();
  ctx.fillStyle = topCol; rr(ctx, p(0.06), 0, W - p(0.12), p(0.32), p(0.12)); ctx.fill();
  if (v === 'micro' || v === 'trufi' || v === 'taxi' || v === 'pickup' || v === 'jeep4x4' || v === 'truck') {
    ctx.fillStyle = '#2b4a6f'; ctx.fillRect(0, p(block ? 0.6 : 0.3), W, p(block ? 0.7 : 0.35));
    ctx.fillStyle = spec.stripe; ctx.fillRect(0, p(block ? 1.55 : 0.8), W, p(0.16));
    if (spec.stripe2) { ctx.fillStyle = spec.stripe2; ctx.fillRect(0, p(1.75), W, p(0.1)); }
  }
  if (woody) {
    ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 3;
    for (let y = p(0.45); y < H - p(0.3); y += p(0.3)) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(20,10,30,0.35)'; ctx.fillRect(0, H - p(0.4), W, p(0.4));
  ctx.lineWidth = 3; ctx.strokeStyle = OL; rr(ctx, 1.5, 1.5, W - 3, H - 3, p(0.2)); ctx.stroke();
  return c;
}

export function rampSlice(color, ppu) {
  const W = 2.2 * ppu, H = 1 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [shade(color, -0.05), color, shade(color, -0.35)]);
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = shade(color, 0.35); ctx.fillRect(p(0.08), 0, W - p(0.16), p(0.1));
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 0, p(0.12), H); ctx.fillRect(W - p(0.12), 0, p(0.12), H);
  ctx.fillStyle = 'rgba(20,10,40,0.6)'; ctx.fillRect(0, 0, 2, H); ctx.fillRect(W - 2, 0, 2, H);
  return c;
}

// ======================================================================= ARCO DE BIENVENIDA
export function gateArt(gate, ppu) {
  const W = 20 * ppu, H = 10 * ppu;
  const c = makeCanvas(W, H); const ctx = c.getContext('2d'); const p = (m) => m * ppu;
  const st = gate.style;
  const pillar = { scz: '#f4f1e8', wood: '#8a5a3c', salt: '#f4f6f8', stone: '#9c8f80', colonial: '#f7f4ec', mission: '#8a5a2b' }[st];
  for (const x of [1.2, 18.8]) {
    ctx.fillStyle = lin(ctx, p(x - 0.9), 0, p(x + 0.9), 0, [shade(pillar, 0.1), shade(pillar, -0.25)]);
    ctx.fillRect(p(x - 0.9), p(2.4), p(1.8), H - p(2.4)); ctx.beginPath(); ctx.rect(p(x - 0.9), p(2.4), p(1.8), H - p(2.4)); stroke(ctx, 3);
    if (st === 'stone') {
      // escalonado andino (chakana) como motivo decorativo
      ctx.fillStyle = '#c0502b';
      for (let k = 0; k < 3; k++) ctx.fillRect(p(x - 0.6 + k * 0.2), p(4 + k * 0.3), p(1.2 - k * 0.4), p(0.3));
    }
    if (st === 'mission') {
      ctx.strokeStyle = '#5e3622'; ctx.lineWidth = 4;
      for (let y = p(2.6); y < H; y += p(0.6)) { ctx.beginPath(); ctx.moveTo(p(x - 0.9), y); ctx.lineTo(p(x + 0.9), y + p(0.3)); ctx.stroke(); }
    }
    if (st === 'salt') { ctx.strokeStyle = '#cfd9e4'; ctx.lineWidth = 2; for (let y = p(2.6); y < H; y += p(0.5)) { ctx.beginPath(); ctx.moveTo(p(x - 0.9), y); ctx.lineTo(p(x + 0.9), y); ctx.stroke(); } }
  }
  // tablero superior
  const board = { scz: '#1f8a3e', wood: '#a87440', salt: '#1d4ed8', stone: '#7a3a22', colonial: '#c0502b', mission: '#c0732e' }[st];
  ctx.fillStyle = lin(ctx, 0, p(0.6), 0, p(2.8), [shade(board, 0.15), shade(board, -0.2)]);
  rr(ctx, 0, p(0.6), W, p(2.2), p(0.4)); ctx.fill(); stroke(ctx, 5);
  if (st === 'scz') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, p(1.3), W, p(0.8)); }
  if (st === 'colonial' || st === 'scz') {
    ctx.fillStyle = '#c0502b';
    ctx.beginPath(); ctx.moveTo(-p(0.3), p(0.7)); ctx.lineTo(p(0.6), 0); ctx.lineTo(W - p(0.6), 0); ctx.lineTo(W + p(0.3), p(0.7)); ctx.closePath(); ctx.fill(); stroke(ctx, 3);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(p(0.6), p(2.45), W - p(1.2), p(0.3)); ctx.clip(); aguayo(ctx, p(0.6), p(2.45), W - p(1.2), p(0.3)); ctx.restore();
  label(ctx, 'BIENVENIDOS A', W / 2, p(1.05), p(0.5), st === 'scz' ? '#1f8a3e' : '#ffffff', st === 'scz' ? '#ffffff' : OL);
  label(ctx, gate.text, W / 2, p(1.85), p(0.95), st === 'scz' ? '#1f8a3e' : '#ffe066', st === 'scz' ? '#ffffff' : OL);
  // banderas boliviana y departamental
  for (const [x, cols] of [[2.6, ['#d52b1e', '#f9e300', '#007934']], [17.4, st === 'scz' ? ['#1f8a3e', '#ffffff', '#1f8a3e'] : ['#d52b1e', '#f9e300', '#007934']]]) {
    ctx.fillStyle = '#d0d4dc'; ctx.fillRect(p(x), 0, p(0.08), p(0.7));
    cols.forEach((col, k) => { ctx.fillStyle = col; ctx.fillRect(p(x + 0.08), -p(0.0) + k * p(0.2), p(1), p(0.2)); });
  }
  return c;
}

// ======================================================================= HOJA COLECCIONABLE
/** Hoja de coca ilustrada (8 fotogramas de giro) — reemplaza a las monedas */
export function leafFrames(size = 72, frames = 8) {
  const c = makeCanvas(size * frames, size);
  const ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const sx = Math.cos((f / frames) * Math.PI * 2);
    const w = Math.max(0.12, Math.abs(sx));
    const cx = f * size + size / 2, cy = size / 2;
    ctx.save();
    glow(ctx, cx, cy, size * 0.48, 'rgba(180,255,120,1)', 0.35);
    ctx.translate(cx, cy);
    ctx.rotate(-0.5);
    ctx.scale(w, 1);
    const L = size * 0.42, Wd = size * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, -L);
    ctx.bezierCurveTo(Wd * 1.4, -L * 0.45, Wd * 1.3, L * 0.5, 0, L);
    ctx.bezierCurveTo(-Wd * 1.3, L * 0.5, -Wd * 1.4, -L * 0.45, 0, -L);
    ctx.closePath();
    ctx.fillStyle = sx > 0 ? rad(ctx, -Wd * 0.4, -L * 0.3, 2, L, ['#b6f07a', '#5fbf3a', '#2f8a24']) : rad(ctx, Wd * 0.3, -L * 0.3, 2, L, ['#9fd86a', '#4fa82f', '#246f1c']);
    ctx.fill();
    ctx.lineWidth = 3 / Math.max(0.4, w); ctx.strokeStyle = '#1f4f16'; ctx.stroke();
    ctx.strokeStyle = 'rgba(30,80,20,0.85)'; ctx.lineWidth = 2 / Math.max(0.4, w);
    ctx.beginPath(); ctx.moveTo(0, -L * 0.9); ctx.lineTo(0, L * 0.95); ctx.stroke();
    // líneas paralelas características de la hoja de coca
    ctx.strokeStyle = 'rgba(230,255,200,0.6)'; ctx.lineWidth = 1.3 / Math.max(0.4, w);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * Wd * 0.35, -L * 0.7); ctx.quadraticCurveTo(s * Wd * 0.55, 0, s * Wd * 0.35, L * 0.7); ctx.stroke(); }
    ctx.fillStyle = '#7a5530'; ctx.fillRect(-1.5, L * 0.9, 3, L * 0.18);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.1 * w, cy - size * 0.18, size * 0.07 * w, size * 0.04, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  return c;
}

// ======================================================================= POTENCIADORES
export function powerUpArt(id, size = 128) {
  const c = makeCanvas(size, size); const ctx = c.getContext('2d');
  const cx = size / 2, cy = size / 2, r = size * 0.44;
  const col = { magnet: '#4caf50', shield: '#3fa9ff', boots: '#ff7a1a', turbo: '#ffb000', multiplier: '#b36bff' }[id];
  glow(ctx, cx, cy, r * 1.15, col, 0.6);
  ctx.fillStyle = rad(ctx, cx - r * 0.3, cy - r * 0.35, 4, r, ['rgba(255,255,255,0.95)', shade(col, 0.35), shade(col, -0.35)]);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.35; aguayo(ctx, cx - r, cy + r * 0.55, r * 2, r * 0.35); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy);
  const s = r / 50; ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const out = (w = 6) => { ctx.lineWidth = w; ctx.strokeStyle = OL; ctx.stroke(); };
  const leaf = (x, y, k, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.bezierCurveTo(8, -5, 8, 6, 0, 12); ctx.bezierCurveTo(-8, 6, -8, -5, 0, -12); ctx.closePath();
    ctx.fillStyle = '#6fd04a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OL; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 11); ctx.strokeStyle = '#2f7a24'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  };
  if (id === 'magnet') {
    ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(-20, 4); ctx.arc(0, 4, 20, Math.PI, 0, true); ctx.lineTo(20, -18); ctx.lineTo(9, -18); ctx.lineTo(9, 4); ctx.arc(0, 4, 9, 0, Math.PI); ctx.lineTo(-9, -18); ctx.closePath();
    out(); ctx.fillStyle = '#e63946'; ctx.fill();
    ctx.fillStyle = '#e9edf5'; ctx.fillRect(-20, -26, 11, 9); ctx.fillRect(9, -26, 11, 9);
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.strokeRect(-20, -26, 11, 9); ctx.strokeRect(9, -26, 11, 9);
    leaf(-24, -34, 0.9, -0.5); leaf(24, -34, 0.9, 0.5); leaf(0, -36, 0.8, 0);
  } else if (id === 'shield') {
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(18, -20, 24, -20); ctx.quadraticCurveTo(24, 14, 0, 28); ctx.quadraticCurveTo(-24, 14, -24, -20); ctx.quadraticCurveTo(-18, -20, 0, -28); ctx.closePath();
    out(); ctx.fillStyle = '#e9f4ff'; ctx.fill();
    ctx.save(); ctx.clip(); aguayo(ctx, -24, -6, 48, 14); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(18, -20, 24, -20); ctx.quadraticCurveTo(24, 14, 0, 28); ctx.quadraticCurveTo(-24, 14, -24, -20); ctx.quadraticCurveTo(-18, -20, 0, -28); out(4);
  } else if (id === 'boots') {
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(0, -22); ctx.lineTo(2, 2); ctx.quadraticCurveTo(22, 4, 24, 14); ctx.lineTo(24, 20); ctx.lineTo(-18, 20); ctx.closePath();
    out(); ctx.fillStyle = '#ff7a1a'; ctx.fill();
    ctx.save(); ctx.clip(); aguayo(ctx, -18, -14, 22, 10); ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-18, 14, 42, 6);
    ctx.beginPath(); ctx.moveTo(-18, -14); ctx.quadraticCurveTo(-34, -24, -36, -6); ctx.quadraticCurveTo(-30, -10, -26, -2); ctx.quadraticCurveTo(-24, -8, -18, -4); ctx.closePath();
    ctx.lineWidth = 4; ctx.strokeStyle = OL; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (id === 'turbo') {
    // bebida frutal tropical ficticia (diseño original, sin marcas)
    ctx.beginPath(); ctx.moveTo(-14, -18); ctx.lineTo(14, -18); ctx.lineTo(10, 26); ctx.lineTo(-10, 26); ctx.closePath();
    out(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = lin(ctx, 0, -12, 0, 26, ['#ffd23f', '#ff7a1a', '#e63946']); ctx.fillRect(-16, -10, 32, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (const [x, y] of [[-5, 4], [4, 12], [-2, 18]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#2a9d8f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(12, -34); ctx.lineTo(20, -36); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(-12, -18, 9, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 4; ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(-12 + Math.cos(a) * 7, -18 + Math.sin(a) * 7); ctx.stroke(); }
  } else {
    ctx.font = '900 34px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.strokeText('x2', 0, 2);
    ctx.fillStyle = '#ffe066'; ctx.fillText('x2', 0, 2);
    leaf(22, -22, 0.8, 0.6);
  }
  ctx.restore();
  return c;
}

/** Partículas extra: pétalo, gota de lluvia y salpicadura */
export function extraParticles() {
  const out = {};
  let c = makeCanvas(20, 14); let ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(10, 7, 9, 5, 0.3, 0, Math.PI * 2); ctx.fill();
  out.p_petal = c;
  c = makeCanvas(4, 40); ctx = c.getContext('2d');
  ctx.fillStyle = lin(ctx, 0, 0, 0, 40, ['rgba(200,225,255,0)', 'rgba(220,235,255,0.9)']); ctx.fillRect(0, 0, 4, 40);
  out.p_rain = c;
  c = makeCanvas(16, 16); ctx = c.getContext('2d');
  ctx.fillStyle = rad(ctx, 8, 8, 0, 8, ['rgba(230,245,255,1)', 'rgba(160,200,240,0)']); ctx.beginPath(); ctx.arc(8, 8, 8, 0, Math.PI * 2); ctx.fill();
  out.p_drop = c;
  return out;
}
