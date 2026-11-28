<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { createGame, pauseGame } from './game/index.js';
import { EventBus } from './game/EventBus.js';
import { audio } from './game/audio/AudioEngine.js';
import { POWERUPS } from './game/config/constants.js';
import { ui, setGame, toast } from './store/ui.js';
import { save, applyRun, baseMultiplier, misionesEnVivo } from './store/save.js';
import MainMenu from './components/MainMenu.vue';
import CharacterSelect from './components/CharacterSelect.vue';
import Shop from './components/Shop.vue';
import Upgrades from './components/Upgrades.vue';
import Missions from './components/Missions.vue';
import Records from './components/Records.vue';
import Settings from './components/Settings.vue';
import Credits from './components/Credits.vue';
import PursuerSelect from './components/PursuerSelect.vue';
import MapSelect from './components/MapSelect.vue';
import PremiumShop from './components/PremiumShop.vue';
import Hud from './components/Hud.vue';
import PauseMenu from './components/PauseMenu.vue';
import GameOver from './components/GameOver.vue';
import Toasts from './components/Toasts.vue';
import { songPlayer } from './game/audio/songPlayer.js';
import RadioBolivia from './components/RadioBolivia.vue';
import Logo from './components/ui/Logo.vue';

const gameEl = ref(null);
const SCREENS = { menu: MainMenu, select: CharacterSelect, pursuers: PursuerSelect, maps: MapSelect, shop: Shop, upgrades: Upgrades, missions: Missions, records: Records, settings: Settings, credits: Credits, premium: PremiumShop };
const menuScreen = computed(() => SCREENS[ui.screen]);
const inGame = computed(() => ['play', 'pause', 'over'].includes(ui.screen));
// Canción de cada región: MP3 de public/assets/music/ si existe; si no, pequeño
// reproductor de YouTube (200×200, mínimo permitido). Si falla, música sintetizada.
const songsOn = computed(() => save.settings.musicSource !== 'synth' && (ui.screen === 'play' || ui.screen === 'pause'));
const ytOn = ref(false);
const ytClosed = ref(false);
async function syncSong() {
  if (!songsOn.value) {
    songPlayer.stop();
    ytOn.value = false;
    audio.setExternal(false);
    return;
  }
  songPlayer.setVolume(save.settings.music);
  songPlayer.setPaused(ui.screen === 'pause');
  const idx = ui.mapIndex;
  const ok = await songPlayer.play(idx);
  if (idx !== ui.mapIndex || !songsOn.value) return;
  if (ok) {
    ytOn.value = false;
    audio.setExternal(true);
  } else {
    ytOn.value = !ytClosed.value;
    if (!ytOn.value) audio.setExternal(false);
  }
}
function ytPlaying() { if (ytOn.value) audio.setExternal(true); }
function ytFailed(title) {
  ytOn.value = false;
  ytClosed.value = true;
  audio.setExternal(false);
  toast(`No se pudo reproducir "${title}". Suena la música sintetizada.`, 'info', 3000);
}
function ytClose() {
  ytOn.value = false;
  ytClosed.value = true;
  audio.setExternal(false);
}
watch(() => [songsOn.value, ui.mapIndex], syncSong);
watch(() => ui.screen, (s) => songPlayer.setPaused(s === 'pause'));
watch(() => save.settings.music, (v) => songPlayer.setVolume(v));

function sendPreview() {
  EventBus.emit('preview-character', { charId: save.selectedChar, acc: { ...save.equipped }, pursuerId: save.selectedPursuer, menuMap: save.menuMap });
}
function sendSettings() {
  audio.setMusicVolume(save.settings.music);
  audio.setSfxVolume(save.settings.sfx);
  EventBus.emit('settings', { ...save.settings });
}

let lastPractice = null;
// misiones ya avisadas durante la carrera actual (el premio se paga al terminar)
const avisadas = new Set();
function avisarMisiones(run) {
  for (const m of misionesEnVivo(run)) {
    if (avisadas.has(m.id)) continue;
    avisadas.add(m.id);
    audio.sfx('record');
    toast(`¡Misión cumplida! ${m.text} (+${m.reward} hojas)`, 'gold', 2600);
  }
}
/** Carrera abandonada (Salir o Reiniciar desde la pausa): igual cuenta para misiones */
function guardarAbandonada(r) {
  const res = applyRun(r);
  for (const m of res.completed) if (!avisadas.has(m.id)) toast(`Misión completada: ${m.text} (+${m.reward})`, 'gold', 2600);
  for (const a of res.achievements) toast(`Logro: ${a.name} (+${a.reward})`, 'gold', 2600);
}
function play(practiceMap = null) {
  if (typeof practiceMap !== 'number') practiceMap = null;
  lastPractice = practiceMap;
  audio.unlock();
  audio.sfx('click');
  ui.result = null;
  avisadas.clear();
  ui.screen = 'play';
  ui.hud = { score: 0, coins: 0, distance: 0, mult: baseMultiplier(), powers: [], warn: false, fps: 0, chase: 0, mapName: '', nextName: '', toNext: 1100 };
  ui.practice = practiceMap;
  ui.mapIndex = practiceMap || 0;
  ytClosed.value = false;
  // potenciadores premium: se gastan solo en carreras normales (no en práctica)
  const boosts = practiceMap === null ? save.takeBoosts() : [];
  if (boosts.length) toast('Potenciadores premium activados', 'gold', 1800);
  EventBus.emit('start-run', { boosts, vip: save.vip, fx: save.fx, charId: save.selectedChar, acc: { ...save.equipped }, upgrades: { ...save.upgrades }, baseMult: baseMultiplier(), pursuerId: save.selectedPursuer, practiceMap });
}
function pause() {
  if (ui.screen !== 'play') return;
  pauseGame(ui.game, true);
  audio.suspend(true);
  ui.screen = 'pause';
}
function resume() {
  if (ui.screen !== 'pause') return;
  audio.suspend(false);
  pauseGame(ui.game, false);
  ui.screen = 'play';
}
function restart() {
  audio.suspend(false);
  play(lastPractice);
}
function toMenu() {
  audio.suspend(false);
  audio.sfx('click');
  EventBus.emit('to-menu');
  ui.screen = 'menu';
}

