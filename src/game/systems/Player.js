import {
  LANES, GRAVITY, JUMP_V, BOOTS_GRAVITY, BOOTS_JUMP_V, SLIDE_TIME, LANE_SWITCH_RATE,
  PLAYER_H, PLAYER_SLIDE_H
} from '../config/constants.js';
import { ANIMS, GAME_ANIMS } from '../art/poses.js';
import { bakeCharacterSheet, FRAME_H, FEET_Y, BAKE_RES } from '../art/characterRenderer.js';
import { getCharacter } from '../art/characters.js';
import { depthFor } from './Projection.js';

/** Hornea (una vez) el spritesheet y las animaciones de un personaje */
export function ensureSheet(sc, key, id, acc = {}) {
  if (sc.textures.exists(key)) return key;
  const sheet = bakeCharacterSheet(getCharacter(id), acc);
  const tex = sc.textures.addCanvas(key, sheet.canvas);
  for (const f of sheet.frames) tex.add(f.name, 0, f.x, f.y, f.w, f.h);
  for (const name of GAME_ANIMS) {
    const a = ANIMS[name];
    const frames = [];
    for (let i = 0; i < a.frames; i++) frames.push({ key, frame: name + '_' + i });
    if (sc.anims.exists(key + ':' + name)) sc.anims.remove(key + ':' + name);
    sc.anims.create({ key: key + ':' + name, frames, frameRate: a.fps, repeat: a.loop ? -1 : 0 });
  }
  return key;
}

/** Jugador: estado físico, carriles, animaciones horneadas y efectos visuales */
export class Player {
  constructor(scene, proj) {
    this.scene = scene;
    this.proj = proj;
    this.texKey = null;
    this.shadow = scene.add.image(0, 0, 'shadow').setOrigin(0.5, 0.5);
    this.sprite = scene.add.sprite(0, 0, '__DEFAULT');
    this.bubble = scene.add.image(0, 0, 'shield_bubble').setVisible(false).setBlendMode('ADD');
    this.aura = scene.add.image(0, 0, 'glow').setVisible(false).setBlendMode('ADD');
    this.refl = scene.add.image(0, 0, '__DEFAULT').setVisible(false).setFlipY(true).setAlpha(0.32).setDepth(-498);
    this.p = { x: 0, y: 0, s: 0 };
    this.reset();
  }

  /** Genera el spritesheet del personaje con sus accesorios */
  setCharacter(id, acc = {}) {
    const key = 'char_' + id + '_' + (acc.head || '-') + (acc.ears || '-') + (acc.back || '-');
    if (key === this.texKey) return;
    const sc = this.scene;
    const old = this.texKey;
    ensureSheet(sc, key, id, acc);
    this.texKey = key;
    this.sprite.setTexture(key, 'idle_0');
    this.sprite.setOrigin(0.5, FEET_Y / FRAME_H);
    this.current = null;
    this.play('run');
    // liberar memoria del personaje anterior
    if (old && old !== key && sc.textures.exists(old)) {
      for (const name of GAME_ANIMS) sc.anims.remove(old + ':' + name);
      sc.textures.remove(old);
    }
  }

  reset() {
    this.lane = 1;
    this.targetLane = 1;
    this.prevLane = 1;
    this.x = 0;
    this.y = 0;
    this.vy = 0;
    this.grounded = true;
    this.slideT = 0;
    this.slideQueued = false;
    this.jumpBuffer = 0;
    this.coyote = 0;
    this.lockT = 0;
    this.dead = false;
    this.falling = false;
    this.blink = 0;
    this.dodgeT = 0;
    this.landT = 0;
    this.stumbleT = 0;
    this.current = null;
    this.sprite.setAlpha(1).setVisible(true);
  }

  play(name, force = false) {
    if (!this.texKey) return;
    if (this.current === name && !force) return;
    this.current = name;
    this.sprite.play(this.texKey + ':' + name);
  }

  get height() {
    return this.slideT > 0 ? PLAYER_SLIDE_H : PLAYER_H;
  }

  // ------------------------------------------------- acciones
  move(dir) {
    if (this.dead || this.lockT > 0) return false;
    const t = Math.max(0, Math.min(2, this.targetLane + dir));
    if (t === this.targetLane) return false;
    this.prevLane = this.targetLane;
    this.targetLane = t;
    if (this.grounded && this.slideT <= 0) {
      this.dodgeT = 0.22;
      this.play(dir < 0 ? 'dodgeLeft' : 'dodgeRight', true);
    }
    return true;
  }

  jump(boots) {
    if (this.dead) return false;
    if (this.grounded || this.coyote > 0) {
      this.vy = boots ? BOOTS_JUMP_V : JUMP_V;
      this.grounded = false;
      this.coyote = 0;
      this.slideT = 0;
      this.jumpBuffer = 0;
      const g = boots ? BOOTS_GRAVITY : GRAVITY;
      const air = (2 * this.vy) / g;
      this.play('jump', true);
      this.sprite.anims.msPerFrame = (air * 1000) / ANIMS.jump.frames;
      return true;
    }
    this.jumpBuffer = 0.16;
    return false;
  }

  slide() {
    if (this.dead) return false;
    if (this.grounded) {
      const was = this.slideT > 0;
      this.slideT = SLIDE_TIME;
      if (!was) this.play('slide', true);
      return true;
    }
    // en el aire: caída rápida y deslizamiento al aterrizar
    this.vy = Math.min(this.vy, -24);
    this.slideQueued = true;
    return true;
  }

