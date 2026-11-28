import Phaser from 'phaser';
import { PPU_HI, POWERUPS, POWERUP_IDS } from '../config/constants.js';
import { particleArt } from '../art/worldArt.js';
import { leafFrames, powerUpArt, extraParticles } from '../art/boliviaObjects.js';
import { flyerSheet } from '../art/boliviaScenery.js';
import { TEX_PPU } from '../systems/texRegistry.js';
import { EventBus } from '../EventBus.js';

export { TEX_PPU };

/**
 * Genera las texturas comunes a todas las regiones (hojas, potenciadores,
 * partículas, aves). Las texturas de cada mapa las genera MapAssets bajo demanda.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  put(key, canvas, ppu = PPU_HI) {
    if (this.textures.exists(key)) this.textures.remove(key);
    this.textures.addCanvas(key, canvas);
    TEX_PPU[key] = ppu;
  }

  preload() {
    // imágenes de potenciadores (public/assets/items); si alguna falla se usa el arte vectorial
    for (const id of POWERUP_IDS) if (POWERUPS[id].img) this.load.image('img_pw_' + id, POWERUPS[id].img);
    this.load.on('loaderror', (f) => console.warn('No se pudo cargar', f.src));
  }

  /** Burbuja coleccionable con la imagen del potenciador dentro */
  powerOrb(id) {
    const key = 'img_pw_' + id;
    if (!this.textures.exists(key)) return powerUpArt(id, 128);
    const img = this.textures.get(key).getSourceImage();
    const S = 128, c = document.createElement('canvas');
    c.width = c.height = S;
    const ctx = c.getContext('2d');
    const col = '#' + POWERUPS[id].color.toString(16).padStart(6, '0');
    const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.5);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.39, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
    const k = (S * 0.84) / Math.max(img.width, img.height);
    ctx.drawImage(img, S / 2 - (img.width * k) / 2, S / 2 - (img.height * k) / 2, img.width * k, img.height * k);
    // brillo de burbuja
    const shine = ctx.createLinearGradient(0, S * 0.1, 0, S * 0.5);
    shine.addColorStop(0, 'rgba(255,255,255,0.55)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine; ctx.beginPath(); ctx.ellipse(S * 0.45, S * 0.3, S * 0.26, S * 0.13, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = '#231733';
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.39, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = col;
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.43, 0, Math.PI * 2); ctx.stroke();
    return c;
  }

  create() {
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => this.build());
  }

  build() {
    // hoja de coca coleccionable (se mantiene la clave 'coin' por compatibilidad)
    const leaf = leafFrames(72, 8);
    if (this.textures.exists('coin')) this.textures.remove('coin');
    const tex = this.textures.addCanvas('coin', leaf);
    for (let i = 0; i < 8; i++) tex.add(i, 0, i * 72, 0, 72, 72);
    TEX_PPU.coin = 120;

    for (const id of POWERUP_IDS) this.put('pw_' + id, this.powerOrb(id), 150);
    const parts = { ...particleArt(), ...extraParticles() };
    for (const k in parts) this.put(k, parts[k], k === 'shield_bubble' ? 130 : PPU_HI);
    for (const kind of ['paraba', 'butterfly', 'gull', 'pigeon']) {
      const key = 'fly_' + kind;
      if (this.textures.exists(key)) this.textures.remove(key);
      const t = this.textures.addCanvas(key, flyerSheet(kind));
      t.add(0, 0, 0, 0, 64, 64);
      t.add(1, 0, 64, 0, 64, 64);
    }
    EventBus.emit('boot-complete');
    this.scene.start('Run');
  }
}
