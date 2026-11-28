import Phaser from 'phaser';
import { MAPS } from '../config/maps.js';

/** Partículas, clima, aves, líneas de velocidad, viñeta e iluminación por región */
export class Effects {
  constructor(scene, proj) {
    this.scene = scene;
    this.proj = proj;
    this.quality = 'alta';
    this.dust = scene.add.particles(0, 0, 'p_dust', {
      lifespan: 520, speed: { min: 10, max: 50 }, angle: { min: 200, max: 340 },
      scale: { start: 0.35, end: 1.1 }, alpha: { start: 0.55, end: 0 }, emitting: false
    });
    this.sparks = scene.add.particles(0, 0, 'p_spark', {
      lifespan: 520, speed: { min: 80, max: 260 }, scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 }, rotate: { min: 0, max: 360 }, blendMode: 'ADD', emitting: false
    }).setDepth(26000);
    this.debris = scene.add.particles(0, 0, 'p_rect', {
      lifespan: 900, speed: { min: 150, max: 480 }, angle: { min: 200, max: 340 }, gravityY: 1200,
      scale: { start: 1.4, end: 0.6 }, rotate: { start: 0, end: 720 }, alpha: { start: 1, end: 0.2 }, emitting: false
    }).setDepth(25000);
    this.flame = scene.add.particles(0, 0, 'p_soft', {
      lifespan: 380, speed: { min: 40, max: 120 }, angle: { min: 60, max: 120 },
      scale: { start: 1.3, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xffd23f, 0xff9f1c, 0xff4d2b], blendMode: 'ADD', emitting: false
    });
    this.splash = scene.add.particles(0, 0, 'p_drop', {
      lifespan: 420, speed: { min: 60, max: 180 }, angle: { min: 200, max: 340 }, gravityY: 600,
      scale: { start: 0.8, end: 0.2 }, alpha: { start: 0.9, end: 0 }, emitting: false
    }).setDepth(20005);

    this.zone = new Phaser.Geom.Rectangle(0, 0, 1280, 1);
    this.sideZone = new Phaser.Geom.Rectangle(0, 0, 1, 720);
    this.rainZone = new Phaser.Geom.Rectangle(-200, -40, 1700, 1);
    this.rain = scene.add.particles(0, 0, 'p_rain', {
      emitZone: { type: 'random', source: this.rainZone },
      lifespan: 900, speedY: { min: 900, max: 1200 }, speedX: { min: -160, max: -120 }, rotate: 8,
      scale: { min: 0.7, max: 1.3 }, alpha: 0.6, frequency: 8, quantity: 3, emitting: false
    }).setDepth(24500);
    this.gust = scene.add.particles(0, 0, 'p_soft', {
      emitZone: { type: 'random', source: this.sideZone },
      lifespan: 1400, speedX: { min: -900, max: -600 }, speedY: { min: -30, max: 30 },
      scale: { start: 0.5, end: 0.15 }, alpha: { start: 0.8, end: 0 }, tint: 0xffffff, frequency: 12, quantity: 2, emitting: false
    }).setDepth(24400);
    this.ambient = null;
    this.ambientIndex = -1;
    this.flyers = [];

    this.lines = scene.add.graphics().setDepth(27000);
    this.streaks = [];
    for (let i = 0; i < 46; i++) this.streaks.push({ a: Math.random() * Math.PI * 2, r: Math.random(), v: 0.6 + Math.random() * 1.2 });

