import Phaser from 'phaser';
import { SPEED_START, SPEED_MAX, PLAYER_HALF_W, PLAYER_HALF_D, CAM_H, Z_FAR, POWERUPS, powerDuration } from '../config/constants.js';
import { MAPS, MAP_COUNT, SEGMENT_LENGTH, mapState, difficultyFor } from '../config/maps.js';
import { EventBus } from '../EventBus.js';
import PREMIUM from '../../data/premium.json' with { type: 'json' };

const hex = (c) => parseInt(c.slice(1), 16);
const TRAILS = Object.fromEntries(PREMIUM.efectos.map((f) => [f.id, f.colores.map(hex)]));
import { Projection, depthFor } from '../systems/Projection.js';
import { SpritePool } from '../systems/Pool.js';
import { Background } from '../systems/Background.js';
import { RoadRenderer } from '../systems/RoadRenderer.js';
import { World } from '../systems/World.js';
import { Player } from '../systems/Player.js';
import { Chaser } from '../systems/Chaser.js';
import { Effects } from '../systems/Effects.js';
import { MapAssets } from '../systems/MapAssets.js';
import { audio } from '../audio/AudioEngine.js';

const SPEED_CAP = 36;
const SMASH_COLORS = [0xff4b3e, 0xffffff, 0xffd43b, 0x2ec4b6, 0xa0703f];

/** Escena principal: modo "attract" (fondo del menú) y modo carrera infinita por Bolivia */
export class RunScene extends Phaser.Scene {
  constructor() {
    super('Run');
  }

  create() {
    this.proj = new Projection();
    this.pool = new SpritePool(this);
    this.assets = new MapAssets(this);
    this.weather = new Map();
    this.assets.ensureNow(0);
    this.bg = new Background(this, this.proj);
    this.road = new RoadRenderer(this, this.proj);
    this.world = new World(this, this.proj, this.pool);
    const wfn = (az) => this.weatherFor(Math.floor(Math.max(0, az) / SEGMENT_LENGTH));
    this.world.weatherAt = wfn;
    this.road.weatherAt = wfn;
    this.player = new Player(this, this.proj);
    this.chaser = new Chaser(this, this.proj);
    this.fx = new Effects(this, this.proj);
    this.tp = { x: 0, y: 0, s: 0 };
    this.distance = 0;
    this.speed = SPEED_START;
    this.mode = 'attract';
    this.settings = { quality: 'alta' };
    this.charId = 'evo';
    this.pursuerId = 'rodrigo';
    this.menuMap = 0;
    this.acc = {};
    this.releaseT = 0;

    this.onResize();
    this.scale.on('resize', this.onResize, this);
    this.setupInput();

    const bus = [
      ['start-run', (d) => { this.quitRun(); this.startRun(d); }],
      ['to-menu', () => { this.quitRun(); this.startAttract(); }],
      ['preview-character', (d) => this.previewCharacter(d)],
      ['settings', (s) => this.applySettings(s)]
    ];
    bus.forEach(([e, fn]) => EventBus.on(e, fn));
    this.events.once('shutdown', () => bus.forEach(([e, fn]) => EventBus.off(e, fn)));

    this.player.setCharacter(this.charId, this.acc);
    this.chaser.setPursuer(this.pursuerId);
    this.startAttract();
    EventBus.emit('game-ready');
  }

  powerColor(id) {
    return POWERUPS[id].color;
  }

  /** Clima por tramo (se decide una vez por visita y se mantiene) */
  weatherFor(segment) {
    let w = this.weather.get(segment);
    if (!w) {
      const m = MAPS[segment % MAP_COUNT].mechanics;
      w = { rain: Math.random() < (m.rain || 0), wet: Math.random() < (m.wet || 0) };
      this.weather.set(segment, w);
    }
    return w;
  }

  onResize() {
    // el juego trabaja en píxeles CSS; la cámara amplía ×DPR para dibujar nítido
    const dpr = this.game.dpr || 1;
    const width = this.scale.gameSize.width / dpr;
    const height = this.scale.gameSize.height / dpr;
    const cam = this.cameras.main;
    cam.setSize(this.scale.gameSize.width, this.scale.gameSize.height);
    cam.setZoom(dpr);
    cam.centerOn(width / 2, height / 2);
    this.proj.resize(width, height);
    this.bg.layout();
    this.fx.layout();
  }

