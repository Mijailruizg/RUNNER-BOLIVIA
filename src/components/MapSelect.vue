<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { Lock, Image, MapPin, Music, Square, Play } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import { MAPS, SEGMENT_LENGTH } from '../game/config/maps.js';
import { save } from '../store/save.js';
import { toast } from '../store/ui.js';
import { mapThumb } from './ui/artCache.js';
import { audio } from '../game/audio/AudioEngine.js';

const emit = defineEmits(['play']);
const sel = ref(0);
const listening = ref(-1);

/** Escuchar la música típica de la región (composición original) */
function listen() {
  audio.unlock();
  if (listening.value === sel.value) {
    audio.playMusic('menu');
    listening.value = -1;
    return;
  }
  audio.playMusic(map.value.music);
  listening.value = sel.value;
}
onBeforeUnmount(() => { if (listening.value >= 0) audio.playMusic('menu'); });
const map = computed(() => MAPS[sel.value]);
const unlocked = (i) => i === 0 || save.mapsSeen.includes(i) || save.vip;
const fmt = (m) => Math.round(m || 0).toLocaleString('es') + ' m';

function setBg() {
  save.menuMap = sel.value;
  audio.sfx('click');
  toast(`Fondo del menú: ${map.value.short}`, 'info');
}
</script>

<template>
  <ScreenFrame title="Mapas de Bolivia" accent="#8ff0a6">
    <div class="wrap">
      <div class="list scroll">
        <button v-for="(m, i) in MAPS" :key="m.id" class="item" :class="{ on: sel === i, lock: !unlocked(i) }" @click="sel = i; audio.sfx('click')">
          <img :src="mapThumb(i)" alt="" />
          <span class="n display">{{ i + 1 }}</span>
          <span class="t">{{ m.short }}<small>{{ (i * SEGMENT_LENGTH).toLocaleString('es') }} m</small></span>
          <Lock v-if="!unlocked(i)" :size="16" class="lk" />
        </button>
      </div>
      <div class="detail panel">
        <img class="hero" :src="mapThumb(sel)" alt="" />
        <div class="body">
          <h2 class="outline-text">{{ map.name }}</h2>
          <p class="desc">{{ map.desc }}</p>
          <div class="facts">
            <div><small>Aparece a los</small><b>{{ (sel * SEGMENT_LENGTH).toLocaleString('es') }} m</b></div>
            <div><small>Ambiente</small><b>{{ map.ambienceText }}</b></div>
            <div><small>Mejor distancia aquí</small><b>{{ fmt(save.mapBest[sel]) }}</b></div>
            <div><small>Música</small><b>{{ MAPS[sel].genre }}</b></div>
            <div><small>Canción</small><b>{{ map.song.title }} · {{ map.song.artist }}</b></div>
            <div><small>Estado</small><b>{{ unlocked(sel) ? 'Desbloqueado' : 'Bloqueado' }}</b></div>
          </div>
          <div class="obs"><MapPin :size="16" /> <span v-for="o in map.obstaclesText" :key="o" class="tag">{{ o }}</span></div>
          <div class="btns">
            <button v-if="unlocked(sel)" class="gbtn green" @click="emit('play', sel)"><Play :size="20" :stroke-width="3" fill="currentColor" /> Practicar aquí</button>
            <button class="gbtn violet sm" @click="listen"><component :is="listening === sel ? Square : Music" :size="18" /> {{ listening === sel ? 'Detener música' : 'Escuchar música' }}</button>
            <button class="gbtn dark sm" :disabled="!unlocked(sel)" @click="setBg"><Image :size="18" /> {{ save.menuMap === sel ? 'Fondo actual' : 'Usar de fondo' }}</button>
          </div>
          <p class="note">{{ unlocked(sel) ? 'Región desbloqueada. La práctica empieza aquí y da hojas y cuenta para las misiones, pero no para los récords. El modo JUGAR siempre recorre las 10 regiones en orden desde Santa Cruz.' : 'Llega a esta región en una carrera para desbloquear la práctica y el fondo del menú.' }}</p>
        </div>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { flex: 1; display: grid; grid-template-columns: 300px 1fr; gap: 16px; min-height: 0; }
.list { display: flex; flex-direction: column; gap: 8px; padding: 4px; }
.item { position: relative; display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: 16px; border: 3px solid var(--ink); background: rgba(255, 255, 255, 0.07); cursor: pointer; text-align: left; transition: transform 0.15s; }
.item:hover { transform: translateX(4px); }
.item.on { background: rgba(143, 240, 166, 0.25); box-shadow: 0 0 0 3px var(--green); }
.item.lock img { filter: grayscale(0.9) brightness(0.6); }
.item img { width: 86px; height: 48px; border-radius: 10px; object-fit: cover; border: 2px solid var(--ink); }
.n { position: absolute; left: 10px; top: 6px; font-size: 16px; text-shadow: 0 2px 0 var(--ink); }
.t { display: flex; flex-direction: column; font-weight: 900; }
.t small { color: var(--muted); font-weight: 800; }
.lk { margin-left: auto; color: var(--muted); }
.detail { display: flex; flex-direction: column; overflow: auto; }
.hero { width: 100%; aspect-ratio: 16 / 7; object-fit: cover; border-radius: 19px 19px 0 0; border-bottom: 3px solid var(--ink); }
.body { padding: 14px 18px 18px; display: flex; flex-direction: column; gap: 10px; }
h2 { margin: 0; font-size: 34px; color: var(--gold); }
.desc { margin: 0; font-weight: 700; color: #efe7ff; }
.facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.facts div { padding: 8px 10px; border-radius: 12px; background: rgba(255, 255, 255, 0.08); }
.facts small { display: block; color: var(--muted); font-weight: 800; font-size: 12px; }
.facts b { font-family: var(--display); font-weight: 400; }
.obs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; color: var(--muted); }
.tag { padding: 3px 10px; border-radius: 999px; background: rgba(255, 207, 51, 0.2); color: #fff; font-weight: 800; font-size: 13px; }
.btns { display: flex; gap: 10px; flex-wrap: wrap; }
.note { margin: 0; color: var(--muted); font-weight: 700; font-size: 13px; }
@media (max-width: 820px), (max-aspect-ratio: 1/1) {
  .wrap { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  .list { flex-direction: row; overflow-x: auto; overflow-y: hidden; touch-action: pan-x; }
  .item { flex-direction: column; min-width: 100px; }
  .t { align-items: center; }
  .facts { grid-template-columns: 1fr; }
}
</style>
