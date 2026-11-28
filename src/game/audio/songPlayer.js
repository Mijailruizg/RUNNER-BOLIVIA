// Música de fondo en MP3 por región, sin interfaz visible.
// Si existe public/assets/music/<región>.mp3 se usa ese archivo; si no,
// el juego muestra el pequeño reproductor de YouTube de esa región.
import { MAPS } from '../config/maps.js';

class SongPlayer {
  constructor() {
    this.el = null;
    this.url = null;
    this.mapIndex = -1;
    this.volume = 0.6;
    this.paused = false;
    this.request = 0;
    this.fileCache = {};
  }

  /** ¿Existe un MP3 en la carpeta del proyecto? (comprueba que sea audio de verdad) */
  async projectFile(map) {
    if (map.id in this.fileCache) return this.fileCache[map.id];
    let ok = false;
    try {
      const res = await fetch(import.meta.env.BASE_URL + map.song.file, { method: 'HEAD' });
      ok = res.ok && (res.headers.get('content-type') || '').startsWith('audio');
    } catch (e) { ok = false; }
    this.fileCache[map.id] = ok ? import.meta.env.BASE_URL + map.song.file : null;
    return this.fileCache[map.id];
  }

  async sourceFor(i) {
    const map = MAPS[i];
    const file = await this.projectFile(map);
    return file ? { url: file, own: false, name: map.song.file } : null;
  }

  /**
   * Reproduce la canción de la región. Devuelve true si hay MP3 sonando,
   * false si no hay archivo (el juego usa entonces la música sintetizada).
   */
  async play(i) {
    if (i === this.mapIndex && this.el) {
      if (!this.paused) this.el.play().catch(() => {});
      return true;
    }
    const req = ++this.request;
    const src = await this.sourceFor(i);
    if (req !== this.request) return !!src;
    this.stop();
    this.mapIndex = i;
    if (!src) return false;
    const el = new Audio(src.url);
    el.loop = true;
    el.volume = 0;
    this.el = el;
    this.url = src.own ? src.url : null;
    try {
      if (!this.paused) await el.play();
    } catch (e) {
      return false;
    }
    this.fade(this.volume, 900);
    return true;
  }

  fade(to, ms) {
    const el = this.el;
    if (!el) return;
    const from = el.volume;
    const t0 = performance.now();
    const stepFn = () => {
      if (this.el !== el) return;
      const k = Math.min(1, (performance.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) requestAnimationFrame(stepFn);
    };
    requestAnimationFrame(stepFn);
  }

  setPaused(p) {
    this.paused = p;
    if (!this.el) return;
    if (p) this.el.pause();
    else this.el.play().catch(() => {});
  }

  setVolume(v) {
    this.volume = v;
    if (this.el) this.el.volume = v;
  }

  stop() {
    this.request++;
    if (this.el) { this.el.pause(); this.el.src = ''; }
    if (this.url) URL.revokeObjectURL(this.url);
    this.el = null;
    this.url = null;
    this.mapIndex = -1;
  }

  /** Olvida la comprobación de archivos (tras elegir o quitar un MP3) */
  refresh() {
    this.fileCache = {};
    const i = this.mapIndex;
    if (i >= 0) { this.stop(); return i; }
    return -1;
  }
}

export const songPlayer = new SongPlayer();