  applySettings(s) {
    this.settings = { ...this.settings, ...s };
    this.applyQuality();
  }

  /** Calidad efectiva: la elegida en Ajustes, rebajada si el equipo no da los FPS */
  applyQuality() {
    const order = ['baja', 'media', 'alta'];
    const user = order.indexOf(this.settings.quality || 'alta');
    const q = order[Math.max(0, Math.min(user < 0 ? 2 : user, 2 - (this.perfDrop || 0)))];
    this.effQuality = q;
    this.fx.setQuality(q);
    this.road.step = q === 'alta' ? 2 : 3;
    this.world.density = q === 'baja' ? 0.7 : q === 'media' ? 0.85 : 1;
  }

  previewCharacter({ charId, acc, pursuerId, menuMap }) {
    this.charId = charId;
    this.acc = acc || {};
    if (pursuerId) this.pursuerId = pursuerId;
    const mapChanged = menuMap !== undefined && menuMap !== this.menuMap;
    if (menuMap !== undefined) this.menuMap = menuMap;
    if (this.mode === 'attract') {
      this.player.setCharacter(charId, this.acc);
      this.chaser.setPursuer(this.pursuerId);
      if (mapChanged) this.startAttract();
    }
  }

  // ------------------------------------------------------------ entrada
  setupInput() {
    const kb = this.input.keyboard;
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    kb.on('keydown', (e) => {
      if (this.mode !== 'play' || e.repeat) return;
      switch (e.code) {
        case 'ArrowLeft': case 'KeyA': this.act('left'); break;
        case 'ArrowRight': case 'KeyD': this.act('right'); break;
        case 'ArrowUp': case 'KeyW': case 'Space': this.act('jump'); break;
        case 'ArrowDown': case 'KeyS': this.act('slide'); break;
        default: break;
      }
    });
    let start = null;
    this.input.on('pointerdown', (p) => { start = { x: p.x, y: p.y, used: false }; });
    this.input.on('pointermove', (p) => {
      if (!start || start.used || !p.isDown) return;
      const dx = p.x - start.x, dy = p.y - start.y;
      const th = Math.max(24, Math.min(this.scale.width, this.scale.height) * 0.045);
      if (Math.abs(dx) < th && Math.abs(dy) < th) return;
      start.used = true;
      if (Math.abs(dx) > Math.abs(dy)) this.act(dx < 0 ? 'left' : 'right');
      else this.act(dy < 0 ? 'jump' : 'slide');
    });
    this.input.on('pointerup', () => { start = null; });
  }

  act(a) {
    if (this.mode !== 'play') return;
    const P = this.player;
    if (a === 'left' || a === 'right') {
      if (P.move(a === 'left' ? -1 : 1)) { audio.sfx('lane'); this.run.lanes++; }
    } else if (a === 'jump') {
      this.doJump();
    } else if (a === 'slide') {
      if (P.slide()) { audio.sfx('slide'); this.run.slides++; }
    }
  }

  doJump() {
    const boots = this.powers.boots > 0;
    if (this.player.jump(boots)) {
      audio.sfx(boots ? 'superjump' : 'jump');
      this.run.jumps++;
    }
  }

  // ------------------------------------------------------------ modos
  resetCommon(startDistance) {
    this.distance = startDistance;
    this.startDistance = startDistance;
    this.speed = SPEED_START;
    this.powers = { magnet: 0, shield: 0, boots: 0, turbo: 0, multiplier: 0 };
    this.powerTotals = {};
    this.invuln = 0;
    this.stumbleWarn = 0;
    this.slowT = 0;
    this.hudT = 0;
    this.gustT = 6;
    this.sway = 0;
    this.splashT = 0;
    this.weather.clear();
    const ms = mapState(startDistance);
    this.segment = ms.segment;
    this.mapIndex = ms.mapIndex;
    this.assets.ensureNow(ms.mapIndex);
    this.assets.ensureNow(ms.nextIndex);
    // primero se retiran objetos y fondos que usan texturas de otras regiones…
    this.world.reset(startDistance, false);
    this.player.reset();
    this.chaser.reset();
    this.fx.reset();
    this.bg.setBiome(ms.mapIndex, true);
    this.fx.setBiome(ms.mapIndex);
    this.applyWeather();
    // …y solo después se liberan esas texturas
    this.assets.release(new Set([ms.mapIndex, ms.nextIndex]), this.pool);
    this.proj.camX = 0;
    this.proj.camH = CAM_H;
    this.proj.curve = 0;
    this.proj.hill = 0;
  }

