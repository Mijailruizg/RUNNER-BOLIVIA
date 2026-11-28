import { MAPS } from '../config/maps.js';
import { mapKeys } from './MapAssets.js';

const hex = (c) => parseInt(c.slice(1), 16);

/**
 * Capa horizontal repetida hecha con imágenes simples (en lugar de TileSprite,
 * cuyo canvas interno se reutiliza de un pool y podía mostrar el fondo de otra región).
 */
class RepeatLayer {
  constructor(scene, key, depth, originY, flipY = false) {
    this.scene = scene;
    this.key = key;
    this.depth = depth;
    this.originY = originY;
    this.flipY = flipY;
    this.imgs = [];
    this.k = 1;
    this.y = 0;
    this.alpha = 1;
    this.srcW = scene.textures.get(key).getSourceImage().width;
  }

  layout(w, y, kx, ky = kx) {
    this.k = kx;
    this.ky = ky;
    this.y = y;
    const tileW = this.srcW * kx;
    const need = Math.ceil(w / tileW) + 2;
    while (this.imgs.length < need) {
      this.imgs.push(this.scene.add.image(0, 0, this.key).setOrigin(0, this.originY).setDepth(this.depth).setFlipY(this.flipY).setAlpha(this.alpha));
    }
    this.imgs.forEach((im) => im.setScale(kx, ky).setY(y));
  }

  scroll(px) {
    const tileW = this.srcW * this.k;
    const off = ((px % tileW) + tileW) % tileW;
    this.imgs.forEach((im, i) => im.setX(-off + i * tileW));
  }

  setY(y) {
    if (y === this.y) return;
    this.y = y;
    this.imgs.forEach((im) => im.setY(y));
  }

  setDepth(d) { this.depth = d; this.imgs.forEach((im) => im.setDepth(d)); return this; }
  setAlpha(a) { this.alpha = a; this.imgs.forEach((im) => im.setAlpha(a)); return this; }
  destroy() { this.imgs.forEach((im) => im.destroy()); this.imgs = []; }
}

/** Cielo + capas parallax por región; los conjuntos se crean y destruyen bajo demanda */
export class Background {
  constructor(scene, proj) {
    this.scene = scene;
    this.proj = proj;
    this.sets = new Map();
    this.active = -1;
    this.drift = 0;
    this.turn = 0;
    this.reflect = null;
    this.wet = false;
  }

  makeSet(i) {
    const sc = this.scene;
    const m = MAPS[i];
    const K = mapKeys(i);
    const sky = sc.add.graphics().setDepth(-1000);
    const sun = sc.add.image(0, 0, 'glow').setDepth(-998).setBlendMode('ADD');
    const disc = sc.add.graphics().setDepth(-997);
    const clouds = new RepeatLayer(sc, K.clouds, -996, 0);
    const far = new RepeatLayer(sc, K.far, -995, 1);
    const mid = new RepeatLayer(sc, K.mid, -994, 1);
    const set = { i, m, sky, sun, disc, clouds, far, mid, items: [sky, sun, disc, clouds, far, mid] };
    this.sets.set(i, set);
    this.layoutSet(set);
    return set;
  }

  layoutSet(s) {
    const { w, h, horizonY } = this.proj;
    const [c0, c1, c2] = s.m.sky.map(hex);
    s.sky.clear();
    s.sky.fillGradientStyle(c0, c0, c1, c1, 1);
    s.sky.fillRect(0, 0, w, horizonY * 0.6);
    s.sky.fillGradientStyle(c1, c1, c2, c2, 1);
    s.sky.fillRect(0, horizonY * 0.6 - 1, w, horizonY * 0.4 + 60);
    const sun = s.m.sun;
    const sx = w * sun.x, sy = horizonY * sun.y;
    s.sun.setPosition(sx, sy).setScale((sun.r * 3.4) / 256).setTint(hex(sun.color));
    s.disc.clear();
    s.disc.fillStyle(hex(sun.color), 1);
    s.disc.fillCircle(sx, sy, sun.r * 0.42);
    const k = Math.max(0.6, (h / 720) * 0.95);
    s.clouds.layout(w, horizonY * 0.08, k);
    s.far.layout(w, horizonY + 2, k);
    s.mid.layout(w, horizonY + 3, k * 0.9);
  }

  layout() {
    for (const s of this.sets.values()) this.layoutSet(s);
    if (this.reflect) this.layoutReflect();
  }

  setBiome(i, instant = false) {
    if (i === this.active && !instant) return;
    const prevIdx = this.active;
    this.active = i;
    // solo pueden convivir el fondo saliente y el entrante
    for (const [idx, s] of this.sets) {
      if (idx !== prevIdx && idx !== i) { this.scene.tweens.killTweensOf(s); s.items.forEach((o) => o.destroy()); this.sets.delete(idx); }
    }
    const next = this.sets.get(i) || this.makeSet(i);
    for (const s of this.sets.values()) this.scene.tweens.killTweensOf(s);
    next.items.forEach((o, k) => o.setDepth(-1000 + k + 20));
    for (const [idx, s] of this.sets) if (idx !== i) s.items.forEach((o, k) => o.setDepth(-1000 + k));
    if (instant || prevIdx < 0) {
      next.items.forEach((o) => o.setAlpha(1));
      this.dropOthers(i);
      return;
    }
    next.items.forEach((o) => o.setAlpha(0));
    next.fade = 0;
    this.scene.tweens.add({
      targets: next, fade: 1, duration: 1400, ease: 'Sine.easeInOut',
      onUpdate: () => next.items.forEach((o) => o.setAlpha(next.fade)),
      onComplete: () => this.dropOthers(i)
    });
  }

  /** Destruye los fondos de otras regiones (libera memoria) */
  dropOthers(keep) {
    for (const [idx, s] of this.sets) {
      if (idx === keep) continue;
      s.items.forEach((o) => o.destroy());
      this.sets.delete(idx);
    }
  }

  /** Efecto espejo del salar en temporada húmeda */
  setWet(on) {
    this.wet = on;
    if (this.reflect) {
      this.reflect.destroy();
      this.reflect = null;
    }
    if (on && this.sets.get(this.active)) {
      this.reflect = new RepeatLayer(this.scene, mapKeys(this.active).far, -499, 0, true).setAlpha(0.28);
      this.layoutReflect();
    }
  }

  layoutReflect() {
    const { w, h, horizonY } = this.proj;
    const k = Math.max(0.6, (h / 720) * 0.95);
    this.reflect.layout(w, horizonY + 2, k, k * 0.6);
  }

  update(dt, speed) {
    this.drift += dt;
    this.turn += this.proj.curve * speed * dt * 2600;
    const camX = this.proj.camX;
    const lift = this.proj.hill * 4000;
    for (const s of this.sets.values()) {
      s.clouds.scroll(this.drift * 6 + camX * 4 + this.turn * 0.3);
      s.far.scroll(camX * 6 + this.turn * 0.5);
      s.mid.scroll(camX * 14 + this.drift * speed * 0.03 + this.turn);
      s.far.setY(this.proj.horizonY + 2 - lift * 0.4);
      s.mid.setY(this.proj.horizonY + 3 - lift * 0.7);
    }
    if (this.reflect) this.reflect.scroll(camX * 6 + this.turn * 0.5);
  }
}