const handlers = {
  'game-ready': () => { ui.ready = true; sendSettings(); sendPreview(); },
  hud: ({ run, ...d }) => {
    Object.assign(ui.hud, d);
    if (run) avisarMisiones(run);
  },
  'run-quit': (r) => {
    if (r.revivesLeft) save.refundBoost('revive');
    guardarAbandonada(r);
  },
  revive: () => toast('¡Segunda oportunidad! Sigue corriendo', 'gold', 2200),
  'run-over': (r) => {
    if (r.revivesLeft) save.refundBoost('revive');
    ui.result = r;
    ui.summary = applyRun(r);
    if (ui.summary.newRecord && r.score > 0) setTimeout(() => audio.sfx('record'), 500);
    ui.screen = 'over';
  },
  biome: ({ name, index }) => {
    if (typeof index === 'number') ui.mapIndex = index;
    ui.banner = name;
    setTimeout(() => { if (ui.banner === name) ui.banner = null; }, 2600);
  },
  power: ({ id }) => toast(`¡${POWERUPS[id].name}!`, 'power', 1400),
  stumble: () => toast('¡Cuidado! El perseguidor está cerca', 'error', 1600),
  toast: ({ text, kind }) => toast(text, kind || 'info', 1800)
};

function onKey(e) {
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (ui.screen === 'play') pause();
    else if (ui.screen === 'pause') resume();
  } else if ((e.code === 'Enter' || e.code === 'Space') && ui.screen === 'menu' && ui.ready) {
    e.preventDefault();
    play();
  }
}
function onVisibility() {
  if (document.hidden && ui.screen === 'play') pause();
}
function unlockOnce() {
  audio.unlock();
}

onMounted(() => {
  for (const k in handlers) EventBus.on(k, handlers[k]);
  setGame(createGame(gameEl.value));
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVisibility);
  // en celular solo "levantar el dedo" (touchend/pointerup/click) autoriza el audio
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlockOnce, true);
});
onBeforeUnmount(() => {
  for (const k in handlers) EventBus.off(k, handlers[k]);
  window.removeEventListener('keydown', onKey);
  document.removeEventListener('visibilitychange', onVisibility);
  if (ui.game) ui.game.destroy(true);
});

watch(() => [save.selectedChar, save.equipped.head, save.equipped.ears, save.equipped.back, save.selectedPursuer, save.menuMap], sendPreview);
watch(() => ({ ...save.settings }), sendSettings, { deep: true });

// exponer para pruebas automatizadas en el navegador
window.__rushland = { ui, save, EventBus };
</script>

<template>
  <div class="app">
    <div ref="gameEl" class="game-layer"></div>

    <div v-if="!inGame" class="shade" :class="{ deep: ui.screen !== 'menu' }"></div>

    <Transition name="screen" mode="out-in">
      <component :is="menuScreen" v-if="menuScreen && ui.ready" :key="ui.screen" class="layer" @play="play" />
    </Transition>

    <Hud v-if="ui.screen === 'play' || ui.screen === 'pause'" @pause="pause" />
    <RadioBolivia v-if="ytOn && songsOn" :map-index="ui.mapIndex" :paused="ui.screen === 'pause'" :volume="save.settings.music" @playing="ytPlaying" @failed="ytFailed" @close="ytClose" />
    <Transition name="fade"><PauseMenu v-if="ui.screen === 'pause'" @resume="resume" @restart="restart" @quit="toMenu" /></Transition>
    <GameOver v-if="ui.screen === 'over' && ui.result" @retry="restart" @menu="toMenu" />
    <Toasts />

    <Transition name="fade">
      <div v-if="!ui.ready" class="loader">
        <Logo :size="1" />
        <div class="spinner"></div>
        <p>Generando el mundo…</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.app { position: fixed; inset: 0; overflow: hidden; }
.game-layer { position: absolute; inset: 0; }
.game-layer :deep(canvas) { display: block; width: 100% !important; height: 100% !important; }
.layer { position: absolute; inset: 0; }
.shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(20, 8, 60, 0.15), rgba(20, 8, 60, 0.55)), linear-gradient(180deg, rgba(20, 8, 60, 0.35), transparent 30%, transparent 70%, rgba(20, 8, 60, 0.5)); transition: background 0.4s; }
.shade.deep { background: rgba(18, 8, 50, 0.72); backdrop-filter: blur(3px); }
.loader { position: absolute; inset: 0; z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; background: radial-gradient(circle at 50% 40%, #3a1f8f, #1b1140 70%); }
.loader p { font-weight: 800; color: var(--muted); }
.spinner { width: 46px; height: 46px; border-radius: 50%; border: 6px solid rgba(255, 255, 255, 0.15); border-top-color: var(--gold); animation: spin 0.8s linear infinite; }
@media (max-aspect-ratio: 1/1) { .shade { background: linear-gradient(180deg, rgba(20, 8, 60, 0.4), rgba(20, 8, 60, 0.55)); } }
</style>
