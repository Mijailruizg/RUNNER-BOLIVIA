import { LANE_W, ROAD_HALF, Z_FAR, FOG_START, CAM_DIST } from '../config/constants.js';
import { MAPS, mapIndexAt, SEGMENT_LENGTH } from '../config/maps.js';
import { lerpColor } from '../art/canvas.js';

const BLEND = 40; // metros de transición de color entre regiones

const GAP_COLORS = {
  flood: { pit: 0x7a6440, wall: 0x5a4a30, edge: 0xc9b07a },
  river: { pit: 0x2f8fa0, wall: 0x6b4a2b, edge: 0x7a5a38 }
};

/** Carretera en perspectiva: estilos por región, huecos, charcos, puentes y niebla */
export class RoadRenderer {
  constructor(scene, proj) {
    this.scene = scene;
    this.proj = proj;
    this.g = scene.add.graphics().setDepth(-500);
    this.pa = { x: 0, y: 0, s: 0 };
    this.pb = { x: 0, y: 0, s: 0 };
    this.step = 2;
    this.weatherAt = () => ({ rain: false, wet: false });
  }

  roadOf(az) {
    const m = MAPS[mapIndexAt(az)];
    return m.wetRoad && this.weatherAt(az).wet ? { ...m.road, ...m.wetRoad } : m.road;
  }

  color(az, key, z) {
    const idx = mapIndexAt(az);
    let c = this.roadOf(az)[key];
    const into = az - Math.floor(az / SEGMENT_LENGTH) * SEGMENT_LENGTH;
    if (az > SEGMENT_LENGTH && into < BLEND) c = lerpColor(this.roadOf(az - BLEND)[key], c, into / BLEND);
    if (this.weatherAt(az).rain) c = lerpColor(c, 0x30364a, 0.18);
    const f = Math.min(1, Math.max(0, (z - FOG_START) / (Z_FAR - FOG_START)));
    if (f > 0) c = lerpColor(c, MAPS[idx].fog, f * 0.85);
    return c;
  }

  quad(color, x0, x1, za, zb, alpha = 1, clamp = false) {
    const P = this.proj, a = this.pa, b = this.pb, g = this.g;
    P.project(x0, 0, za, a);
    P.project(x0, 0, zb, b);
    let ax0 = a.x, bx0 = b.x;
    const ay = a.y, by = b.y;
    P.project(x1, 0, za, a);
    P.project(x1, 0, zb, b);
    if (clamp) {
      // el suelo es de un solo color: se recorta a la pantalla para no usar
      // coordenadas enormes, que los celulares dibujan mal (todo de un color)
      const lo = -P.w * 0.5, hi = P.w * 1.5;
      ax0 = Math.max(lo, ax0); bx0 = Math.max(lo, bx0);
      a.x = Math.min(hi, a.x); b.x = Math.min(hi, b.x);
    }
    g.fillStyle(color, alpha);
    g.beginPath();
    g.moveTo(ax0, ay);
    g.lineTo(a.x, ay);
    g.lineTo(b.x, b.y);
    g.lineTo(bx0, by);
    g.closePath();
    g.fillPath();
  }

