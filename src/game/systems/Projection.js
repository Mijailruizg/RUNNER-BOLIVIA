import { CAM_H, CAM_DIST } from '../config/constants.js';

/**
 * Proyección en perspectiva 2.5D: convierte coordenadas del mundo
 * (x lateral, y altura, z profundidad relativa al jugador) a pantalla.
 * `curve` y `hill` curvan visualmente la carretera a lo lejos (curvas y
 * pendientes) sin modificar los carriles ni las colisiones junto al jugador.
 */
export class Projection {
  constructor() {
    this.camX = 0;
    this.camH = CAM_H;
    this.curve = 0;
    this.hill = 0;
    this.resize(1280, 720);
  }

  resize(w, h) {
    this.w = w;
    this.h = h;
    this.cx = w / 2;
    this.F = Math.min(h * 0.66, w * 0.92);
    const feetY = h * 0.84;
    this.horizonY = Math.max(h * 0.18, feetY - (CAM_H * this.F) / CAM_DIST);
  }

  scale(z) {
    const dz = z + CAM_DIST;
    return dz > 0.05 ? this.F / dz : 0;
  }

  project(x, y, z, out) {
    const dz = z + CAM_DIST;
    const s = dz > 0.05 ? this.F / dz : 0;
    const zz = z > 0 ? z * z : 0;
    out.s = s;
    out.x = this.cx + (x - this.camX + this.curve * zz) * s;
    out.y = this.horizonY + (this.camH - y - this.hill * zz) * s;
    return out;
  }
}

export function depthFor(z) {
  return 20000 - z * 100;
}
