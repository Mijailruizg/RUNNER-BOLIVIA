<script setup>
import ScreenFrame from './ui/ScreenFrame.vue';
import PowerIcon from './ui/PowerIcon.vue';
import CoinIcon from './ui/CoinIcon.vue';
import { POWERUPS, POWERUP_IDS, UPGRADE_MAX, powerDuration } from '../game/config/constants.js';
import { save, buyUpgrade, UPGRADE_COSTS } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';


function buy(id) {
  if (buyUpgrade(id)) {
    audio.sfx('buy');
    toast(`${POWERUPS[id].name} mejorado a nivel ${save.upgrades[id]}`, 'gold');
  } else {
    audio.sfx('error');
    toast('No tienes suficientes hojas', 'error');
  }
}
</script>

<template>
  <ScreenFrame title="Mejoras" accent="#8ff0a6">
    <div class="list scroll">
      <div v-for="id in POWERUP_IDS" :key="id" class="row panel">
        <div class="icon" :style="{ '--c': POWERUPS[id].css }"><PowerIcon :id="id" :size="68" /></div>
        <div class="meta">
          <h3 class="display">{{ POWERUPS[id].name }}</h3>
          <p>{{ POWERUPS[id].desc }}</p>
          <div class="bar">
            <span v-for="i in UPGRADE_MAX" :key="i" :class="{ on: i <= save.upgrades[id] }" :style="{ '--c': POWERUPS[id].css }"></span>
            <b>{{ powerDuration(id, save.upgrades[id]).toFixed(1) }} s</b>
          </div>
        </div>
        <button v-if="save.upgrades[id] < UPGRADE_MAX" class="gbtn sm green" :disabled="save.coins < UPGRADE_COSTS[save.upgrades[id]]" @click="buy(id)">
          <CoinIcon :size="22" />{{ UPGRADE_COSTS[save.upgrades[id]].toLocaleString('es') }}
        </button>
        <span v-else class="max display">MÁX</span>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.list { display: flex; flex-direction: column; gap: 12px; padding: 4px; max-width: 900px; width: 100%; margin: 0 auto; }
.row { display: flex; align-items: center; gap: 16px; padding: 12px 18px; }
.icon { flex: none; width: 82px; height: 82px; display: grid; place-items: center; border-radius: 20px; background: radial-gradient(circle, color-mix(in srgb, var(--c) 45%, transparent), transparent 70%); }
.meta { flex: 1; min-width: 0; }
.meta h3 { margin: 0; font-size: 22px; font-weight: 400; }
.meta p { margin: 2px 0 8px; color: var(--muted); font-weight: 700; font-size: 14px; }
.bar { display: flex; align-items: center; gap: 6px; }
.bar span { width: 30px; height: 14px; border-radius: 6px; border: 2px solid var(--ink); background: rgba(255, 255, 255, 0.12); }
.bar span.on { background: var(--c); box-shadow: 0 0 10px var(--c); }
.bar b { margin-left: 8px; font-family: var(--display); font-weight: 400; color: #fff; }
.max { font-size: 24px; color: var(--gold); padding: 0 14px; }
@media (max-width: 560px) { .icon { width: 58px; height: 58px; } .icon :deep(img) { width: 50px; height: 50px; } .bar span { width: 18px; } .row { gap: 10px; padding: 10px 12px; } }
</style>
