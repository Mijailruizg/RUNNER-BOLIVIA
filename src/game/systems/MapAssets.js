import { MAPS } from '../config/maps.js';
import { TEX_PPU } from './texRegistry.js';
import { building, tree, prop, backgroundLayers } from '../art/boliviaScenery.js';
import { lowObstacle, highObstacle, vehicleFront, vehicleSlice, rampSlice, gateArt } from '../art/boliviaObjects.js';
import { landmark } from '../art/boliviaLandmarks.js';
import { spanArt, detailArt } from '../art/boliviaDecor.js';
import { PPU_HI, PPU_SCENERY } from '../config/constants.js';

const S = PPU_SCENERY;
const SLICE_PPU = 40;

/** Claves de textura de un mapa (deterministas, sin generar nada) */
export function mapKeys(i) {
  const m = MAPS[i];
  const tall = [];
  m.tall.forEach((spec, si) => { for (let k = 0; k < spec.n; k++) tall.push(`m${i}_tall_${si}_${k}`); });
  return {
    tall,
    props: m.props.map((_, k) => `m${i}_prop_${k}`),
    landmarks: (m.landmarks || []).map((_, k) => `m${i}_lm_${k}`),
    details: (m.details || []).map((_, k) => `m${i}_det_${k}`),
    span: m.span ? `m${i}_span` : null,
    low: `m${i}_low`, high: `m${i}_high`,
    low2: `m${i}_low2`, high2: `m${i}_high2`,
    block_front: `m${i}_block_front`, block_slice: `m${i}_block_slice`,
    mover_front: `m${i}_mover_front`, mover_slice: `m${i}_mover_slice`,
    ramp: `m${i}_ramp`, gate: `m${i}_gate`,
    far: `m${i}_bg_far`, mid: `m${i}_bg_mid`, clouds: `m${i}_bg_clouds`
  };
}

/**
 * Genera texturas por región de forma incremental (un trabajo por fotograma)
 * y libera las de regiones lejanas para controlar la memoria de GPU.
 */
export class MapAssets {
  constructor(scene) {
    this.scene = scene;
    this.ready = new Set();
    this.queued = new Set();
    this.queue = [];
    this.onReady = null;
  }

  jobs(i) {
    const m = MAPS[i];
    const K = mapKeys(i);
    const J = [];
    let t = 0;
    m.tall.forEach((spec, si) => {
      for (let k = 0; k < spec.n; k++) {
        const key = K.tall[t++];
        const seed = i * 100 + si * 10 + k + 1;
        J.push({ key, ppu: S, make: () => (spec.kind === 'building' ? building(spec.style, seed, S) : spec.kind === 'tree' ? tree(spec.style, seed, S) : prop(spec.style, seed, S)).canvas });
      }
    });
    m.props.forEach((name, k) => J.push({ key: K.props[k], ppu: S, make: () => prop(name, i * 50 + k + 3, S).canvas }));
    (m.details || []).forEach((kind, k) => J.push({ key: K.details[k], ppu: S, make: () => detailArt(kind, i * 11 + k, S) }));
    if (m.span) J.push({ key: K.span, ppu: S, make: () => spanArt(m.span, S) });
    (m.landmarks || []).forEach((style, k) => J.push({ key: K.landmarks[k], ppu: S, make: () => landmark(style, i * 7 + k + 1, S).canvas }));
    J.push({ key: K.low, ppu: PPU_HI, make: () => lowObstacle(m.obstacles.low, PPU_HI) });
    J.push({ key: K.high, ppu: PPU_HI, make: () => highObstacle(m.obstacles.high, PPU_HI) });
    J.push({ key: K.low2, ppu: PPU_HI, make: () => lowObstacle(m.obstacles.low2 || m.obstacles.low, PPU_HI) });
    J.push({ key: K.high2, ppu: PPU_HI, make: () => highObstacle(m.obstacles.high2 || m.obstacles.high, PPU_HI) });
    J.push({ key: K.block_front, ppu: PPU_HI, make: () => vehicleFront(m.obstacles.block, 'block', PPU_HI) });
    J.push({ key: K.block_slice, ppu: SLICE_PPU, make: () => vehicleSlice(m.obstacles.block, 'block', SLICE_PPU) });
    J.push({ key: K.mover_front, ppu: PPU_HI, make: () => vehicleFront(m.obstacles.mover, 'mover', PPU_HI) });
    J.push({ key: K.mover_slice, ppu: SLICE_PPU, make: () => vehicleSlice(m.obstacles.mover, 'mover', SLICE_PPU) });
    J.push({ key: K.ramp, ppu: SLICE_PPU, make: () => rampSlice(m.obstacles.ramp, SLICE_PPU) });
    J.push({ key: K.gate, ppu: SLICE_PPU, make: () => gateArt(m.gate, SLICE_PPU) });
    J.push({ key: K.far, multi: true, make: () => { const L = backgroundLayers(m); return [[K.far, L.far], [K.mid, L.mid], [K.clouds, L.clouds]]; } });
    J.push({ done: i });
    return J;
  }

  put(key, canvas, ppu) {
    const tx = this.scene.textures;
    if (tx.exists(key)) tx.remove(key);
    tx.addCanvas(key, canvas);
    TEX_PPU[key] = ppu;
  }

  run(job) {
    if (job.done !== undefined) {
      this.ready.add(job.done);
      this.queued.delete(job.done);
      if (this.onReady) this.onReady(job.done);
      return;
    }
    if (job.multi) for (const [k, cv] of job.make()) this.put(k, cv, 1);
    else this.put(job.key, job.make(), job.ppu);
  }

  /** Genera inmediatamente (arranque) */
  ensureNow(i) {
    if (this.ready.has(i)) return;
    // si había trabajos en cola de este mapa, se completan aquí
    this.queue = this.queue.filter((j) => !(j.mapIndex === i));
    for (const j of this.jobs(i)) this.run(j);
  }

  /** Programa la generación progresiva */
  prepare(i) {
    if (this.ready.has(i) || this.queued.has(i)) return;
    this.queued.add(i);
    for (const j of this.jobs(i)) { j.mapIndex = i; this.queue.push(j); }
  }

  /** Ejecuta trabajos pendientes dentro de un presupuesto de tiempo */
  tick(budgetMs = 4) {
    const t0 = performance.now();
    while (this.queue.length && performance.now() - t0 < budgetMs) this.run(this.queue.shift());
  }

  /** Libera texturas de regiones que no están en `keep` */
  release(keep, pool) {
    for (const i of [...this.ready]) {
      if (keep.has(i)) continue;
      const K = mapKeys(i);
      const keys = [...K.tall, ...K.props, ...K.landmarks, ...K.details, ...(K.span ? [K.span] : []), K.low2, K.high2, K.low, K.high, K.block_front, K.block_slice, K.mover_front, K.mover_slice, K.ramp, K.gate, K.far, K.mid, K.clouds];
      if (pool) pool.purge(keys);
      for (const k of keys) if (this.scene.textures.exists(k)) this.scene.textures.remove(k);
      this.ready.delete(i);
    }
  }
}