  applyWeather() {
    const w = this.weatherFor(this.segment);
    this.fx.setRain(w.rain);
    this.bg.setWet(w.wet);
    audio.setRain(w.rain);
  }

  startAttract() {
    if (this.scene.isPaused()) this.scene.resume();
    this.mode = 'attract';
    this.resetCommon(this.menuMap * SEGMENT_LENGTH + 2);
    this.world.reset(this.distance, false);
    this.player.setCharacter(this.charId, this.acc);
    this.player.play('run', true);
    this.autoT = 2;
    audio.playMusic('menu');
    audio.ambient(MAPS[this.mapIndex].ambient);
  }

  startRun(d) {
    if (this.scene.isPaused()) this.scene.resume();
    this.charId = d.charId;
    this.acc = d.acc || {};
    this.upgrades = d.upgrades || {};
    this.baseMult = d.baseMult || 1;
    this.pursuerId = d.pursuerId || this.pursuerId;
    this.boosts = d.boosts || [];
    this.revives = this.boosts.includes('revive') ? 1 : 0;
    this.vip = !!d.vip;
    this.trail = TRAILS[d.fx] || null;
    this.trailI = 0;
    this.practice = d.practiceMap !== undefined && d.practiceMap !== null;
    const start = this.practice ? d.practiceMap * SEGMENT_LENGTH + 2 : 0;
    this.resetCommon(start);
    this.world.reset(start, true);
    this.player.setCharacter(this.charId, this.acc);
    this.chaser.setPursuer(this.pursuerId);
    this.chaser.startRun();
    this.player.play('run', true);
    this.mode = 'play';
    this.score = 0;
    this.run = {
      coins: 0, jumps: 0, slides: 0, lanes: 0, powerups: 0, powerIds: {}, stumbles: 0, time: 0, smashed: 0,
      segments: new Set([this.segment]), mapMeters: new Array(MAP_COUNT).fill(0), mapLeaves: new Array(MAP_COUNT).fill(0),
      mapStumbles: new Array(MAP_COUNT).fill(0), completed: []
    };
    audio.playMusic(MAPS[this.mapIndex].music);
    audio.ambient(MAPS[this.mapIndex].ambient);
    audio.sfx('go');
    EventBus.emit('biome', { name: MAPS[this.mapIndex].name, index: this.mapIndex });
    for (const b of PREMIUM.potenciadores) if (b.poder && this.boosts.includes(b.id)) this.activatePower(b.poder, true);
    this.emitHud();
  }

  /**
   * Ajuste automático de rendimiento: si durante unos segundos el juego va por
   * debajo de ~48 FPS, baja primero la resolución interna y luego los efectos.
   * Nunca vuelve a subir en la misma sesión para evitar saltos.
   */
  autoPerf(delta) {
    const p = this.perf || (this.perf = { t: 0, frames: 0, slow: 0, cool: 3 });
    p.t += delta / 1000;
    p.frames++;
    if (p.t < 2) return;
    const fps = p.frames / p.t;
    p.t = 0;
    p.frames = 0;
    if (p.cool > 0) { p.cool -= 2; return; } // margen tras cargar o cambiar algo
    if (document.hidden) return;
    p.slow = fps < 48 ? p.slow + 1 : 0;
    if (p.slow < 2) return;
    p.slow = 0;
    p.cool = 4;
    const g = this.game;
    if (g.dpr > 1.01) {
      g.setDpr(g.dpr > 1.5 ? 1.5 : g.dpr > 1.25 ? 1.25 : 1);
    } else if ((this.perfDrop || 0) < 2) {
      this.perfDrop = (this.perfDrop || 0) + 1;
      this.applyQuality();
    }
  }