  draw(distance, gaps, decals) {
    const g = this.g;
    g.clear();
    const P = this.proj;
    // base hasta el horizonte (cubre pendientes descendentes)
    const baseCol = lerpColor(this.color(distance + Z_FAR, 'ground', Z_FAR), MAPS[mapIndexAt(distance + Z_FAR)].fog, 0.6);
    g.fillStyle(baseCol, 1);
    g.fillRect(0, P.horizonY - 2, P.w, P.h - P.horizonY + 2);

    // franja más cercana: solo lo necesario para cubrir hasta el borde inferior de la pantalla
    const sBottom = Math.max(1, (P.h - P.horizonY) / Math.max(0.5, P.camH));
    const near = Math.max(-CAM_DIST + 0.35, P.F / (sBottom * 1.2) - CAM_DIST);
    const step = this.step;
    const startAz = Math.floor((distance + near) / step) * step;
    const endAz = Math.floor((distance + Z_FAR) / step) * step;
    for (let az = endAz; az >= startAz; az -= step) {
      let za = az - distance;
      const zb = za + step;
      if (zb <= near) continue;
      if (za < near) za = near;
      const zm = (za + zb) / 2;
      const tile = Math.floor(az / step) & 1;
      const map = MAPS[mapIndexAt(az)];
      const style = map.road.style;
      const walk = map.sidewalk || 2;
      this.quad(this.color(az, 'ground', zm), -90, 90, za, zb, 1, true);
      const side = this.color(az, tile ? 'side' : 'side2', zm);
      this.quad(side, -ROAD_HALF - walk, -ROAD_HALF, za, zb);
      this.quad(side, ROAD_HALF, ROAD_HALF + walk, za, zb);
      const curb = this.color(az, 'curb', zm);
      this.quad(curb, -ROAD_HALF - 0.35, -ROAD_HALF, za, zb);
      this.quad(curb, ROAD_HALF, ROAD_HALF + 0.35, za, zb);
      const band = Math.floor(az / 4) & 1;
      this.quad(this.color(az, band ? 'a' : 'b', zm), -ROAD_HALF, ROAD_HALF, za, zb);

      // texturas de calzada según el estilo de la región (solo de cerca para ahorrar CPU)
      if (zm < 70) {
        if (style === 'cobble' || style === 'stone') {
          const dark = this.color(az, 'b', zm);
          const light = this.color(az, 'line', zm);
          const off = (Math.floor(az / step) & 1) * 0.6;
          for (let x = -ROAD_HALF + off; x < ROAD_HALF - 0.2; x += 1.2) this.quad(lerpColor(dark, light, 0.25), x, x + 0.55, za, za + step * 0.45);
        } else if (style === 'planks') {
          this.quad(this.color(az, 'line', zm), -ROAD_HALF, ROAD_HALF, za, za + 0.12);
        } else if (style === 'salt') {
          // patrón hexagonal aproximado del salar
          const line = this.color(az, 'edge', zm);
          const a = this.pa, b = this.pb;
          g.lineStyle(Math.max(1, P.scale(zm) * 0.03), line, 0.55);
          g.beginPath();
          for (let x = -14; x <= 14; x += 1.4) {
            const zz = za + ((Math.round(x / 1.4) & 1) ? 0.5 : 0);
            P.project(x, 0, Math.max(near, zz), a);
            if (x === -14) g.moveTo(a.x, a.y); else g.lineTo(a.x, a.y);
          }
          g.strokePath();
          if ((Math.floor(az / step) & 1) === 0) {
            for (let x = -14; x <= 14; x += 2.8) {
              P.project(x, 0, za, a); P.project(x + 0.2, 0, zb, b);
              g.lineBetween(a.x, a.y, b.x, b.y);
            }
          }
        } else if (style === 'dirt' || style === 'reddirt') {
          if ((Math.floor(az / 3) & 3) === 0) this.quad(this.color(az, 'line', zm), -LANE_W * 1.2, -LANE_W * 1.05, za, zb, 0.5);
          if ((Math.floor(az / 5) & 3) === 1) this.quad(this.color(az, 'line', zm), LANE_W * 0.9, LANE_W * 1.05, za, zb, 0.5);
        }
      }

      const edge = this.color(az, 'edge', zm);
      this.quad(edge, -ROAD_HALF + 0.08, -ROAD_HALF + 0.22, za, zb);
      this.quad(edge, ROAD_HALF - 0.22, ROAD_HALF - 0.08, za, zb);
      if ((Math.floor(az / 3) & 1) === 0) {
        const line = this.color(az, 'line', zm);
        this.quad(line, -LANE_W / 2 - 0.07, -LANE_W / 2 + 0.07, za, zb);
        this.quad(line, LANE_W / 2 - 0.07, LANE_W / 2 + 0.07, za, zb);
      }
    }

    // calcomanías: charcos y puentes
    for (const d of decals) {
      const z0 = d.az - distance, z1 = z0 + d.len;
      if (z1 < near || z0 > Z_FAR) continue;
      const za = Math.max(near, z0);
      if (d.type === 'crosswalk') {
        for (let x = -ROAD_HALF + 0.3; x < ROAD_HALF - 0.3; x += 0.75) this.quad(0xf4f1e6, x, x + 0.42, za, z1, 0.92);
        continue;
      }
      if (d.type === 'puddle') {
        this.quad(0x5a7fa8, d.x - d.w / 2, d.x + d.w / 2, za, z1, 0.55);
        this.quad(0xd8ecff, d.x - d.w * 0.3, d.x + d.w * 0.1, za + (z1 - za) * 0.3, za + (z1 - za) * 0.5, 0.45);
      } else if (d.type === 'bridge') {
        this.quad(0x2f8fa0, -ROAD_HALF - 2, ROAD_HALF + 2, za + 0.6, z1 - 0.6);
        this.quad(0x8a5a3c, d.x - d.w / 2, d.x + d.w / 2, za, z1);
        for (let zz = Math.max(za, z0); zz < z1; zz += 0.7) this.quad(0x5e3c25, d.x - d.w / 2, d.x + d.w / 2, zz, Math.min(z1, zz + 0.1));
        this.quad(0x5e3c25, d.x - d.w / 2 - 0.12, d.x - d.w / 2, za, z1);
        this.quad(0x5e3c25, d.x + d.w / 2, d.x + d.w / 2 + 0.12, za, z1);
      }
    }

    // huecos
    const a = this.pa, b = this.pb;
    for (const gp of gaps) {
      const z0 = gp.az - distance;
      const z1 = z0 + gp.len;
      if (z1 < near || z0 > Z_FAR) continue;
      const za = Math.max(near, z0);
      const B = GAP_COLORS[gp.style] || MAPS[gp.mi].gap;
      const half = LANE_W / 2 - (gp.style === 'pothole' ? 0.35 : 0.12);
      const x0 = gp.x - half, x1 = gp.x + half;
      this.quad(B.pit, x0, x1, za, z1);
      if (gp.style === 'pothole' || gp.style === 'crack') {
        // bordes irregulares y grietas del bache
        for (let k = 0; k < 4; k++) {
          const zk = za + ((z1 - za) * (k + 0.5)) / 4;
          const dx = ((k * 37) % 5) * 0.08;
          this.quad(B.pit, x0 - 0.15 - dx, x0, zk - 0.25, zk + 0.25);
          this.quad(B.pit, x1, x1 + 0.12 + dx, zk - 0.2, zk + 0.2);
        }
      }
      if (gp.style === 'flood' || gp.style === 'river' || gp.style === 'water') {
        this.quad(0xffffff, x0 + 0.2, x1 - 0.4, za + (z1 - za) * 0.35, za + (z1 - za) * 0.4, 0.35);
      } else {
        P.project(x0, 0, z1, a);
        const topY = a.y, lx = a.x;
        P.project(x1, 0, z1, a);
        const rx = a.x;
        P.project(x0, -1.6, z1, b);
        const wallBottom = b.y;
        P.project(0, 0, za, b);
        const botY = Math.min(wallBottom, b.y);
        if (botY > topY) {
          g.fillStyle(B.wall, 1);
          g.fillRect(lx, topY, rx - lx, botY - topY);
          g.fillStyle(0x000000, 0.3);
          g.fillRect(lx, topY + (botY - topY) * 0.55, rx - lx, (botY - topY) * 0.45);
        }
      }
      if (z0 > near) this.quad(B.edge, x0, x1, z0 - 0.25, z0);
      this.quad(B.edge, x0, x1, z1, z1 + 0.25);
      if (gp.style === 'repair' || gp.style === 'crack') {
        // cinta de señalización
        this.quad(0xff8a3d, x0 - 0.1, x0 + 0.05, za, z1);
        this.quad(0xff8a3d, x1 - 0.05, x1 + 0.1, za, z1);
      }
    }
  }
}