    this.tint = scene.add.rectangle(0, 0, 10, 10, 0xffffff, 0).setOrigin(0, 0).setDepth(28000).setBlendMode('ADD');
    this.rainShade = scene.add.rectangle(0, 0, 10, 10, 0x1d2840, 0).setOrigin(0, 0).setDepth(27900);
    this.vignette = scene.add.image(0, 0, 'vignette').setOrigin(0, 0).setDepth(29000);
    this.raining = false;
    this.lightT = 0;
  }

  setQuality(q) {
    this.quality = q;
    if (this.ambient) {
      this.ambient.frequency = q === 'alta' ? 240 : q === 'media' ? 480 : -1;
      if (q === 'baja') this.ambient.stop(); else this.ambient.start();
    }
  }

  layout() {
    const { w, h } = this.proj;
    this.zone.setTo(0, -10, w, 1);
    this.sideZone.setTo(w + 20, h * 0.25, 1, h * 0.6);
    if (this.rainZone) this.rainZone.setTo(-200, -40, w + 400, 1);
    if (this.ambient) this.positionAmbient();
    this.tint.setSize(w, h);
    this.rainShade.setSize(w, h);
    this.vignette.setDisplaySize(w, h);
  }

  reset() {
    [this.dust, this.sparks, this.debris, this.flame, this.splash, this.rain, this.gust].forEach((e) => e.killAll());
    if (this.ambient) { this.ambient.destroy(); this.ambient = null; }
    this.ambientIndex = -1;
    this.flyers.forEach((f) => f.s.destroy());
    this.flyers = [];
    this.setRain(false);
  }

  positionAmbient() {
    const m = MAPS[this.ambientIndex];
    const { h } = this.proj;
    if (m.particles.dir === 'side') this.ambient.setPosition(0, 0);
    else this.ambient.setPosition(0, m.particles.dir === 'up' ? h + 10 : 0);
  }

  setBiome(i) {
    if (i === this.ambientIndex) return;
    this.ambientIndex = i;
    const m = MAPS[i];
    const pc = m.particles;
    if (this.ambient) this.ambient.destroy();
    const side = pc.dir === 'side';
    this.ambient = this.scene.add.particles(0, 0, pc.tex, {
      emitZone: { type: 'random', source: side ? this.sideZone : this.zone },
      lifespan: side ? 5000 : 9000,
      speedY: side ? { min: -15, max: 15 } : { min: 50, max: 110 },
      speedX: side ? { min: -260, max: -140 } : { min: -40, max: 40 },
      scale: side ? { min: 0.4, max: 1.1 } : { min: 0.6, max: 1.3 },
      rotate: { start: 0, end: side ? 90 : 540 },
      alpha: side ? { start: 0.55, end: 0 } : 0.85,
      tint: pc.tints,
      frequency: this.quality === 'alta' ? 240 : 480,
      emitting: this.quality !== 'baja'
    }).setDepth(24000);
    this.positionAmbient();
    this.scene.tweens.add({ targets: this.tint, fillAlpha: m.tintAlpha, duration: 1500 });
    this.tint.fillColor = m.tint;
  }

  setRain(on) {
    if (on === this.raining) return;
    this.raining = on;
    if (on && this.quality !== 'baja') this.rain.start(); else this.rain.stop();
    this.scene.tweens.add({ targets: this.rainShade, fillAlpha: on ? 0.22 : 0, duration: 1200 });
  }

  windGust() {
    this.gust.start();
    this.scene.time.delayedCall(1300, () => this.gust.stop());
  }

  spawnFlyer(kind) {
    if (this.quality === 'baja' || this.flyers.length > 4) return;
    const { w, horizonY } = this.proj;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const s = this.scene.add.image(dir > 0 ? -60 : w + 60, horizonY * (0.25 + Math.random() * 0.6), 'fly_' + kind, 0).setDepth(-990 + 30);
    const k = kind === 'butterfly' ? 0.45 : 0.6 + Math.random() * 0.4;
    s.setScale(k * (dir > 0 ? 1 : -1), k);
    this.flyers.push({ s, dir, v: (kind === 'butterfly' ? 50 : 110) + Math.random() * 60, t: Math.random() * 10, kind });
  }

  footDust(x, y) {
    if (this.quality === 'baja') return;
    this.dust.setDepth(19998);
    this.dust.emitParticleAt(x, y, 1);
  }

  splashAt(x, y) {
    this.splash.emitParticleAt(x, y, this.quality === 'baja' ? 3 : 7);
  }

  burst(x, y, tint, n = 10) {
    const m = this.quality === 'baja' ? 0.4 : 1;
    this.sparks.setParticleTint(tint);
    this.sparks.explode(Math.ceil(n * m), x, y);
  }

  smash(x, y, colors) {
    const m = this.quality === 'baja' ? 0.4 : 1;
    this.debris.setParticleTint(colors[Math.floor(Math.random() * colors.length)]);
    this.debris.explode(Math.ceil(18 * m), x, y);
  }

  turboFlame(x, y, depth) {
    this.flame.setDepth(depth);
    this.flame.emitParticleAt(x, y, this.quality === 'baja' ? 1 : 2);
  }

  update(dt, speed, turbo) {
    // aves y mariposas
    const m = this.ambientIndex >= 0 ? MAPS[this.ambientIndex] : null;
    if (m && m.flyers.length && Math.random() < dt * 0.35) this.spawnFlyer(m.flyers[Math.floor(Math.random() * m.flyers.length)]);
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i];
      f.t += dt;
      f.s.x += f.dir * f.v * dt;
      f.s.y += Math.sin(f.t * 3) * 12 * dt;
      f.s.setFrame(Math.floor(f.t * (f.kind === 'butterfly' ? 10 : 6)) & 1);
      if (f.s.x < -100 || f.s.x > this.proj.w + 100) { f.s.destroy(); this.flyers.splice(i, 1); }
    }
    // variación de luz entre árboles (Chiquitanía)
    if (m && m.mechanics.light) {
      this.lightT += dt;
      this.tint.fillAlpha = m.tintAlpha + Math.max(0, Math.sin(this.lightT * 0.9)) * 0.06;
    }

    const g = this.lines;
    g.clear();
    const intensity = turbo ? 1 : Math.max(0, (speed - 22) / 14) * 0.5;
    if (intensity <= 0.02 || this.quality === 'baja') return;
    const { cx, horizonY, w, h } = this.proj;
    const maxR = Math.hypot(w, h) * 0.6;
    for (const s of this.streaks) {
      s.r += dt * s.v * (turbo ? 2.6 : 1.4);
      if (s.r > 1) { s.r = 0.15 + Math.random() * 0.1; s.a = Math.random() * Math.PI * 2; }
      const r0 = s.r * maxR, r1 = r0 + 40 + s.r * 160;
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      g.lineStyle(2 + s.r * 3, 0xffffff, 0.35 * intensity * s.r);
      g.lineBetween(cx + ca * r0, horizonY + sa * r0 * 0.8, cx + ca * r1, horizonY + sa * r1 * 0.8);
    }
  }
}