  // ------------------------------------------------------------ bucle
  update(time, delta) {
    this.autoPerf(delta);
    const dt = Math.min(delta / 1000, 1 / 20);
    const t = time / 1000;
    const P = this.player;
    const playing = this.mode === 'play';
    const ms = mapState(this.distance);
    const map = MAPS[ms.mapIndex];

    // velocidad: crece en la carrera y un poco por cada ciclo de 10 regiones, con límite
    if (playing) {
      const runM = this.distance - this.startDistance;
      const target = Math.min(SPEED_CAP, SPEED_START + (SPEED_MAX - SPEED_START) * (1 - Math.exp(-runM / 3200)) + ms.cycle * 1.2);
      this.speed += (target - this.speed) * Math.min(1, dt * 0.8);
      if (this.slowT > 0) this.slowT -= dt;
    } else if (this.mode === 'attract') {
      this.speed = 11;
    } else {
      this.speed = Math.max(0, this.speed - this.speed * dt * 6);
    }
    const turbo = this.powers.turbo > 0;
    const effSpeed = this.speed * (turbo ? 1.55 : 1) * (this.slowT > 0 ? 0.7 : 1);
    const step = effSpeed * dt;
    this.distance += step;
    if (playing) this.run.mapMeters[ms.mapIndex] += step;

    // precarga controlada de la siguiente región y liberación de las lejanas
    if (ms.toNext < 900) this.assets.prepare(ms.nextIndex);
    if (this.distance + Z_FAR + 30 > (ms.segment + 1) * SEGMENT_LENGTH) this.assets.ensureNow(ms.nextIndex);
    this.assets.tick(3);
    this.releaseT -= dt;
    if (this.releaseT <= 0) {
      this.releaseT = 3;
      const keep = new Set([ms.mapIndex, ms.nextIndex]);
      if (ms.into < 260) keep.add((ms.mapIndex + MAP_COUNT - 1) % MAP_COUNT);
      for (const i of this.bg.sets.keys()) keep.add(i); // fondos aún visibles
      if (this.bg.reflect) keep.add(this.bg.active);
      this.assets.release(keep, this.pool);
    }

    const runMeters = this.distance - (this.startDistance || 0);
    this.world.update(this.distance, effSpeed, difficultyFor(runMeters, ms.cycle), dt, this.mode !== 'dying' && this.mode !== 'over');

    // jugador y suelo
    const ground = this.groundAt();
    const ev = P.update(dt, ground, this.powers.boots > 0, effSpeed, turbo);
    if (playing) {
      if (ev.bufferedJump) this.doJump();
      if (ev.landed) {
        audio.sfx('land');
        this.project(P.x, P.y, 0);
        for (let i = 0; i < 5; i++) this.fx.footDust(this.tp.x + (Math.random() - 0.5) * 30, this.tp.y);
      }
      if (ev.fell) this.die(true);
      this.checkCollisions(t);
      this.checkPuddles(dt);
      this.mechanics(dt, map);
    }
    if (this.mode === 'attract') this.autoPilot(dt);
    this.collectibles(dt, t, ms.mapIndex);
    if (playing) this.tickPowers(dt);

    // perseguidor
    this.chaser.update(dt, P.x, playing);
    this.chaser.render(this.mode !== 'attract');

    // curvas y pendientes visuales (se anulan cerca del cambio de región)
    const edge = Math.min(1, ms.into / 80, ms.toNext / 80);
    const curveT = (map.mechanics.curve || 0) * 0.0007 * Math.sin(this.distance / 110 + 1) * edge;
    const hillT = (map.mechanics.hill || 0) * 0.00035 * Math.sin(this.distance / 140) * edge;
    this.proj.curve += (curveT - this.proj.curve) * Math.min(1, dt * 1.5);
    this.proj.hill += (hillT - this.proj.hill) * Math.min(1, dt * 1.5);

    // cámara
    if (this.sway > 0) this.sway -= dt;
    const swayX = this.sway > 0 ? Math.sin(this.sway * 9) * 0.35 * this.sway : 0;
    this.proj.camX += (P.x * 0.62 + swayX - this.proj.camX) * Math.min(1, dt * 7);
    const camTarget = CAM_H + Math.max(0, P.y) * 0.55;
    this.proj.camH += (camTarget - this.proj.camH) * Math.min(1, dt * 4);

    // cambio de región
    if (ms.segment !== this.segment) this.enterSegment(ms);

    // render
    this.bg.update(dt, effSpeed);
    this.road.draw(this.distance, this.world.gaps, this.world.decals);
    this.world.render(this.distance, t);
    const wet = this.weatherFor(ms.segment).wet;
    P.render(t, {
      groundY: ground,
      invuln: this.invuln,
      wet,
      shield: this.powers.shield > 0,
      auraColor: turbo ? 0xffb000 : this.powers.magnet > 0 ? 0x4caf50 : this.powers.multiplier > 0 ? 0xb36bff : this.powers.boots > 0 ? 0xff7a1a : 0
    });
    const dusty = map.mechanics.dust ? 3 : 1;
    if (!P.dead && P.grounded && P.slideT <= 0 && Math.random() < dt * 14 * dusty) {
      this.project(P.x + (Math.random() - 0.5) * 0.4, P.y, -0.2);
      this.fx.footDust(this.tp.x, this.tp.y);
    }
    if (turbo) {
      this.project(P.x, P.y + 0.6, -0.3);
      this.fx.turboFlame(this.tp.x, this.tp.y, depthFor(0) - 1);
    }
    if (playing && !P.dead && this.trail && Math.random() < dt * 30) {
      this.project(P.x + (Math.random() - 0.5) * 0.3, P.y + 0.3 + Math.random() * 0.6, -0.4);
      this.trailI = (this.trailI + 1) % this.trail.length;
      this.fx.burst(this.tp.x, this.tp.y, this.trail[this.trailI], 2);
    }
    if (playing && !P.dead && this.vip && Math.random() < dt * 6) {
      this.project(P.x + (Math.random() - 0.5) * 0.9, P.y + 0.4 + Math.random() * 1.4, 0);
      this.fx.burst(this.tp.x, this.tp.y, 0xffd23f, 1);
    }
    this.fx.update(dt, effSpeed, turbo);

    if (playing) {
      const mult = this.baseMult * (this.powers.multiplier > 0 ? 2 : 1);
      this.score += step * mult;
      this.run.time += dt;
      this.hudT -= dt;
      if (this.hudT <= 0) { this.hudT = 0.1; this.emitHud(); }
    }
  }