  stumble() {
    this.stumbleT = 0.55;
    this.targetLane = this.prevLane;
    this.play('stumble', true);
  }

  // ------------------------------------------------- actualización
  update(dt, ground, boots, speed, turbo) {
    const events = { landed: false, fell: false };
    if (this.lockT > 0) this.lockT -= dt;
    // carriles
    const tx = LANES[this.targetLane];
    this.x += (tx - this.x) * Math.min(1, dt * LANE_SWITCH_RATE);
    if (Math.abs(tx - this.x) < 0.02) { this.x = tx; this.lane = this.targetLane; }

    if (this.dead) {
      if (this.falling) {
        this.vy -= GRAVITY * dt;
        this.y += this.vy * dt;
      }
      return events;
    }

    const g = boots ? BOOTS_GRAVITY : GRAVITY;
    if (this.grounded) {
      if (ground === -Infinity) {
        // sobre un hueco: caer
        this.grounded = false;
        this.vy = 0;
      } else if (ground < this.y - 0.08) {
        this.grounded = false;
        this.vy = 0;
        this.coyote = 0.1;
      } else {
        this.y = ground;
      }
    }
    if (!this.grounded) {
      this.coyote -= dt;
      this.vy -= g * dt;
      this.y += this.vy * dt;
      const floor = ground === -Infinity ? -99 : ground;
      if (this.y <= floor && this.vy <= 0) {
        this.y = floor;
        this.grounded = true;
        this.vy = 0;
        events.landed = true;
        if (this.slideQueued) {
          this.slideQueued = false;
          this.slideT = SLIDE_TIME;
          this.play('slide', true);
        } else {
          this.landT = 0.14;
          this.play('land', true);
        }
        if (this.jumpBuffer > 0) events.bufferedJump = true;
      }
      if (this.y < -0.9) events.fell = true;
    }
    this.jumpBuffer -= dt;

    // máquina de estados de animación
    if (this.slideT > 0) {
      this.slideT -= dt;
      if (this.slideT <= 0) this.play(turbo ? 'sprint' : 'run');
    } else if (this.stumbleT > 0) {
      this.stumbleT -= dt;
    } else if (!this.grounded) {
      if (this.current !== 'jump') {
        this.play('jump', true);
        this.sprite.anims.msPerFrame = 90;
      }
    } else if (this.landT > 0) {
      this.landT -= dt;
    } else if (this.dodgeT > 0) {
      this.dodgeT -= dt;
    } else {
      this.play(turbo ? 'sprint' : 'run');
    }
    if (this.current === 'run' || this.current === 'sprint') {
      const base = this.current === 'sprint' ? 22 : 13;
      this.sprite.anims.msPerFrame = 1000 / (base * (0.75 + speed / 40));
    }
    return events;
  }

  die(fall) {
    this.dead = true;
    this.slideT = 0;
    if (fall) {
      this.falling = true;
      this.vy = -2;
      this.play('gameOver', true);
    } else {
      this.play('hit', true);
      this.sprite.once('animationcomplete', () => this.play('gameOver', true));
    }
  }

  render(time, effects) {
    const P = this.proj, p = this.p;
    const gy = Math.max(0, effects.groundY || 0);
    // sombra en el suelo
    P.project(this.x, gy, 0, p);
    const hAbove = Math.max(0, this.y - gy);
    const shadowK = Math.max(0.35, 1 - hAbove * 0.2);
    this.shadow.setPosition(p.x, p.y).setScale((p.s * 1.3 * shadowK) / 256, (p.s * 0.5 * shadowK) / 96).setDepth(depthFor(0) - 3).setVisible(!this.falling && effects.groundY !== -Infinity);

    P.project(this.x, this.y, 0, p);
    const k = (p.s * 0.0092) / BAKE_RES;
    this.sprite.setPosition(p.x, p.y).setScale(k).setDepth(depthFor(0) + 1);
    if (this.falling) this.sprite.setAlpha(Math.max(0, 1 + this.y / 2.5));
    else if (effects.invuln > 0) this.sprite.setAlpha(Math.sin(time * 40) > 0 ? 1 : 0.35);
    else this.sprite.setAlpha(1);

    // reflejo en el salar húmedo (efecto espejo)
    this.refl.setVisible(!!effects.wet && !this.falling);
    if (effects.wet) {
      P.project(this.x, -this.y, 0, p);
      const fr = this.sprite.frame;
      this.refl.setTexture(fr.texture.key, fr.name).setOrigin(0.5, 1 - FEET_Y / FRAME_H).setPosition(p.x, p.y).setScale(k);
    }
    this.bubble.setVisible(!!effects.shield && !this.dead);
    if (effects.shield) {
      P.project(this.x, this.y + 0.85, 0, p);
      this.bubble.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale((p.s / 130) * (1 + Math.sin(time * 5) * 0.03)).setDepth(depthFor(0) + 2).setAlpha(0.75);
    }
    this.aura.setVisible(!!effects.auraColor && !this.dead);
    if (effects.auraColor) {
      P.project(this.x, this.y + 0.9, 0, p);
      this.aura.setOrigin(0.5, 0.5).setPosition(p.x, p.y).setScale((p.s * 2.4) / 256 * (1 + Math.sin(time * 8) * 0.06)).setTint(effects.auraColor).setDepth(depthFor(0) - 2).setAlpha(0.55);
    }
  }
}
