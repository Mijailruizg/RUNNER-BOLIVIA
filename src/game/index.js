import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { RunScene } from './scenes/RunScene.js';

/** Crea la instancia de Phaser dentro del contenedor indicado por Vue */
/**
 * Densidad de píxeles: en celulares la pantalla tiene 2-3 píxeles reales por
 * píxel CSS. Se dibuja a esa resolución (máx. 2) para que no se vea pixelado.
 */
const PHONE = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) && Math.min(window.screen.width, window.screen.height) < 820;
// en celular se empieza en 1.5 (nítido y liviano); si los FPS bajan, el juego lo reduce solo
export const DPR = Math.max(1, Math.min(PHONE ? 1.5 : 2, window.devicePixelRatio || 1));
export const IS_PHONE = !!PHONE;

export function createGame(parent) {
  const cssW = Math.max(320, parent.clientWidth || window.innerWidth || 1280);
  const cssH = Math.max(320, parent.clientHeight || window.innerHeight || 720);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#1b1140',
    // tamaño mínimo: evita un framebuffer 0×0 si la página carga en una pestaña oculta
    // tamaño interno = tamaño en pantalla × DPR; el CSS estira el canvas al 100%
    scale: {
      mode: Phaser.Scale.NONE,
      width: Math.round(cssW * DPR),
      height: Math.round(cssH * DPR)
    },
    render: { antialias: true, powerPreference: 'high-performance', roundPixels: false },
    fps: { target: 60, smoothStep: true },
    input: { activePointers: 2 },
    audio: { noAudio: true },
    banner: false,
    scene: [BootScene, RunScene]
  });
  game.dpr = DPR;
  game.isPhone = IS_PHONE;
  game.refreshSize = watchResize(game, parent);
  /** Cambia la resolución interna (lo usa el ajuste automático de rendimiento) */
  game.setDpr = (v) => {
    game.dpr = Math.max(1, v);
    game.refreshSize();
  };
  return game;
}

/**
 * En celulares, al girar la pantalla o mostrar/ocultar la barra del navegador,
 * Phaser a veces no detecta el cambio de tamaño. Se fuerza el ajuste observando
 * el contenedor y los eventos de orientación.
 */
function watchResize(game, parent) {
  let pending = 0;
  const refresh = () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const d = game.dpr || 1;
      const w = Math.round(Math.max(320, parent.clientWidth || window.innerWidth) * d);
      const h = Math.round(Math.max(320, parent.clientHeight || window.innerHeight) * d);
      if (game.scale && (game.scale.width !== w || game.scale.height !== h)) game.scale.resize(w, h);
      else if (game.scale) game.scale.refresh();
    });
  };
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(parent);
  window.addEventListener('resize', refresh);
  window.addEventListener('orientationchange', () => { refresh(); setTimeout(refresh, 300); setTimeout(refresh, 800); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', refresh);
  return refresh;
}

export function pauseGame(game, on) {
  if (!game) return;
  if (on) game.scene.pause('Run');
  else game.scene.resume('Run');
}
