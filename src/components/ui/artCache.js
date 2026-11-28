// Convierte el arte procedural del juego en imágenes para la interfaz Vue
import { leafFrames, powerUpArt } from '../../game/art/boliviaObjects.js';
import { backgroundLayers } from '../../game/art/boliviaScenery.js';
import { MAPS } from '../../game/config/maps.js';
import { POWERUPS } from '../../game/config/constants.js';

const cache = {};

/** Icono de hoja de coca (la moneda del juego) */
export function coinUrl() {
  if (!cache.coin) {
    const sheet = leafFrames(72, 8);
    const c = document.createElement('canvas');
    c.width = 72; c.height = 72;
    c.getContext('2d').drawImage(sheet, 0, 0, 72, 72, 0, 0, 72, 72);
    cache.coin = c.toDataURL();
  }
  return cache.coin;
}

/** Ruta pública de una imagen de objeto (respeta la base de Vite) */
export function itemUrl(path) {
  return import.meta.env.BASE_URL + path;
}

export function powerUrl(id) {
  if (POWERUPS[id] && POWERUPS[id].img) return itemUrl(POWERUPS[id].img);
  const k = 'pw_' + id;
  if (!cache[k]) cache[k] = powerUpArt(id, 128).toDataURL();
  return cache[k];
}

/** Ilustración de un mapa: cielo, capas de fondo y carretera con sus colores */
export function mapThumb(i) {
  const k = 'map_' + i;
  if (cache[k]) return cache[k];
  const m = MAPS[i];
  const W = 480, H = 210;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const hz = H * 0.58;
  const g = ctx.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, m.sky[0]); g.addColorStop(0.6, m.sky[1]); g.addColorStop(1, m.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 2);
  ctx.fillStyle = m.sun.color; ctx.beginPath(); ctx.arc(W * m.sun.x, hz * m.sun.y, 16, 0, Math.PI * 2); ctx.fill();
  const L = backgroundLayers(m);
  ctx.drawImage(L.clouds, 0, 0, 1024, 200, 0, 4, W, 80);
  ctx.drawImage(L.far, 0, 0, 1024, 300, -60, hz - 120, W + 120, 122);
  ctx.drawImage(L.mid, 0, 0, 1024, 260, -40, hz - 100, W + 80, 102);
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  ctx.fillStyle = hex(m.road.ground); ctx.fillRect(0, hz, W, H - hz);
  ctx.fillStyle = hex(m.road.side);
  ctx.beginPath(); ctx.moveTo(W / 2 - 22, hz); ctx.lineTo(W / 2 + 22, hz); ctx.lineTo(W * 0.95, H); ctx.lineTo(W * 0.05, H); ctx.fill();
  ctx.fillStyle = hex(m.road.a);
  ctx.beginPath(); ctx.moveTo(W / 2 - 14, hz); ctx.lineTo(W / 2 + 14, hz); ctx.lineTo(W * 0.82, H); ctx.lineTo(W * 0.18, H); ctx.fill();
  ctx.strokeStyle = hex(m.road.line); ctx.lineWidth = 3; ctx.setLineDash([12, 12]);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + s * 5, hz); ctx.lineTo(W / 2 + s * W * 0.11, H); ctx.stroke(); }
  cache[k] = c.toDataURL('image/jpeg', 0.85);
  return cache[k];
}
