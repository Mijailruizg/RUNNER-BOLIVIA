import { ensureSheet } from './Player.js';
import { FRAME_H, FEET_Y, BAKE_RES } from '../art/characterRenderer.js';
import { depthFor } from './Projection.js';

/**
 * Perseguidor (parodia ficticia): corre detrás del jugador al empezar y tras
 * un tropiezo. `level` (0..1) es la cercanía que muestra la barra del HUD.
 * Un segundo tropiezo con el perseguidor cerca = captura.
 */
export class Chaser {
  constructor(scene, proj) {
    this.scene = scene;
    this.proj = proj;
    this.sprite = scene.add.sprite(0, 0, '__DEFAULT').setVisible(false);
    this.shadow = scene.add.image(0, 0, 'shadow').setOrigin(0.5, 0.5).setVisible(false);
    this.p = { x: 0, y: 0, s: 0 };
    this.key = null;
    this.reset();
  }

  setPursuer(id) {
    const key = 'chaser_' + id;
    if (key === this.key) return;
    ensureSheet(this.scene, key, id, {});
    this.key = key;
    this.sprite.setTexture(key, 'run_0').setOrigin(0.5, FEET_Y / FRAME_H);
    this.anim = null;
  }

  play(name) {
    if (!this.key || this.anim === name) return;
    this.anim = name;
    this.sprite.play(this.key + ':' + name);
  }

  reset() {
    this.level = 0;
    this.x = 0;
    this.side = -1;
    this.capturing = false;
    this.captureT = 0;
    this.z = -3;
    this.alpha = 0;
  }

  /** Al empezar la carrera: aparece detrás y el corredor se le escapa */
  startRun() {
    this.level = 0.85;
    this.capturing = false;
    this.z = -2.2;
  }

  /** Tropiezo: el perseguidor entra por detrás y se pone justo a espaldas del corredor */
  alert() {
    if (this.level < 0.3) this.z = Math.min(this.z, -2.4); // entra desde fuera de la pantalla
    this.level = 1;
  }

  capture() {
    // aparece por detrás (borde inferior) y camina hasta el corredor
    if (this.z < -1.7) this.z = -1.7;
    this.alpha = Math.max(this.alpha, 0.6);
    this.capturing = true;
    this.captureT = 0;
    this.level = 1;
    this.play('capture');
  }

  update(dt, playerX, decay) {
    if (this.capturing) {
      this.captureT += dt;
    } else if (decay) {
      // el corredor se va alejando poco a poco (unos 7 s hasta perderlo de vista)
      this.level = Math.max(0, this.level - dt / 7);
    }
    // va un poco al costado para no tapar al corredor (hacia el centro de la pista)
    if (Math.abs(playerX) > 0.5) this.side = playerX > 0 ? -1 : 1;
    const targetX = this.capturing ? playerX : playerX + this.side * 1.15;
    this.x += (targetX - this.x) * Math.min(1, dt * (this.capturing ? 8 : 3.5));
    // cerca = justo detrás (z ≈ -0.9); lejos = sale por abajo de la pantalla (z ≈ -2.9)
    const targetZ = this.capturing ? -0.45 : -0.9 - (1 - this.level) * 2;
    const speed = this.capturing ? 2.2 : targetZ > this.z ? 2.6 : 1.6;
    this.z += (targetZ - this.z) * Math.min(1, dt * speed);
    const want = this.capturing ? 1 : Math.min(1, this.level / 0.25);
    this.alpha += (want - this.alpha) * Math.min(1, dt * 5);
    if (!this.capturing) this.play(this.level > 0.6 ? 'sprint' : 'run');
  }

  render(visible) {
    const show = visible && this.key && this.alpha > 0.03 && this.z > -2.8;
    this.sprite.setVisible(!!show);
    this.shadow.setVisible(!!show);
    if (!show) return;
    const P = this.proj, p = this.p;
    P.project(this.x, 0, this.z, p);
    this.shadow.setPosition(p.x, p.y).setScale((p.s * 1.2) / 256, (p.s * 0.45) / 96).setDepth(depthFor(this.z) - 3).setAlpha(this.alpha);
    this.sprite.setPosition(p.x, p.y).setScale((p.s * 0.0092) / BAKE_RES).setDepth(depthFor(this.z) + 1).setAlpha(this.alpha);
  }
}
