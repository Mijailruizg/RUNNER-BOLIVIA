<script setup>
// Reproductor pequeño de la canción de cada región (API oficial de YouTube).
// Las normas de YouTube exigen que el reproductor sea visible y de al menos
// 200×200 px: es el tamaño mínimo permitido. No se descarga ni extrae audio.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { X } from 'lucide-vue-next';
import { MAPS } from '../game/config/maps.js';

const props = defineProps({
  mapIndex: { type: Number, default: 0 },
  paused: { type: Boolean, default: false },
  volume: { type: Number, default: 0.6 }
});
const emit = defineEmits(['close', 'failed', 'playing']);

const song = computed(() => MAPS[props.mapIndex].song);
const holder = ref(null);
let player = null;
let apiPromise = null;
// Los navegadores bloquean el audio que arranca solo. Si el video no empieza,
// se reproduce en silencio y el sonido se activa con el siguiente toque o tecla.
const blocked = ref(false);
let checkTimer = null;
function isPlaying() { return player && player.getPlayerState && player.getPlayerState() === 1; }
function ensurePlaying() {
  clearTimeout(checkTimer);
  checkTimer = setTimeout(() => {
    if (!player || props.paused) return;
    if (!isPlaying() || (player.isMuted && player.isMuted())) {
      blocked.value = true;
      try { player.mute(); player.playVideo(); } catch (e) { /* nada */ }
    }
  }, 1500);
}
function onGesture() {
  if (!player || props.paused || !player.playVideo) return;
  if (!blocked.value && isPlaying()) return;
  try {
    player.unMute();
    player.setVolume(Math.round(props.volume * 100));
    player.playVideo();
  } catch (e) { /* nada */ }
  setTimeout(() => { if (isPlaying() && !(player.isMuted && player.isMuted())) blocked.value = false; }, 600);
}
// en celular solo "levantar el dedo" cuenta como permiso para el sonido
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

function loadApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => reject(new Error('sin conexión'));
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('tiempo agotado')), 12000);
  });
  return apiPromise;
}

async function load() {
  const s = song.value;
  try {
    await loadApi();
  } catch (e) {
    emit('failed', s.title);
    return;
  }
  if (player && player.loadVideoById) {
    player.loadVideoById({ videoId: s.youtube, startSeconds: s.start });
    player.setVolume(Math.round(props.volume * 100));
    if (!blocked.value) player.unMute();
    ensurePlaying();
    return;
  }
  player = new window.YT.Player(holder.value, {
    width: 200,
    height: 200,
    videoId: s.youtube,
    playerVars: { autoplay: 1, start: s.start, playsinline: 1, rel: 0, controls: 0, disablekb: 1, iv_load_policy: 3 },
    events: {
      onReady: (ev) => { ev.target.setVolume(Math.round(props.volume * 100)); ev.target.playVideo(); ensurePlaying(); },
      onStateChange: (ev) => {
        if (ev.data === 1) emit('playing');
        // al terminar vuelve a empezar desde el segundo elegido
        if (ev.data === 0) { ev.target.seekTo(song.value.start, true); ev.target.playVideo(); }
      },
      onError: (ev) => {
        if (import.meta.env.DEV) (window.__radioErrors = window.__radioErrors || []).push({ map: props.mapIndex, code: ev.data });
        emit('failed', song.value.title);
      }
    }
  });
  if (import.meta.env.DEV) window.__radioPlayer = player; // solo para pruebas en desarrollo
}

watch(() => props.mapIndex, load);
watch(() => props.paused, (p) => { if (player && player.pauseVideo) { if (p) player.pauseVideo(); else { player.playVideo(); ensurePlaying(); } } });
watch(() => props.volume, (v) => { if (player && player.setVolume) player.setVolume(Math.round(v * 100)); });
onMounted(() => {
  GESTURES.forEach((g) => window.addEventListener(g, onGesture, true));
  load();
});
onBeforeUnmount(() => {
  GESTURES.forEach((g) => window.removeEventListener(g, onGesture, true));
  clearTimeout(checkTimer);
  if (player && player.destroy) player.destroy();
  player = null;
});
</script>

<template>
  <div class="radio">
    <div ref="holder" class="video"></div>
    <div class="label">♪ {{ song.title }}</div>
    <div v-if="blocked" class="tap">🔊 {{ touch ? 'Toca el video para activar la música' : 'Toca la pantalla o pulsa una tecla para activar la música' }}</div>
    <button class="x" @click="emit('close')" aria-label="Cerrar música"><X :size="14" :stroke-width="3" /></button>
  </div>
</template>

<style scoped>
.radio { position: absolute; right: 10px; bottom: calc(10px + var(--safe-bottom)); z-index: 40; width: 200px; height: 200px; border-radius: 12px; overflow: hidden; border: 2px solid var(--ink); box-shadow: 0 6px 14px rgba(0, 0, 0, 0.45); background: #000; pointer-events: auto; }
.video { width: 200px; height: 200px; }
.radio :deep(iframe) { display: block; width: 200px; height: 200px; }
.label { position: absolute; left: 0; right: 0; bottom: 0; padding: 3px 8px; font-size: 11px; font-weight: 900; color: #fff; background: linear-gradient(transparent, rgba(0, 0, 0, 0.75)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; }
.tap { position: absolute; left: 0; right: 0; top: 0; padding: 6px 30px 6px 8px; font-size: 11px; font-weight: 900; color: #fff; background: rgba(27, 17, 64, 0.85); pointer-events: none; }
/* celular vertical: arriba a la derecha, sobre el cielo, para no tapar los carriles */
/* el hueco del cielo entre el HUD y el horizonte: ahí no aparecen obstáculos */
@media (max-width: 600px) and (max-aspect-ratio: 1/1) {
  .radio { bottom: auto; top: calc(168px + var(--safe-top)); right: 6px; }
}
/* celulares bajos (p. ej. 320×568): arriba del todo, junto al marcador */
@media (max-width: 600px) and (max-aspect-ratio: 1/1) and (max-height: 700px) {
  .radio { top: calc(56px + var(--safe-top)); }
}
/* celular horizontal (pantalla baja): arriba a la derecha bajo el HUD */
@media (max-height: 500px) and (min-aspect-ratio: 1/1) {
  .radio { bottom: auto; top: calc(70px + var(--safe-top)); right: 8px; }
}
.x { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 7px; border: 2px solid var(--ink); background: rgba(59, 42, 120, 0.9); color: #fff; cursor: pointer; }
</style>
