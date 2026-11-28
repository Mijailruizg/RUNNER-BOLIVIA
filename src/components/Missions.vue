<script setup>
import { ref, computed } from 'vue';
import { Target, Award, Gift, Lock } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CoinIcon from './ui/CoinIcon.vue';
import { save, missionText, ACHIEVEMENTS, baseMultiplier, dailyAvailable, claimDaily, dailyReward } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';

const tab = ref('missions');
const unlocked = computed(() => ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length);
const nextMult = computed(() => 3 - (save.missionsDone % 3));

function claim() {
  const r = claimDaily();
  if (r) { audio.sfx('buy'); toast(`+${r} hojas`, 'gold'); }
}
</script>

<template>
  <ScreenFrame title="Misiones" accent="#c7a8ff">
    <div class="tabs">
      <button class="gbtn sm" :class="tab === 'missions' ? 'violet' : 'dark'" @click="tab = 'missions'; audio.sfx('click')"><Target :size="18" /> Misiones</button>
      <button class="gbtn sm" :class="tab === 'ach' ? 'violet' : 'dark'" @click="tab = 'ach'; audio.sfx('click')"><Award :size="18" /> Logros {{ unlocked }}/{{ ACHIEVEMENTS.length }}</button>
    </div>

    <div v-if="tab === 'missions'" class="col scroll">
      <div class="mult panel">
        <div class="big display">x{{ baseMultiplier() }}</div>
        <div>
          <b>Multiplicador de puntuación</b>
          <p>Completa {{ nextMult }} misión(es) más para subir a x{{ baseMultiplier() + 1 }}. Llevas {{ save.missionsDone }} completadas.</p>
        </div>
      </div>
      <div v-for="m in save.missions" :key="m.id" class="mission panel">
        <Target :size="30" class="mi" />
        <div class="meta">
          <b>{{ missionText(m) }}</b>
          <div class="prog"><i :style="{ width: Math.min(100, (m.progress / m.target) * 100) + '%' }"></i><span>{{ Math.min(m.progress, m.target) }} / {{ m.target }}</span></div>
        </div>
        <div class="reward"><CoinIcon :size="22" />{{ m.reward }}</div>
      </div>
      <div class="daily panel">
        <Gift :size="30" class="mi" />
        <div class="meta">
          <b>Recompensa diaria</b>
          <p>Racha actual: {{ save.daily.streak }} día(s). Vuelve cada día para ganar más (hasta 700).</p>
        </div>
        <button class="gbtn sm green" :disabled="!dailyAvailable()" @click="claim"><CoinIcon :size="20" />{{ dailyAvailable() ? '+' + dailyReward() : 'Mañana' }}</button>
      </div>
    </div>

    <div v-else class="grid scroll">
      <div v-for="a in ACHIEVEMENTS" :key="a.id" class="ach panel" :class="{ done: save.achievements[a.id] }">
        <div class="medal"><Award v-if="save.achievements[a.id]" :size="30" /><Lock v-else :size="24" /></div>
        <b class="display">{{ a.name }}</b>
        <p>{{ a.desc }}</p>
        <span class="rw"><CoinIcon :size="18" />{{ a.reward }}</span>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.tabs { display: flex; gap: 10px; margin-bottom: 14px; }
.col { display: flex; flex-direction: column; gap: 12px; max-width: 860px; width: 100%; margin: 0 auto; padding: 4px; }
.mult { display: flex; gap: 16px; align-items: center; padding: 14px 18px; background: linear-gradient(135deg, #6d3df0, #ff3fa0); }
.mult .big { font-size: 48px; color: #fff; text-shadow: 0 4px 0 var(--ink); }
.mult p { margin: 2px 0 0; font-weight: 700; }
.mission, .daily { display: flex; align-items: center; gap: 14px; padding: 14px 18px; }
.mi { color: var(--violet); flex: none; }
.meta { flex: 1; min-width: 0; }
.meta b { font-size: 17px; }
.meta p { margin: 2px 0 0; color: var(--muted); font-weight: 700; font-size: 14px; }
.prog { position: relative; margin-top: 8px; height: 20px; border-radius: 10px; border: 3px solid var(--ink); background: rgba(0, 0, 0, 0.35); overflow: hidden; }
.prog i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #8b5cf6, #ff3fa0); }
.prog span { position: relative; display: block; text-align: center; font-size: 12px; font-weight: 900; line-height: 14px; }
.reward { display: flex; align-items: center; gap: 4px; font-family: var(--display); font-size: 20px; color: var(--gold); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; padding: 4px; align-content: start; }
.ach { padding: 14px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; opacity: 0.7; }
.ach.done { opacity: 1; box-shadow: 0 0 0 3px var(--gold) inset, 0 12px 26px rgba(0, 0, 0, 0.4); }
.medal { width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, 0.1); border: 3px solid var(--ink); color: var(--muted); }
.ach.done .medal { background: radial-gradient(circle at 35% 30%, #fff7b0, #ffd43b 45%, #f29f05); color: var(--ink); }
.ach b { font-size: 18px; font-weight: 400; }
.ach p { margin: 0; color: var(--muted); font-weight: 700; font-size: 13px; }
.rw { display: inline-flex; align-items: center; gap: 4px; font-family: var(--display); color: var(--gold); }
</style>
