<script setup>
import { computed } from 'vue';
import { Trophy, Footprints, History } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import { save } from '../store/save.js';
import { getCharacter } from '../game/art/characters.js';

const s = computed(() => save.stats);
const fmtTime = (sec) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60;
  return h ? `${h}h ${m}m` : `${m}m ${x}s`;
};
const fmtDate = (d) => new Date(d).toLocaleDateString('es', { day: '2-digit', month: 'short' }) + ' ' + new Date(d).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
const stats = computed(() => [
  ['Partidas', s.value.runs],
  ['Distancia total', s.value.distance.toLocaleString('es') + ' m'],
  ['Hojas recogidas', s.value.coins.toLocaleString('es')],
  ['Saltos', s.value.jumps.toLocaleString('es')],
  ['Deslizamientos', s.value.slides.toLocaleString('es')],
  ['Cambios de carril', (s.value.lanes || 0).toLocaleString('es')],
  ['Potenciadores', s.value.powerups],
  ['Obstáculos destruidos', s.value.smashed],
  ['Choques', s.value.crashes],
  ['Caídas', s.value.falls],
  ['Tiempo jugado', fmtTime(s.value.playTime)],
  ['Misiones completadas', save.missionsDone]
]);
</script>

<template>
  <ScreenFrame title="Récords" accent="#7fe3ff">
    <div class="wrap scroll">
      <div class="bests">
        <div class="best panel gold"><Trophy :size="34" /><div><small>Mejor puntuación</small><b class="display">{{ save.bestScore.toLocaleString('es') }}</b></div></div>
        <div class="best panel cyan"><Footprints :size="34" /><div><small>Mayor distancia</small><b class="display">{{ save.bestDistance.toLocaleString('es') }} m</b></div></div>
      </div>
      <div class="stats panel">
        <div v-for="[k, v] in stats" :key="k" class="stat"><small>{{ k }}</small><b>{{ v }}</b></div>
      </div>
      <div class="hist panel">
        <h3 class="display"><History :size="20" /> Historial de partidas</h3>
        <p v-if="!save.history.length" class="empty">Aún no has corrido. ¡Pulsa JUGAR!</p>
        <table v-else>
          <thead><tr><th></th><th>Fecha</th><th>Puntos</th><th>Distancia</th><th>Hojas</th><th>Región final</th></tr></thead>
          <tbody>
            <tr v-for="(h, i) in save.history" :key="i">
              <td><CharacterPreview :char-id="h.charId" anim="idleFront" :width="30" :height="38" :podium="false" /></td>
              <td>{{ fmtDate(h.date) }}</td>
              <td class="n">{{ h.score.toLocaleString('es') }}</td>
              <td class="n">{{ h.distance.toLocaleString('es') }} m</td>
              <td class="n">{{ h.coins }}</td>
              <td>{{ h.biome }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { display: flex; flex-direction: column; gap: 14px; max-width: 980px; width: 100%; margin: 0 auto; padding: 4px; }
.bests { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.best { display: flex; align-items: center; gap: 14px; padding: 16px 20px; }
.best small { display: block; font-weight: 800; color: rgba(255, 255, 255, 0.85); }
.best b { font-size: 36px; font-weight: 400; }
.best.gold { background: linear-gradient(135deg, #ffb000, #ff6b3d); }
.best.cyan { background: linear-gradient(135deg, #19d3e6, #2a6cf5); }
.stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; padding: 16px; }
.stat { padding: 8px 12px; border-radius: 12px; background: rgba(255, 255, 255, 0.07); }
.stat small { display: block; color: var(--muted); font-weight: 800; font-size: 12px; }
.stat b { font-family: var(--display); font-weight: 400; font-size: 20px; }
.hist { padding: 16px; }
.hist h3 { margin: 0 0 10px; display: flex; gap: 8px; align-items: center; font-weight: 400; }
.empty { color: var(--muted); font-weight: 700; }
table { width: 100%; border-collapse: collapse; font-weight: 700; font-size: 14px; }
th { text-align: left; color: var(--muted); font-size: 12px; padding: 4px 8px; }
td { padding: 4px 8px; border-top: 1px solid var(--line); }
td.n { font-variant-numeric: tabular-nums; }
@media (max-width: 600px) { .bests { grid-template-columns: 1fr; } th:nth-child(6), td:nth-child(6), th:nth-child(2), td:nth-child(2) { display: none; } }
</style>
