<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { RotateCcw, House, Target, Award } from 'lucide-vue-next';
import CoinIcon from './ui/CoinIcon.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import { ui } from '../store/ui.js';
import { save } from '../store/save.js';
import { MAPS } from '../game/config/maps.js';
import { getPursuer } from '../game/art/characters.js';

const emit = defineEmits(['retry', 'menu']);
const r = ui.result;
const sum = ui.summary;
const pursuer = getPursuer(r.pursuerId || save.selectedPursuer).name;
const title = sum.newRecord ? '¡NUEVO RÉCORD!' : r.cause === 'fall' ? '¡TE CAÍSTE!' : r.cause === 'capture' ? '¡TE ATRAPARON!' : '¡CHOCASTE!';
const shown = ref(0);
let raf;
onMounted(() => {
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 1200);
    shown.value = Math.floor(r.score * (1 - Math.pow(1 - k, 3)));
    if (k < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
});
onBeforeUnmount(() => cancelAnimationFrame(raf));
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
</script>

<template>
  <div class="overlay">
    <div class="panel box">
      <div class="left">
        <CharacterPreview :char-id="save.selectedChar" :acc="save.equipped" :anim="sum.newRecord ? 'victory' : 'idleFront'" :width="190" :height="236" />
      </div>
      <div class="right">
        <h2 class="outline-text title" :class="{ rec: sum.newRecord }">{{ title }}</h2>
        <div class="score display">{{ shown.toLocaleString('es') }}</div>
        <div class="sub">{{ sum.newRecord ? 'Récord anterior: ' + sum.prevBest.toLocaleString('es') : 'Récord: ' + save.bestScore.toLocaleString('es') }}</div>
        <div class="stats">
          <div><small>Distancia</small><b>{{ r.distance.toLocaleString('es') }} m</b></div>
          <div><small>Hojas</small><b class="c"><CoinIcon :size="22" />+{{ r.coins }}</b></div>
          <div><small>Tiempo</small><b>{{ mmss(r.time) }}</b></div>
          <div><small>Regiones</small><b>{{ r.regions }}</b></div>
        </div>
        <div v-if="r.cause === 'capture'" class="sub">{{ pursuer }} te alcanzó tras dos tropiezos.</div>
        <div v-if="r.practice" class="sub">Modo práctica: cuenta para misiones, pero no para récords.</div>
        <div class="maps"><span v-for="i in r.mapsVisited" :key="i" class="mapchip">{{ MAPS[i].short }}</span></div>
        <TransitionGroup name="pop" tag="div" class="list">
          <div v-for="(m, i) in sum.completed" :key="'m' + i" class="item mission"><Target :size="18" /> {{ m.text }} <span><CoinIcon :size="18" />+{{ m.reward }}</span></div>
          <div v-for="a in sum.achievements" :key="a.id" class="item ach"><Award :size="18" /> Logro: {{ a.name }} <span><CoinIcon :size="18" />+{{ a.reward }}</span></div>
        </TransitionGroup>
        <div class="btns">
          <button class="gbtn" @click="emit('retry')"><RotateCcw :size="24" :stroke-width="3" /> Otra vez</button>
          <button class="gbtn dark" @click="emit('menu')"><House :size="22" :stroke-width="3" /> Menú</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; display: grid; place-items: center; background: radial-gradient(circle, rgba(40, 10, 80, 0.4), rgba(10, 4, 30, 0.8)); padding: 16px; overflow: auto; }
.box { display: flex; align-items: center; gap: 10px; padding: 20px 26px; width: min(760px, 100%); animation: pop 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.3); }
.left { flex: none; }
.right { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.title { margin: 0; font-size: clamp(30px, 4.6vw, 46px); color: #ff8fa3; }
.title.rec { color: var(--gold); animation: pulse 0.9s infinite; }
.score { font-size: clamp(44px, 7vw, 68px); line-height: 1; color: #fff; text-shadow: 0 4px 0 var(--ink); }
.sub { color: var(--muted); font-weight: 800; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 6px; }
.stats div { padding: 8px 10px; border-radius: 12px; background: rgba(255, 255, 255, 0.08); }
.stats small { display: block; color: var(--muted); font-weight: 800; font-size: 12px; }
.stats b { font-family: var(--display); font-weight: 400; font-size: 20px; display: flex; align-items: center; gap: 4px; }
.stats .zone { font-size: 15px; }
.maps { display: flex; flex-wrap: wrap; gap: 6px; }
.mapchip { padding: 2px 10px; border-radius: 999px; background: rgba(46, 196, 182, 0.3); font-weight: 800; font-size: 13px; }
.list { display: flex; flex-direction: column; gap: 6px; }
.item { display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 12px; font-weight: 800; font-size: 14px; }
.item span { margin-left: auto; display: inline-flex; gap: 4px; align-items: center; font-family: var(--display); color: var(--gold); }
.mission { background: rgba(139, 92, 246, 0.35); }
.ach { background: rgba(255, 207, 51, 0.25); }
.btns { display: flex; gap: 12px; margin-top: 8px; }
.btns .gbtn { white-space: nowrap; }
.btns .gbtn:first-child { flex: 1; font-size: 24px; }
@media (max-width: 640px) {
  .box { flex-direction: column; padding: 16px; }
  .left :deep(.char-preview) { width: 120px !important; height: 150px !important; }
  .stats { grid-template-columns: repeat(2, 1fr); }
  .title, .score { text-align: center; }
  .sub { text-align: center; }
}
</style>