  enterSegment(ms) {
    const prevSeg = this.segment;
    this.segment = ms.segment;
    this.mapIndex = ms.mapIndex;
    this.assets.ensureNow(ms.mapIndex);
    this.bg.setBiome(ms.mapIndex);
    this.fx.setBiome(ms.mapIndex);
    this.applyWeather();
    const m = MAPS[ms.mapIndex];
    audio.ambient(m.ambient);
    if (this.mode === 'play') {
      // región completada (recorrida entera)
      if (prevSeg * SEGMENT_LENGTH >= this.startDistance - 5) this.run.completed.push(prevSeg % MAP_COUNT);
      this.run.segments.add(ms.segment);
      audio.playMusic(m.music);
      audio.sfx('biome');
      this.cameras.main.fadeOut(140, 255, 255, 255);
      this.cameras.main.once('camerafadeoutcomplete', () => this.cameras.main.fadeIn(380, 255, 255, 255));
      EventBus.emit('biome', { name: m.name, index: ms.mapIndex, cycle: ms.cycle });
      if (this.weatherFor(ms.segment).rain) EventBus.emit('toast', { text: m.id === 'santacruz' ? '¡Lluvia cruceña! Busca rutas elevadas' : '¡Empieza a llover!', kind: 'info' });
      if (this.weatherFor(ms.segment).wet) EventBus.emit('toast', { text: 'Temporada húmeda: ¡efecto espejo!', kind: 'info' });
    }
  }

  /** Mecánicas especiales por región */
  mechanics(dt, map) {
    if (map.mechanics.wind) {
      this.gustT -= dt;
      if (this.gustT <= 0) {
        this.gustT = 8 + Math.random() * 6;
        this.fx.windGust();
        this.sway = 1.2;
        audio.sfx('wind');
        EventBus.emit('toast', { text: '¡Ráfaga de viento!', kind: 'info' });
      }
    }
  }

