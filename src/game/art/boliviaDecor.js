// Ambientación de cada región: adornos colgantes sobre la calle y detalles del suelo.
import { makeCanvas, rng, lin, shade, ellipse } from './canvas.js';
import { glow } from './boliviaScenery.js';

const OL = '#231733';

/** Adorno que cruza la calle por encima (14 m de ancho × 3 m de alto) */
export function spanArt(style, ppu) {
  const W = 14 * ppu, H = 3 * ppu;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const p = (m) => m * ppu;
  const r = rng(style.length * 17);
  // cuerda con curva colgante
  const rope = (y0, sag, col = '#3d3d44', w = 2) => {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0); ctx.stroke();
  };
  const at = (x, y0, sag) => { const t = x / W; return (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0; };
  const flags = (y0, sag, cols, size = 0.38, triangle = true) => {
    rope(y0, sag);
    let k = 0;
    for (let x = p(0.3); x < W - p(0.2); x += p(size * 1.4)) {
      const y = at(x, y0, sag);
      ctx.fillStyle = cols[k++ % cols.length];
      ctx.beginPath();
      if (triangle) { ctx.moveTo(x - p(size / 2), y); ctx.lineTo(x + p(size / 2), y); ctx.lineTo(x, y + p(size * 1.1)); }
      else { ctx.rect(x - p(size / 2), y, p(size), p(size * 0.8)); }
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
    }
  };
  switch (style) {
    case 'bunting_scz':
      // banderines verdes y blancos del carnaval cruceño
      flags(p(0.4), p(0.5), ['#1f8a3e', '#ffffff']);
      flags(p(1.4), p(0.4), ['#1f8a3e', '#ffffff', '#ffd23f'], 0.32);
      break;
    case 'bunting_cbba':
      // papel picado de colores para la feria
      flags(p(0.4), p(0.45), ['#e63946', '#ffd23f', '#2a9d8f', '#ff7a1a', '#7a5cff', '#ff3d7f'], 0.45, false);
      flags(p(1.5), p(0.35), ['#2a9d8f', '#ffd23f', '#e63946'], 0.35);
      break;
    case 'flags_potosi':
      flags(p(0.6), p(0.5), ['#d52b1e', '#f9e300', '#007934'], 0.42, false);
      break;
    case 'lights_sucre': {
      // guirnalda de focos cálidos entre balcones
      for (const [y0, sag] of [[p(0.4), p(0.55)], [p(1.3), p(0.45)]]) {
        rope(y0, sag, '#2b2238', 2);
        for (let x = p(0.4); x < W; x += p(0.7)) {
          const y = at(x, y0, sag);
          glow(ctx, x, y + p(0.12), p(0.35), 'rgba(255,214,120,1)', 0.55);
          ctx.fillStyle = '#ffe9a8'; ellipse(ctx, x, y + p(0.12), p(0.07), p(0.1)); ctx.fill();
        }
      }
      break;
    }
    case 'teleferico_lp': {
      // cables del teleférico cruzando el cielo con una cabina
      ctx.strokeStyle = '#1d1d24'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, p(0.3)); ctx.lineTo(W, p(1.1)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p(0.55)); ctx.lineTo(W, p(1.35)); ctx.stroke();
      const cx = W * (0.3 + r() * 0.4), cy = p(0.3) + (cx / W) * p(0.8);
      const col = ['#e63946', '#ffd23f', '#2ec27e', '#3fa9ff'][Math.floor(r() * 4)];
      ctx.strokeStyle = '#1d1d24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + p(0.6)); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(cx - p(0.55), cy + p(0.6), p(1.1), p(1), 10); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.stroke();
      ctx.fillStyle = lin(ctx, 0, cy + p(0.7), 0, cy + p(1.1), ['#d8f2ff', '#5f9fd6']); ctx.fillRect(cx - p(0.45), cy + p(0.72), p(0.9), p(0.4));
      // tendido eléctrico típico
      ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, p(1.8 + k * 0.18)); ctx.quadraticCurveTo(W / 2, p(2.4 + k * 0.18), W, p(1.7 + k * 0.18)); ctx.stroke(); }
      break;
    }
    case 'vines_amazon': {
      // rama gruesa con lianas y flores colgando
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = p(0.22); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, p(0.3)); ctx.quadraticCurveTo(W / 2, p(0.9), W, p(0.2)); ctx.stroke();
      for (let x = p(0.5); x < W; x += p(0.45 + r() * 0.5)) {
        const y = at(x, p(0.3), p(0.3));
        const len = p(0.6 + r() * 1.8);
        ctx.strokeStyle = r() < 0.5 ? '#2f8f46' : '#3fae5a'; ctx.lineWidth = p(0.05);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + p(0.1), y + len / 2, x - p(0.05), y + len); ctx.stroke();
        ctx.fillStyle = '#4cc764'; ellipse(ctx, x - p(0.05), y + len, p(0.1), p(0.14)); ctx.fill();
        if (r() < 0.25) { ctx.fillStyle = ['#ff5c8a', '#ffd23f', '#ff8c42'][Math.floor(r() * 3)]; ctx.beginPath(); ctx.arc(x, y + len * 0.6, p(0.08), 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.fillStyle = '#3fbf6e';
      for (let x = 0; x < W; x += p(0.3)) { ctx.beginPath(); ctx.ellipse(x, at(x, p(0.3), p(0.3)) - p(0.08), p(0.22), p(0.1), r(), 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'garland_tarija': {
      // guirnalda de hojas de parra y racimos de uva
      rope(p(0.4), p(0.55), '#6b4a2b', 3);
      for (let x = p(0.2); x < W; x += p(0.32)) {
        const y = at(x, p(0.4), p(0.55));
        ctx.fillStyle = r() < 0.5 ? '#5fae4d' : '#4c9a3e';
        ctx.beginPath(); ctx.arc(x, y + p(0.08), p(0.17), 0, Math.PI * 2); ctx.fill();
        if (r() < 0.3) { ctx.fillStyle = '#6a2c7a'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (k % 2) * p(0.07) - p(0.03), y + p(0.25) + Math.floor(k / 2) * p(0.07), p(0.045), 0, Math.PI * 2); ctx.fill(); } }
      }
      break;
    }
    case 'flowers_chiq': {
      // guirnalda de flores de papel de fiesta patronal
      rope(p(0.5), p(0.5), '#7a4a2b', 2);
      let k = 0;
      for (let x = p(0.35); x < W; x += p(0.55)) {
        const y = at(x, p(0.5), p(0.5));
        const col = ['#ff6fae', '#ffd23f', '#ffffff', '#ff8c42', '#9b6bff'][k++ % 5];
        for (let a = 0; a < 5; a++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + Math.cos(a * 1.26) * p(0.09), y + p(0.15) + Math.sin(a * 1.26) * p(0.09), p(0.08), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x, y + p(0.15), p(0.05), 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'rope_titicaca': {
      // cuerda con boyas y redes del muelle
      rope(p(0.6), p(0.4), '#d9c39a', 3);
      let k = 0;
      for (let x = p(0.6); x < W; x += p(0.9)) {
        const y = at(x, p(0.6), p(0.4));
        ctx.fillStyle = ['#ff7a1a', '#ffd23f', '#e63946'][k++ % 3];
        ctx.beginPath(); ctx.arc(x, y + p(0.15), p(0.14), 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.stroke();
      }
      break;
    }
    default:
      break;
  }
  return c;
}

/** Detalles pequeños del suelo junto a la carretera */
export function detailArt(kind, seed, ppu) {
  const r = rng(seed * 41 + kind.length);
  const W = 1.6 * ppu, H = 0.9 * ppu;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const p = (m) => m * ppu;
  const tuft = (x, cols, h = 0.5) => {
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      const a = -Math.PI / 2 + (i - 4) * 0.18;
      ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x + Math.cos(a) * p(0.15), H - p(h * 0.5), x + Math.cos(a) * p(0.3), H - p(h * (0.7 + r() * 0.3))); ctx.stroke();
    }
  };
  switch (kind) {
    case 'grass': tuft(W * 0.3, ['#3f9a4c', '#5fbf5a', '#2f7a3c']); tuft(W * 0.7, ['#4caf50', '#7cc35f'], 0.4); break;
    case 'dry_grass': tuft(W * 0.35, ['#c9a24a', '#a8862f', '#d9b866'], 0.55); tuft(W * 0.7, ['#b8963e', '#d9c27a'], 0.4); break;
    case 'flowers':
      tuft(W * 0.5, ['#3f9a4c', '#5fbf5a'], 0.35);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#ff6fae', '#ffd23f', '#ffffff', '#ff8c42', '#b48cff'][Math.floor(r() * 5)]; ctx.beginPath(); ctx.arc(p(0.3) + r() * p(1), H - p(0.2) - r() * p(0.3), p(0.06), 0, Math.PI * 2); ctx.fill(); }
      break;
    case 'stones':
      for (let i = 0; i < 4; i++) { const x = p(0.25) + i * p(0.35); ctx.fillStyle = lin(ctx, x - p(0.15), 0, x + p(0.15), 0, ['#b5a99a', '#7f7364']); ellipse(ctx, x, H - p(0.1), p(0.14 + r() * 0.08), p(0.09 + r() * 0.06)); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = OL; ctx.stroke(); }
      break;
    case 'salt':
      for (let i = 0; i < 6; i++) {
        const x = p(0.2) + r() * p(1.2), h = p(0.12 + r() * 0.2);
        ctx.fillStyle = lin(ctx, x - p(0.08), 0, x + p(0.08), 0, ['#ffffff', '#c9d7e6']);
        ctx.beginPath(); ctx.moveTo(x - p(0.08), H); ctx.lineTo(x, H - h); ctx.lineTo(x + p(0.08), H); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = '#8aa2c2'; ctx.stroke();
      }
      break;
    case 'red_earth':
      ctx.fillStyle = 'rgba(150,60,30,0.55)'; ellipse(ctx, W / 2, H - p(0.08), p(0.6), p(0.08)); ctx.fill();
      tuft(W * 0.4, ['#a9b84a', '#8fa040'], 0.35);
      break;
    case 'puddle':
      ctx.fillStyle = 'rgba(70,110,160,0.6)'; ellipse(ctx, W / 2, H - p(0.1), p(0.6), p(0.1)); ctx.fill();
      ctx.fillStyle = 'rgba(220,240,255,0.6)'; ellipse(ctx, W / 2 - p(0.2), H - p(0.12), p(0.15), p(0.03)); ctx.fill();
      break;
    case 'reeds':
      for (let i = 0; i < 10; i++) { ctx.strokeStyle = r() < 0.5 ? '#9fb34a' : '#c9b458'; ctx.lineWidth = 2; const x = p(0.2) + r() * p(1.2); ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + (r() - 0.5) * p(0.2), H - p(0.4 + r() * 0.4)); ctx.stroke(); }
      break;
    case 'cobble_edge':
      for (let i = 0; i < 5; i++) { ctx.fillStyle = shade('#b8aea2', (r() - 0.5) * 0.2); ctx.fillRect(p(0.1) + i * p(0.3), H - p(0.14), p(0.26), p(0.12)); }
      tuft(W * 0.5, ['#5fae4d'], 0.25);
      break;
    case 'trash_bin':
      ctx.fillStyle = '#2a9d8f'; ctx.fillRect(W / 2 - p(0.2), H - p(0.75), p(0.4), p(0.75)); ctx.lineWidth = 2; ctx.strokeStyle = OL; ctx.strokeRect(W / 2 - p(0.2), H - p(0.75), p(0.4), p(0.75));
      ctx.fillStyle = '#1f7a6f'; ctx.fillRect(W / 2 - p(0.24), H - p(0.82), p(0.48), p(0.1));
      break;
    default:
      tuft(W / 2, ['#3f9a4c']);
  }
  return c;
}
