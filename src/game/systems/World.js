import { LANES, ROAD_HALF, Z_FAR, CAM_DIST, POWERUP_IDS } from '../config/constants.js';
import { MAPS, mapIndexAt, inTransitionZone, SEGMENT_LENGTH } from '../config/maps.js';
import { depthFor } from './Projection.js';
import { TEX_PPU } from './texRegistry.js';
import { mapKeys } from './MapAssets.js';

const NEAR = -CAM_DIST + 0.6;
const SLICE = 0.55; // separación de cortes de extrusión (m)

// Dimensiones de colisión por tipo de obstáculo
export const OBSTACLE_SPECS = {
  low: { len: 0.5, yB: 0, yT: 1.0, halfW: 1.0 },
  high: { len: 0.45, yB: 1.15, yT: 2.4, halfW: 1.1 },
  block: { yB: 0, yT: 2.5, halfW: 1.05, platform: true },
  mover: { len: 4.2, yB: 0, yT: 1.55, halfW: 0.95, platform: true },
  ramp: { len: 5.5, yB: 0, yT: 2.5, halfW: 1.05, ramp: true }
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;

/**
 * Mundo: objetos (obstáculos, hojas, potenciadores, decorado), generación
 * procedural por filas con ruta viable garantizada y proyección 2.5D.
 */
export class World {
  constructor(scene, proj, pool) {
    this.scene = scene;
    this.proj = proj;
    this.pool = pool;
    this.objects = [];
    this.gaps = [];
    this.decals = [];
    this.tmp = { x: 0, y: 0, s: 0 };
    this.density = 1;
    this.weatherAt = () => ({ rain: false, wet: false });
  }

  reset(startAz, withObstacles) {
    for (const o of this.objects) this.releaseObj(o);
    this.objects.length = 0;
    this.gaps.length = 0;
    this.decals.length = 0;
    this.obstaclesOn = withObstacles;
    this.nextRowAz = startAz + 50;
    this.sceneryAz = [startAz - 10, startAz - 6];
    this.landmarkAz = [startAz + 40, startAz + 110];
    this.spanAz = startAz + 20;
    this.detailAz = [startAz - 6, startAz - 4];
    this.crossAz = startAz + 60;
    this.propAz = [startAz - 8, startAz - 3];
    this.gateAz = startAz < 1 ? 28 : Math.floor(startAz / SEGMENT_LENGTH) * SEGMENT_LENGTH + 28;
    if (this.gateAz < startAz + 10) this.gateAz = startAz + 28;
    this.puddleAz = startAz + 30;
    this.powerAz = startAz + 160 + Math.random() * 120;
    this.reserved = [0, 0, 0];
    this.prevFree = [true, true, true];
  }

  // ----------------------------------------------------------- creación
  add(o) {
    o.active = false;
    o.sprites = [];
    this.objects.push(o);
    return o;
  }

  addObstacle(type, lane, az, extra = {}) {
    const spec = OBSTACLE_SPECS[type];
    const mi = mapIndexAt(az);
    const o = Object.assign({ kind: 'obs', type, lane, x: LANES[lane], az, mi, hit: false, prevZ: false, prevX: false }, spec, extra);
    if (o.len === undefined) o.len = 10;
    return this.add(o);
  }

  addGap(lane, az, len = 3.4, style) {
    const mi = mapIndexAt(az);
    const g = { kind: 'gap', lane, x: LANES[lane], az, len, mi, style: style || MAPS[mi].gap.kind };
    this.gaps.push(g);
    return g;
  }

  addCoin(lane, az, y = 0.75, x) {
    return this.add({ kind: 'coin', lane, x: x !== undefined ? x : LANES[lane], az, y, phase: Math.random() * 8, magnet: false });
  }

  addPower(id, lane, az) {
    return this.add({ kind: 'power', id, lane, x: LANES[lane], az, y: 1.0, phase: Math.random() * 6 });
  }

  addScenery(key, side, az, tall, map) {
    const ppu = TEX_PPU[key];
    if (!ppu || !this.scene.textures.exists(key)) return null;
    const tex = this.scene.textures.get(key).getSourceImage();
    const wM = tex.width / ppu;
    const walk = map.sidewalk || 2;
    const offset = tall ? ROAD_HALF + walk + (map.mechanics.narrow ? 0.15 : 0.6) + wM / 2 : ROAD_HALF + Math.min(walk, 1.2) * 0.6 + wM / 2;
    return this.add({ kind: 'scenery', key, side, az, x: side * offset, wM, flip: side > 0 && !tall });
  }

  addGate(az) {
    const mi = mapIndexAt(az);
    return this.add({ kind: 'arch', key: mapKeys(mi).gate, az, x: 0 });
  }

  // ----------------------------------------------------------- generación
  update(distance, speed, difficulty, dt, moversOn = true) {
    const horizon = distance + Z_FAR + 12;
    if (this.obstaclesOn) {
      while (this.nextRowAz < horizon) this.makeRow(distance, speed, difficulty);
    }
    for (let s = 0; s < 2; s++) {
      const side = s ? 1 : -1;
      while (this.sceneryAz[s] < horizon) {
        const mi = mapIndexAt(this.sceneryAz[s]);
        const map = MAPS[mi];
        const K = mapKeys(mi);
        let key = pick(K.tall);
        if (K.landmarks.length && this.sceneryAz[s] >= this.landmarkAz[s]) {
          key = pick(K.landmarks);
          this.landmarkAz[s] = this.sceneryAz[s] + 120 + Math.random() * 110;
        }
        const o = this.addScenery(key, side, this.sceneryAz[s], true, map);
        const w = o ? o.wM : 5;
        this.sceneryAz[s] += Math.max(map.mechanics.narrow ? 3.2 : 4, w * (map.mechanics.narrow ? 0.85 : 0.95) + Math.random() * 2.5) / this.density;
      }
      while (this.propAz[s] < horizon) {
        const mi = mapIndexAt(this.propAz[s]);
        const map = MAPS[mi];
        this.addScenery(pick(mapKeys(mi).props), side, this.propAz[s], false, map);
        this.propAz[s] += ((map.mechanics.narrow ? 6 : 9) + Math.random() * 10) / this.density;
      }
    }
    // detalles del suelo (pasto, flores, piedras, sal…)
    if (this.density >= 1) {
      for (let s = 0; s < 2; s++) {
        while (this.detailAz[s] < horizon) {
          const mi = mapIndexAt(this.detailAz[s]);
          const K = mapKeys(mi);
          const map = MAPS[mi];
          if (K.details.length) {
            const key = pick(K.details);
            if (TEX_PPU[key] && this.scene.textures.exists(key)) {
              const side = s ? 1 : -1;
              const x = side * (ROAD_HALF + (map.sidewalk || 2) + 0.4 + Math.random() * 2.2);
              this.add({ kind: 'scenery', key, side, az: this.detailAz[s], x, wM: 1.6, flip: Math.random() < 0.5, small: true });
            }
          }
          this.detailAz[s] += 3.6 + Math.random() * 3.4;
        }
      }
    }
    // adornos que cruzan la calle por encima
    while (this.spanAz < horizon) {
      const mi = mapIndexAt(this.spanAz);
      const K = mapKeys(mi);
      if (K.span && this.scene.textures.exists(K.span) && !inTransitionZone(this.spanAz)) this.add({ kind: 'span', key: K.span, az: this.spanAz, x: 0, y: 5.4 });
      this.spanAz += 26 + Math.random() * 22;
    }
    // pasos de cebra en las ciudades
    while (this.crossAz < horizon) {
      const map = MAPS[mapIndexAt(this.crossAz)];
      if (map.crosswalk && !inTransitionZone(this.crossAz)) this.pushDecal({ type: 'crosswalk', x: 0, az: this.crossAz, len: 3, w: 0, mi: mapIndexAt(this.crossAz) });
      this.crossAz += 70 + Math.random() * 60;
    }
    // arco de bienvenida en cada cambio de región
    while (this.gateAz < horizon) {
      this.addGate(this.gateAz);
      this.gateAz = (Math.floor(this.gateAz / SEGMENT_LENGTH) + 1) * SEGMENT_LENGTH + 28;
    }
    // charcos decorativos (más con lluvia)
    while (this.puddleAz < horizon) {
      const mi = mapIndexAt(this.puddleAz);
      const w = this.weatherAt(this.puddleAz);
      const wetMap = MAPS[mi].id === 'santacruz' || MAPS[mi].id === 'amazonia' || w.rain;
      if (wetMap && chance(w.rain ? 0.8 : 0.35)) {
        this.pushDecal({ type: 'puddle', x: LANES[Math.floor(Math.random() * 3)] + (Math.random() - 0.5) * 0.8, az: this.puddleAz, len: 1.6 + Math.random() * 1.6, w: 0.8 + Math.random() * 0.6, mi });
      }
      this.puddleAz += 9 + Math.random() * 12;
    }
    // los vehículos se detienen al chocar (para ver llegar al perseguidor)
    if (moversOn) for (const o of this.objects) if (o.kind === 'obs' && o.vz) o.az -= o.vz * dt;
  }

  pushDecal(d) {
    let i = this.decals.length;
    while (i > 0 && this.decals[i - 1].az > d.az) i--;
    this.decals.splice(i, 0, d);
  }

  laneFreeAt(lane, az) {
    return this.reserved[lane] < az;
  }

  makeRow(distance, speed, d) {
    let az = this.nextRowAz;
    // zona segura alrededor de cada cambio de región: no se generan obstáculos
    if (inTransitionZone(az)) {
      this.nextRowAz = Math.ceil(az / SEGMENT_LENGTH) * SEGMENT_LENGTH + 46;
      if (this.nextRowAz <= az) this.nextRowAz = az + 20;
      return;
    }
    const map = MAPS[mapIndexAt(az)];
    const mech = map.mechanics;
    const weather = this.weatherAt(az);
    const dd = Math.min(1, d);
    const reaction = Math.max(0.55, 0.88 - 0.3 * d);
    const spacing = Math.max(10.5, speed * reaction);
    const lanes = [null, null, null];
    const blocked = (l) => !this.laneFreeAt(l, az);
    const available = [0, 1, 2].filter((l) => !blocked(l));
    if (available.length === 0) { this.nextRowAz += 10; return; }

    const w = {
      single: 2.2 - 1.4 * dd,
      double: 2.2 + 1.6 * dd,
      triple: dd > 0.08 ? 0.8 + 1.4 * dd : 0.3,
      train: 1.6 + (weather.rain ? 1.2 : 0),
      mover: dd > 0.08 && available.length === 3 ? 0.6 + 1.2 * dd : 0,
      rest: Math.max(0.05, 0.25 - 0.2 * dd),
      flood: mech.flood && weather.rain && available.length === 3 ? 1.4 : 0,
      bridge: mech.bridge && available.length === 3 ? 0.8 : 0,
      pier: mech.pier && available.length === 3 ? 1.6 : 0
    };
    const total = Object.values(w).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let pattern = 'rest';
    for (const k in w) { if ((r -= w[k]) <= 0) { pattern = k; break; } }

    const jumpable = () => pick(['low', 'low', 'high', 'high', 'gap']);
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    let rowLen = 1;
    let gapLen = map.gap.kind === 'pothole' ? 2.6 : 3.4;
    let gapStyle = null;

    if (pattern === 'single') {
      lanes[shuffled[0]] = chance(0.25) ? 'block' : jumpable();
      if (shuffled.length === 3 && chance(0.5)) lanes[shuffled[1]] = jumpable();
    } else if (pattern === 'double') {
      const occ = shuffled.slice(0, Math.min(2, shuffled.length - 1 || 1));
      for (const l of occ) lanes[l] = chance(0.55) ? 'block' : jumpable();
      if (shuffled.length === 1) lanes[shuffled[0]] = jumpable();
    } else if (pattern === 'triple') {
      for (const l of available) lanes[l] = jumpable();
    } else if (pattern === 'train') {
      lanes[shuffled[0]] = 'rampblock';
      if (shuffled.length > 2 && chance(0.5 + dd * 0.3)) lanes[shuffled[1]] = 'block';
    } else if (pattern === 'mover') {
      const candidates = available.filter((l) => this.prevFree.some((f, i) => f && i !== l));
      const l = candidates.length ? pick(candidates) : shuffled[0];
      lanes[l] = 'mover';
      const others = available.filter((x) => x !== l);
      if (chance(0.5 * dd) && others.length > 1) lanes[pick(others)] = jumpable();
    } else if (pattern === 'flood') {
      // calle inundada: dos carriles con agua; la ruta elevada (rampa + micro) o saltar
      const dry = shuffled[0];
      for (const l of shuffled.slice(1)) lanes[l] = 'gap';
      lanes[dry] = chance(0.6) ? 'rampblock' : null;
      gapLen = 5.2;
      gapStyle = 'flood';
    } else if (pattern === 'bridge') {
      // río con un solo puente de madera
      const br = shuffled[0];
      for (const l of shuffled.slice(1)) lanes[l] = 'gap';
      gapLen = 6;
      gapStyle = 'river';
      this.pushDecal({ type: 'bridge', x: LANES[br], az: az - 0.6, len: gapLen + 1.2, w: 2.2, mi: mapIndexAt(az) });
    } else if (pattern === 'pier') {
      // pasarela con tablones faltantes en uno o dos carriles
      const n = chance(0.5 + dd * 0.3) ? 2 : 1;
      for (const l of shuffled.slice(0, n)) lanes[l] = 'gap';
      gapLen = 3;
    }

    const isWall = (t) => t === 'block' || t === 'mover';
    if ([0, 1, 2].every((l) => isWall(lanes[l]) || blocked(l))) lanes[available[0]] = 'low';
    const free = [0, 1, 2].map((l) => !blocked(l) && !isWall(lanes[l]));

    for (let l = 0; l < 3; l++) {
      const t = lanes[l];
      if (!t) continue;
      if (t === 'low' || t === 'high') this.addObstacle(t, l, az, { alt: Math.random() < 0.45 });
      else if (t === 'gap') {
        this.addGap(l, az, gapLen, gapStyle);
        rowLen = Math.max(rowLen, gapLen);
      } else if (t === 'block') {
        const len = 8 + Math.floor(Math.random() * 3) * 4;
        this.addObstacle('block', l, az, { len });
        rowLen = Math.max(rowLen, len);
      } else if (t === 'rampblock') {
        const rl = OBSTACLE_SPECS.ramp.len;
        const len = 12 + Math.floor(Math.random() * 3) * 4;
        this.addObstacle('ramp', l, az, { len: rl });
        this.addObstacle('block', l, az + rl, { len });
        for (let i = 0; i < 4; i++) this.addCoin(l, az + 1 + i * 1.3, 0.7 + (2.5 * (1 + i * 1.3)) / rl);
        for (let z = 1.5; z < len - 1; z += 2) this.addCoin(l, az + rl + z, 3.2);
        rowLen = Math.max(rowLen, rl + len);
      } else if (t === 'mover') {
        const vm = 7 + Math.min(1.2, d) * 5;
        const T = Math.max(0.5, (az - distance) / Math.max(8, speed));
        const extra = vm * T;
        this.addObstacle('mover', l, az + extra, { vz: vm });
        this.reserved[l] = az + extra + 8;
      }
    }

    // hojas coleccionables
    const boost = mech.coinBoost || 1;
    const coinLanes = [0, 1, 2].filter((l) => !lanes[l] && !blocked(l));
    if (coinLanes.length && chance(Math.min(1, 0.75 * boost))) {
      const l = pick(coinLanes);
      const n = Math.round((5 + Math.floor(Math.random() * 4)) * Math.min(1.5, boost));
      const start = az - spacing * 0.55;
      for (let i = 0; i < n; i++) this.addCoin(l, start + i * 1.6);
      if (boost > 1 && coinLanes.length > 1 && chance(0.5)) {
        const l2 = coinLanes.find((x) => x !== l);
        for (let i = 0; i < 5; i++) this.addCoin(l2, start + i * 1.6);
      }
    }
    for (let l = 0; l < 3; l++) {
      if ((lanes[l] === 'low' || lanes[l] === 'gap') && chance(0.55)) {
        const jl = lanes[l] === 'gap' ? gapLen : 0.5;
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          this.addCoin(l, az - 3 + t * (6 + jl), 0.75 + Math.sin(t * Math.PI) * 1.6);
        }
      }
    }
    if (az > this.powerAz) {
      const opts = [0, 1, 2].filter((l) => !lanes[l] && !blocked(l));
      if (opts.length) {
        this.addPower(pick(POWERUP_IDS), pick(opts), az - spacing * 0.5);
        this.powerAz = az + 300 + Math.random() * 260;
      }
    }

    this.prevFree = free;
    this.nextRowAz = az + rowLen + spacing;
  }

  // ----------------------------------------------------------- render
  activate(o) {
    o.active = true;
    const P = this.pool;
    if (o.kind === 'obs') {
      const K = mapKeys(o.mi);
      if (o.type === 'low' || o.type === 'high') o.sprites.push(P.get(K[o.type + (o.alt ? '2' : '')]));
      else if (o.type === 'block' || o.type === 'mover') {
        const n = Math.max(1, Math.floor(o.len / SLICE));
        for (let i = 0; i < n; i++) o.sprites.push(P.get(K[o.type + '_slice']));
        o.front = P.get(K[o.type + '_front']);
        o.shadow = P.get('shadow');
      } else if (o.type === 'ramp') {
        const n = Math.max(1, Math.floor(o.len / 0.45));
        for (let i = 0; i < n; i++) o.sprites.push(P.get(K.ramp));
      }
    } else if (o.kind === 'coin') {
      o.sprites.push(P.get('coin', 0));
    } else if (o.kind === 'power') {
      o.glow = P.get('glow');
      o.glow.setBlendMode('ADD');
      o.sprites.push(P.get('pw_' + o.id));
    } else if (o.kind === 'scenery' || o.kind === 'arch' || o.kind === 'span') {
      o.sprites.push(P.get(o.key));
    }
  }

  releaseObj(o) {
    for (const s of o.sprites) this.pool.release(s);
    o.sprites.length = 0;
    if (o.front) { this.pool.release(o.front); o.front = null; }
    if (o.shadow) { this.pool.release(o.shadow); o.shadow = null; }
    if (o.glow) { this.pool.release(o.glow); o.glow = null; }
    o.active = false;
    o.dead = true;
  }

  remove(o) {
    this.releaseObj(o);
  }

  render(distance, time) {
    const P = this.proj, p = this.tmp;
    const objs = this.objects;
    let w = 0;
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (o.dead) continue;
      const z = o.az - distance;
      const zEnd = z + (o.len || 0);
      if (zEnd < NEAR) { this.releaseObj(o); continue; }
      objs[w++] = o;
      if (z > Z_FAR + 2) continue;
      if (!o.active) this.activate(o);
      const fade = Math.min(1, Math.max(0, (Z_FAR - z) / 18));

      if (o.kind === 'obs' && (o.type === 'block' || o.type === 'mover')) {
        this.renderBlock(o, z, fade);
      } else if (o.kind === 'obs' && o.type === 'ramp') {
        const n = o.sprites.length;
        for (let k = 0; k < n; k++) {
          const s = o.sprites[k];
          const zk = z + (k + 0.5) * (o.len / n);
          if (zk < NEAR) { s.setVisible(false); continue; }
          const h = o.yT * ((k + 1) / n);
          P.project(o.x, 0, zk, p);
          s.setVisible(true).setPosition(p.x, p.y).setScale(p.s / 40, (p.s * h) / 40).setDepth(depthFor(zk)).setAlpha(fade);
        }
      } else if (o.kind === 'coin') {
        const s = o.sprites[0];
        if (z < NEAR) { s.setVisible(false); continue; }
        P.project(o.x, o.y, z, p);
        s.setFrame(Math.floor(time * 12 + o.phase) & 7);
        s.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale(p.s / 120).setDepth(depthFor(z) + 2).setAlpha(fade);
      } else if (o.kind === 'power') {
        const s = o.sprites[0];
        if (z < NEAR) { s.setVisible(false); o.glow.setVisible(false); continue; }
        const y = o.y + Math.sin(time * 3 + o.phase) * 0.15;
        P.project(o.x, y, z, p);
        s.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale(p.s / 150).setAngle(Math.sin(time * 2 + o.phase) * 10).setDepth(depthFor(z) + 2).setAlpha(fade);
        o.glow.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale((p.s / 150) * (0.9 + 0.12 * Math.sin(time * 6))).setTint(this.scene.powerColor(o.id)).setDepth(depthFor(z) + 1).setAlpha(0.8 * fade);
      } else if (o.kind === 'obs') {
        const s = o.sprites[0];
        P.project(o.x, 0, z, p);
        s.setPosition(p.x, p.y).setScale(p.s / TEX_PPU[s.poolKey]).setDepth(depthFor(z)).setAlpha(o.smashed ? s.alpha : fade);
      } else {
        const s = o.sprites[0];
        P.project(o.x, o.y || 0, z, p);
        const sc = p.s / (TEX_PPU[o.key] || 48);
        s.setPosition(p.x, p.y).setScale(sc * (o.flip ? -1 : 1), sc).setDepth(depthFor(z) - 0.5).setAlpha(fade);
      }
    }
    objs.length = w;
    while (this.gaps.length && this.gaps[0].az + this.gaps[0].len < distance + NEAR) this.gaps.shift();
    while (this.decals.length && this.decals[0].az + this.decals[0].len < distance + NEAR) this.decals.shift();
  }

  renderBlock(o, z, fade) {
    const P = this.proj, p = this.tmp;
    const n = o.sprites.length;
    const step = o.len / n;
    const ppu = 40;
    for (let k = 0; k < n; k++) {
      const s = o.sprites[k];
      const zk = z + o.len - (k + 0.5) * step;
      if (zk < NEAR) { s.setVisible(false); continue; }
      P.project(o.x, 0, zk, p);
      const sy = (p.s * o.yT) / (ppu * (o.type === 'mover' ? 1.55 : 2.5));
      s.setVisible(true).setPosition(p.x, p.y).setScale(p.s / ppu, sy).setDepth(depthFor(zk)).setAlpha(o.smashed ? s.alpha : fade);
    }
    const f = o.front;
    if (z < NEAR) { f.setVisible(false); o.shadow.setVisible(false); return; }
    P.project(o.x, 0, z, p);
    f.setVisible(true).setPosition(p.x, p.y).setScale(p.s / 100).setDepth(depthFor(z) + 0.5).setAlpha(o.smashed ? f.alpha : fade);
    o.shadow.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale((p.s * 2.8) / 256, (p.s * 1.0) / 96).setDepth(depthFor(z) - 1).setAlpha(0.7 * fade);
  }
}