  checkPuddles(dt) {
    this.splashT -= dt;
    const P = this.player;
    if (!P.grounded || this.splashT > 0) return;
    const raining = this.weatherFor(this.segment).rain;
    let wet = false;
    for (const d of this.world.decals) {
      if (d.type !== 'puddle') continue;
      const z0 = d.az - this.distance;
      if (z0 < 0.2 && z0 + d.len > -0.2 && Math.abs(P.x - d.x) < d.w / 2 + 0.3) { wet = true; break; }
    }
    if (wet || (raining && Math.random() < 0.08)) {
      this.splashT = wet ? 0.25 : 0.4;
      this.project(P.x, 0, 0);
      this.fx.splashAt(this.tp.x, this.tp.y);
      if (wet) audio.sfx('splash');
    }
  }

  project(x, y, z) {
    return this.proj.project(x, y, z, this.tp);
  }

  autoPilot(dt) {
    this.autoT -= dt;
    if (this.autoT <= 0) {
      this.autoT = 1.6 + Math.random() * 2.5;
      const r = Math.random();
      if (r < 0.6) this.player.move(Math.random() < 0.5 ? -1 : 1);
      else if (r < 0.85) this.player.jump(false);
      else this.player.slide();
    }
  }

  groundAt() {
    const P = this.player;
    let g = 0;
    for (const gp of this.world.gaps) {
      const z0 = gp.az - this.distance;
      const half = gp.style === 'pothole' ? 0.55 : 0.8;
      if (Math.abs(P.x - gp.x) < half && z0 < -0.2 && z0 + gp.len > 0.2) g = -Infinity;
    }
    for (const o of this.world.objects) {
      if (o.kind !== 'obs' || !(o.platform || o.ramp) || o.smashed) continue;
      const z0 = o.az - this.distance;
      const z1 = z0 + o.len;
      if (z0 > 0.35 || z1 < -0.35) continue;
      if (Math.abs(P.x - o.x) > o.halfW + 0.05) continue;
      const h = o.ramp ? o.yT * Math.min(1, Math.max(0, -z0 / o.len)) : o.yT;
      if (P.y >= h - (o.ramp ? 0.7 : 0.4)) g = g === -Infinity ? h : Math.max(g, h);
    }
    return g;
  }

  checkCollisions(t) {
    const P = this.player;
    if (P.dead) return;
    const ph = P.height;
    for (const o of this.world.objects) {
      if (o.kind !== 'obs' || o.ramp || o.smashed) continue;
      const z0 = o.az - this.distance;
      const z1 = z0 + o.len;
      const zOver = z0 < PLAYER_HALF_D && z1 > -PLAYER_HALF_D;
      const xOver = Math.abs(P.x - o.x) < o.halfW + PLAYER_HALF_W - 0.25;
      const yOver = P.y < o.yT - (o.platform ? 0.32 : 0.02) && P.y + ph > o.yB + 0.02;
      if (zOver && xOver && yOver && (!o.hitT || t - o.hitT > 0.7)) {
        const side = o.prevZ && !o.prevX;
        o.hitT = t;
        this.hit(o, side);
        if (P.dead) return;
      }
      o.prevZ = zOver;
      o.prevX = xOver;
    }
  }

  hit(o, side) {
    if (this.powers.turbo > 0 || this.invuln > 0) { this.smash(o); return; }
    if (side) {
      if (this.stumbleWarn > 0) { this.die(false, true); return; }
      this.stumbleWarn = 7;
      this.slowT = 1;
      this.run.stumbles++;
      this.run.mapStumbles[this.mapIndex]++;
      this.player.stumble();
      this.chaser.alert();
      audio.sfx('stumble');
      this.cameras.main.shake(180, 0.008);
      EventBus.emit('stumble');
      return;
    }
    if (this.powers.shield > 0) {
      this.powers.shield = 0;
      this.invuln = 1.3;
      this.run.mapStumbles[this.mapIndex]++;
      this.smash(o);
      audio.sfx('shieldBreak');
      this.cameras.main.flash(180, 120, 200, 255);
      return;
    }
    this.die(false);
  }

