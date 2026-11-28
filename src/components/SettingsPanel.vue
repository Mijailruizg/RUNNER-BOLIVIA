<script setup>
// Controles de configuración reutilizados en Ajustes y en el menú de pausa
import { Music, Volume2, Gauge } from 'lucide-vue-next';
import { save } from '../store/save.js';
import { audio } from '../game/audio/AudioEngine.js';
defineProps({ compact: Boolean });
const qualities = [['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']];
const sources = [['songs', 'Canciones'], ['synth', 'Sintetizada']];
</script>

<template>
  <div class="settings" :class="{ compact }">
    <label class="row">
      <span><Music :size="20" /> Música</span>
      <input type="range" min="0" max="1" step="0.05" v-model.number="save.settings.music" />
      <b>{{ Math.round(save.settings.music * 100) }}%</b>
    </label>
    <label class="row">
      <span><Volume2 :size="20" /> Efectos</span>
      <input type="range" min="0" max="1" step="0.05" v-model.number="save.settings.sfx" @change="audio.sfx('coin')" />
      <b>{{ Math.round(save.settings.sfx * 100) }}%</b>
    </label>
    <div class="row">
      <span><Music :size="20" /> Fuente</span>
      <div class="seg">
        <button v-for="[k, l] in sources" :key="k" :class="{ on: (save.settings.musicSource || 'songs') === k }" @click="save.settings.musicSource = k; audio.sfx('click')">{{ l }}</button>
      </div>
    </div>
    <p v-if="!compact" class="hint">Canciones: suena la canción de cada región en un pequeño reproductor de YouTube (requiere internet; en celular se usa la sintetizada para no tapar la pista). Sintetizada: música original generada por el juego, sin conexión.</p>
    <div class="row">
      <span><Gauge :size="20" /> Calidad</span>
      <div class="seg">
        <button v-for="[k, l] in qualities" :key="k" :class="{ on: save.settings.quality === k }" @click="save.settings.quality = k; audio.sfx('click')">{{ l }}</button>
      </div>
    </div>
    <label v-if="!compact" class="row toggle">
      <span>Mostrar FPS</span>
      <input type="checkbox" v-model="save.settings.showFps" />
      <i></i>
    </label>
  </div>
</template>

<style scoped>
.settings { display: flex; flex-direction: column; gap: 16px; }
.row { display: grid; grid-template-columns: 140px 1fr 56px; align-items: center; gap: 12px; font-weight: 800; font-size: 17px; }
.row span { display: inline-flex; align-items: center; gap: 8px; }
.row b { font-family: var(--display); font-weight: 400; text-align: right; }
.compact .row { grid-template-columns: 110px 1fr 50px; font-size: 15px; }
input[type='range'] { -webkit-appearance: none; appearance: none; height: 14px; border-radius: 8px; background: rgba(0, 0, 0, 0.4); border: 3px solid var(--ink); outline: none; }
input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff7b0, #ffcf33 50%, #ff9f1c); border: 3px solid var(--ink); cursor: pointer; }
input[type='range']::-moz-range-thumb { width: 24px; height: 24px; border-radius: 50%; background: #ffcf33; border: 3px solid var(--ink); }
.hint { margin: -6px 0 0; color: var(--muted); font-size: 12px; font-weight: 700; }
.seg { grid-column: span 2; display: flex; border: 3px solid var(--ink); border-radius: 14px; overflow: hidden; }
.seg button { flex: 1; padding: 8px; border: 0; background: rgba(0, 0, 0, 0.3); font-family: var(--display); font-size: 16px; cursor: pointer; color: var(--muted); }
.seg button.on { background: linear-gradient(180deg, #7fe3ff, #2aa7f5); color: #fff; }
.toggle input { display: none; }
.toggle i { grid-column: 3; justify-self: end; width: 56px; height: 30px; border-radius: 16px; border: 3px solid var(--ink); background: rgba(0, 0, 0, 0.4); position: relative; cursor: pointer; }
.toggle i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
.toggle input:checked + i { background: var(--green); }
.toggle input:checked + i::after { transform: translateX(26px); }
@media (max-width: 520px) { .row { grid-template-columns: 110px 1fr 46px; font-size: 15px; } }
</style>
