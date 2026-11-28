// Store de Pinia "ui": estado de la interfaz (pantalla actual, HUD,
// notificaciones). Phaser envía datos por el EventBus y App.vue los guarda aquí;
// los componentes Vue (Hud, GameOver, Toasts…) muestran lo que hay en este store.
import { defineStore } from 'pinia';
import { markRaw } from 'vue';
import { pinia } from './pinia.js';
import { audio } from '../game/audio/AudioEngine.js';

let toastId = 0;

export const useUiStore = defineStore('ui', {
  state: () => ({
    screen: 'menu', // menu | select | pursuers | maps | shop | upgrades | missions | records | settings | credits | play | pause | over
    ready: false,
    game: null,
    hud: { score: 0, coins: 0, distance: 0, mult: 1, powers: [], warn: false, fps: 0 },
    result: null,
    practice: null,
    mapIndex: 0,
    summary: null,
    banner: null,
    toasts: []
  }),
  getters: {
    enJuego: (s) => ['play', 'pause', 'over'].includes(s.screen)
  },
  actions: {
    setGame(g) {
      this.game = markRaw(g);
    },
    go(screen) {
      audio.sfx('click');
      this.screen = screen;
    },
    toast(text, kind = 'info', ms = 2200) {
      const id = ++toastId;
      this.toasts.push({ id, text, kind });
      setTimeout(() => {
        const i = this.toasts.findIndex((t) => t.id === id);
        if (i >= 0) this.toasts.splice(i, 1);
      }, ms);
    }
  }
});

// Acceso directo al store (también fuera de componentes)
export const ui = useUiStore(pinia);
export const setGame = (g) => ui.setGame(g);
export const go = (screen) => ui.go(screen);
export const toast = (text, kind, ms) => ui.toast(text, kind, ms);