  smash(o) {
    if (o.smashed) return;
    o.smashed = true;
    this.run.smashed++;
    const sprites = [...o.sprites];
    if (o.front) sprites.push(o.front);
    const s0 = o.front || o.sprites[0];
    if (s0) this.fx.smash(s0.x, s0.y - s0.displayHeight * 0.4, SMASH_COLORS);
    audio.sfx('smash');
    this.tweens.add({ targets: sprites, alpha: 0, duration: 220, onComplete: () => this.world.remove(o) });
  }

  die(fall, captured = false) {
    if (this.player.dead) return;
    if (this.revives > 0 && this.mode === 'play') { this.useRevive(fall); return; }
    this.mode = 'dying';
    this.cause = fall ? 'fall' : captured ? 'capture' : 'crash';
    this.player.die(fall);
    if (!fall) {
      // choque de frente: el corredor se frena en seco y el perseguidor lo alcanza
      this.speed = 0;
      this.chaser.capture();
    }
    audio.sfx(fall ? 'fall' : 'crash');
    if (!fall) {
      this.cameras.main.shake(320, 0.018);
      this.cameras.main.flash(120, 255, 255, 255);
    }
    if (navigator.vibrate) { try { navigator.vibrate(fall ? 120 : 250); } catch (e) { /* no soportado */ } }
    this.emitHud();
    // tiempo para ver al perseguidor llegar y atrapar al corredor
    this.time.delayedCall(fall ? 1600 : 2600, () => this.finishRun());
  }

  /** Segunda oportunidad (premium): despeja el camino y el corredor sigue */
  useRevive(fall) {
    this.revives--;
    const P = this.player;
    for (const o of [...this.world.objects]) {
      const z = o.az - this.distance;
      if (o.kind === 'obs' && z > -3 && z < 30) this.world.remove(o);
    }
    this.world.gaps = this.world.gaps.filter((g) => {
      const z0 = g.az - this.distance;
      return z0 > 30 || z0 + g.len < -3;
    });
    if (fall) { P.y = 0; P.vy = 0; P.grounded = true; }
    P.stumbleT = 0;
    P.play('run', true);
    this.invuln = 2.5;
    this.stumbleWarn = 0;
    this.chaser.level = Math.min(this.chaser.level, 0.6);
    this.speed *= 0.85;
    this.project(P.x, P.y + 0.8, 0);
    this.fx.burst(this.tp.x, this.tp.y, 0xffd23f, 30);
    audio.sfx('powerup');
    EventBus.emit('revive');
    this.emitHud();
  }

  /** Si se sale o reinicia a mitad de carrera, se envía lo conseguido para que cuenten las misiones */
  quitRun() {
    if (this.mode !== 'play' && this.mode !== 'dying') return;
    this.mode = 'over';
    EventBus.emit('run-quit', { ...this.report(), cause: 'quit' });
  }

  finishRun() {
    if (this.mode !== 'dying') return;
    this.mode = 'over';
    audio.sfx('gameover');
    audio.stopAmbient();
    audio.setRain(false);
    EventBus.emit('run-over', this.report());
  }

  /** Estadísticas de la carrera actual (para misiones, logros y récords) */
  report() {
    const visited = [...new Set([...this.run.segments].map((s) => s % MAP_COUNT))];
    return {
      score: Math.floor(this.score),
      coins: this.run.coins,
      distance: Math.floor(this.distance - this.startDistance),
      totalDistance: Math.floor(this.distance),
      jumps: this.run.jumps,
      slides: this.run.slides,
      lanes: this.run.lanes,
      powerups: this.run.powerups,
      powerKinds: Object.keys(this.run.powerIds).length,
      stumbles: this.run.stumbles,
      smashed: this.run.smashed,
      time: Math.round(this.run.time),
      biome: MAPS[this.mapIndex].name,
      mapIndex: this.mapIndex,
      mapsVisited: visited,
      regions: this.run.segments.size,
      completedMaps: this.run.completed,
      mapMeters: this.run.mapMeters.map(Math.floor),
      mapLeaves: this.run.mapLeaves,
      mapStumbles: this.run.mapStumbles,
      cycle: mapState(this.distance).cycle,
      practice: this.practice,
      cause: this.cause,
      charId: this.charId,
      pursuerId: this.pursuerId,
      revivesLeft: this.revives || 0
    };
  }

  // ------------------------------------------------------------ objetos
  collectibles(dt, t, mapIndex) {
    const P = this.player;
    if (P.dead) return;
    const magnet = this.mode === 'play' && (this.powers.magnet > 0 || this.powers.turbo > 0);
    const k = Math.min(1, dt * 11);
    for (const o of this.world.objects) {
      if (o.dead || (o.kind !== 'coin' && o.kind !== 'power')) continue;
      const z = o.az - this.distance;
      if (z > 20 || z < -2) continue;
      if (o.kind === 'coin' && magnet && z < 16 && Math.abs(o.x - P.x) < 7.5) o.magnet = true;
      if (o.magnet) {
        o.x += (P.x - o.x) * k;
        o.y += (P.y + 0.9 - o.y) * k;
        // se acerca en coordenadas relativas al jugador: así no se queda atrás a alta velocidad
        const zr = o.az - this.distance;
        o.az = this.distance + zr + (0.1 - zr) * k;
      }
      const dz = o.az - this.distance;
      const near = o.magnet
        ? Math.abs(dz) < 1.2 && Math.abs(o.x - P.x) < 1.2 && Math.abs(o.y - (P.y + 0.9)) < 1.5
        : Math.abs(dz) < 0.8 && Math.abs(o.x - P.x) < 0.85 && o.y > P.y - 0.4 && o.y < P.y + P.height + 0.4;
      if (near) {
        if (this.mode !== 'play') continue;
        this.project(o.x, o.y, Math.max(0, dz));
        if (o.kind === 'coin') {
          this.run.coins++;
          this.run.mapLeaves[mapIndex]++;
          this.score += 10 * this.baseMult * (this.powers.multiplier > 0 ? 2 : 1);
          audio.sfx('coin');
          this.fx.burst(this.tp.x, this.tp.y, 0x8ff05a, 6);
        } else {
          this.activatePower(o.id);
          this.fx.burst(this.tp.x, this.tp.y, POWERUPS[o.id].color, 18);
        }
        this.world.remove(o);
      }
    }
  }

  activatePower(id, premium = false) {
    const dur = powerDuration(id, (this.upgrades && this.upgrades[id]) || 0);
    this.powers[id] = dur;
    this.powerTotals[id] = dur;
    if (!premium) {
      this.run.powerups++;
      this.run.powerIds[id] = true;
    }
    audio.sfx(id === 'shield' ? 'shield' : 'powerup');
    EventBus.emit('power', { id });
    this.emitHud();
  }

  tickPowers(dt) {
    for (const id in this.powers) {
      if (this.powers[id] > 0) {
        this.powers[id] -= dt;
        if (this.powers[id] <= 0) {
          this.powers[id] = 0;
          if (id === 'turbo') this.invuln = Math.max(this.invuln, 1.5);
        }
      }
    }
    if (this.invuln > 0) this.invuln -= dt;
    if (this.stumbleWarn > 0) this.stumbleWarn -= dt;
  }

  emitHud() {
    if (!this.run) return;
    const powers = [];
    for (const id in this.powers) if (this.powers[id] > 0) powers.push({ id, t: this.powers[id], total: this.powerTotals[id] });
    const ms = mapState(this.distance);
    EventBus.emit('hud', {
      score: Math.floor(this.score),
      coins: this.run.coins,
      distance: Math.floor(this.distance - this.startDistance),
      mult: this.baseMult * (this.powers.multiplier > 0 ? 2 : 1),
      powers,
      warn: this.stumbleWarn > 0,
      chase: this.chaser.level,
      mapName: MAPS[ms.mapIndex].name,
      nextName: MAPS[ms.nextIndex].short,
      toNext: Math.ceil(ms.toNext),
      cycle: ms.cycle,
      speed: Math.round(this.speed * 3.6),
      fps: Math.round(this.game.loop.actualFps),
      revives: this.revives || 0,
      run: this.mode === 'play' ? this.report() : null // progreso de misiones en vivo
    });
  }
}
