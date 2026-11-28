<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Pause, Crown, HeartPulse } from 'lucide-vue-next';
import CoinIcon from './ui/CoinIcon.vue';
import PowerIcon from './ui/PowerIcon.vue';
import { ui } from '../store/ui.js';
import { save } from '../store/save.js';
import { POWERUPS } from '../game/config/constants.js';
import { getPursuer } from '../game/art/characters.js';
const pursuerName = getPursuer(save.selectedPursuer).name.split(' ')[0];

const emit = defineEmits(['pause']);
const showHint = ref(true);
const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
let t;
onMounted(() => { t = setTimeout(() => (showHint.value = false), 4500); });
onBeforeUnmount(() => clearTimeout(t));

const R = 24;
const C = 2 * Math.PI * R;
</script>

<template>
  <div class="hud">
    <div class="tl">
      <div class="score outline-text">{{ ui.hud.score.toLocaleString('es') }}</div>
      <div class="sub">
        <span class="dist">{{ ui.hud.distance.toLocaleString('es') }} m</span>
        <span class="mult" :class="{ boosted: ui.hud.powers.some((p) => p.id === 'multiplier') }">x{{ ui.hud.mult }}</span>
      </div>
      <div v-if="save.bestScore && ui.hud.score > save.bestScore && ui.practice === null" class="newbest">¡NUEVO RÉCORD!</div>
    </div>
    <div class="region">
      <div class="mapname display">{{ ui.hud.mapName }}<small v-if="ui.hud.cycle"> · vuelta {{ ui.hud.cycle + 1 }}</small></div>
      <div class="next" :class="{ soon: ui.hud.toNext < 200 }">Próxima región: <b>{{ ui.hud.nextName }}</b> en {{ ui.hud.toNext }} m</div>
      <div class="chase" :class="{ hot: ui.hud.chase > 0.6 }">
        <span>{{ pursuerName }}</span>
        <i><em :style="{ width: Math.round(ui.hud.chase * 100) + '%' }"></em></i>
      </div>
    </div>
    <div class="tr">
      <div v-if="save.vip" class="chip vip"><Crown :size="20" /> VIP</div>
      <div v-if="ui.hud.revives" class="chip revive" title="Segunda oportunidad"><HeartPulse :size="22" /> {{ ui.hud.revives }}</div>
      <div class="chip coins"><CoinIcon :size="30" /><span :key="ui.hud.coins" class="bump">{{ ui.hud.coins }}</span></div>
      <button class="gbtn dark round pause" @click="emit('pause')" aria-label="Pausa"><Pause :size="26" :stroke-width="3" fill="currentColor" /></button>
    </div>

    <TransitionGroup name="pw" tag="div" class="powers">
      <div v-for="p in ui.hud.powers" :key="p.id" class="pw" :class="{ ending: p.t < 2 }">
        <svg :width="64" :height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" :r="R" fill="rgba(20,10,50,0.75)" stroke="#1d1530" stroke-width="8" />
          <circle cx="32" cy="32" :r="R" fill="none" :stroke="POWERUPS[p.id].css" stroke-width="5" stroke-linecap="round"
            :stroke-dasharray="C" :stroke-dashoffset="C * (1 - p.t / p.total)" transform="rotate(-90 32 32)" />
        </svg>
        <PowerIcon :id="p.id" :size="44" class="pi" />
        <small>{{ Math.ceil(p.t) }}s</small>
      </div>
    </TransitionGroup>

    <Transition name="pop">
      <div v-if="ui.banner" :key="ui.banner" class="banner outline-text">{{ ui.banner }}</div>
    </Transition>

    <Transition name="fade">
      <div v-if="showHint" class="hint">
        <template v-if="touch">Desliza ← → para cambiar de carril · ↑ saltar · ↓ deslizarte</template>
        <template v-else><kbd>←</kbd><kbd>→</kbd> carril · <kbd>↑</kbd>/<kbd>Espacio</kbd> saltar · <kbd>↓</kbd> deslizar · <kbd>Esc</kbd> pausa</template>
      </div>
    </Transition>

    <div class="warn" :class="{ on: ui.hud.warn }"></div>
    <div v-if="save.settings.showFps" class="fps">{{ ui.hud.fps }} FPS</div>
  </div>
</template>

<style scoped>
.hud { position: absolute; inset: 0; pointer-events: none; padding: calc(12px + var(--safe-top)) 16px calc(12px + var(--safe-bottom)); }
.tl { position: absolute; left: 16px; top: calc(10px + var(--safe-top)); }
.score { font-size: clamp(34px, 5.4vw, 54px); line-height: 1; font-variant-numeric: tabular-nums; }
.sub { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
.dist { font-family: var(--display); font-size: 20px; padding: 2px 12px; border-radius: 999px; background: rgba(20, 10, 50, 0.65); border: 3px solid var(--ink); }
.mult { font-family: var(--display); font-size: 20px; padding: 2px 10px; border-radius: 999px; background: #8b5cf6; border: 3px solid var(--ink); }
.mult.boosted { background: #ff3fa0; animation: pulse 0.6s infinite; }
.newbest { margin-top: 8px; display: inline-block; font-family: var(--display); padding: 2px 12px; border-radius: 10px; background: var(--gold); color: var(--ink); border: 3px solid var(--ink); animation: pulse 0.8s infinite; }
.tr { position: absolute; right: 16px; top: calc(10px + var(--safe-top)); display: flex; gap: 10px; align-items: center; }
.coins { font-size: 26px; }
.bump { display: inline-block; animation: pop 0.25s; }
.pause { pointer-events: auto; }
.region { position: absolute; left: 50%; top: calc(10px + var(--safe-top)); transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 4px; width: min(46vw, 360px); }
.mapname { font-size: 18px; padding: 2px 14px; border-radius: 999px; background: rgba(20, 10, 50, 0.7); border: 3px solid var(--ink); white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.mapname small { font-size: 13px; color: var(--gold); }
.next { font-size: 12px; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8); }
.next.soon { color: var(--gold); animation: pulse 0.6s infinite; }
.chase { display: flex; align-items: center; gap: 6px; width: 100%; font-size: 11px; font-weight: 900; text-shadow: 0 1px 2px #000; }
.chase i { flex: 1; height: 10px; border-radius: 6px; background: rgba(0, 0, 0, 0.45); border: 2px solid var(--ink); overflow: hidden; }
.chase em { display: block; height: 100%; background: linear-gradient(90deg, #3fa9ff, #ff4b5c); transition: width 0.2s; }
.chase.hot em { animation: pulse 0.4s infinite; }
.powers { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 8px; }
.pw { position: relative; width: 64px; height: 64px; }
.pw .pi { position: absolute; left: 10px; top: 10px; }
.pw small { position: absolute; right: -6px; bottom: -4px; font-family: var(--display); font-size: 14px; padding: 0 6px; border-radius: 8px; background: var(--ink); }
.pw.ending { animation: pulse 0.4s infinite; }
.pw-enter-active { animation: pop 0.4s; }
.pw-leave-active { transition: all 0.25s; }
.pw-leave-to { opacity: 0; transform: scale(0.5); }
.banner { position: absolute; left: 50%; top: 18%; transform: translateX(-50%); font-size: clamp(30px, 5vw, 56px); white-space: nowrap; color: var(--gold); }
.hint { position: absolute; left: 50%; bottom: calc(22px + var(--safe-bottom)); transform: translateX(-50%); padding: 8px 18px; border-radius: 16px; background: rgba(20, 10, 50, 0.7); border: 3px solid var(--ink); font-weight: 800; white-space: nowrap; font-size: 15px; }
kbd { display: inline-block; padding: 0 6px; margin: 0 2px; border-radius: 6px; background: rgba(255, 255, 255, 0.15); border: 2px solid rgba(255, 255, 255, 0.3); font-family: var(--body); font-weight: 900; }
.warn { position: absolute; inset: 0; box-shadow: inset 0 0 120px 30px rgba(255, 40, 60, 0.7); opacity: 0; transition: opacity 0.3s; }
.warn.on { animation: warn 0.7s ease-in-out infinite; }
@keyframes warn { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.9; } }
.fps { position: absolute; right: 16px; bottom: calc(10px + var(--safe-bottom)); font-weight: 900; font-size: 13px; padding: 2px 8px; border-radius: 8px; background: rgba(0, 0, 0, 0.5); }
/* ---------- celulares (vertical): todo más compacto y sin solaparse ---------- */
@media (max-width: 600px) {
  .tl { left: 10px; top: calc(8px + var(--safe-top)); }
  .score { font-size: clamp(24px, 8vw, 34px); }
  .sub { gap: 5px; margin-top: 4px; }
  .dist, .mult { font-size: clamp(12px, 3.6vw, 15px); padding: 1px 8px; border-width: 2px; }
  .newbest { margin-top: 5px; font-size: 11px; padding: 1px 8px; border-width: 2px; }
  .tr { right: 10px; top: calc(8px + var(--safe-top)); gap: 6px; }
  .tr .chip { font-size: 16px; padding: 2px 10px 2px 4px; }
  .tr .chip :deep(img), .tr .chip :deep(canvas), .tr .chip :deep(svg) { width: 22px; height: 22px; }
  .pause { width: 42px; height: 42px; padding: 0; }
  .pause :deep(svg) { width: 20px; height: 20px; }
  .region { top: calc(112px + var(--safe-top)); width: min(84vw, 340px); gap: 2px; }
  .mapname { font-size: clamp(13px, 4vw, 16px); padding: 1px 12px; border-width: 2px; }
  .next { font-size: 11px; }
  .chase { font-size: 10px; }
  .chase i { height: 8px; }
  .powers { left: 8px; top: 58%; gap: 4px; }
  .pw { transform: scale(0.78); transform-origin: left center; margin: -7px 0; }
  .banner { top: 50%; font-size: clamp(22px, 7vw, 34px); }
  .hint { white-space: normal; width: 92%; text-align: center; font-size: 12px; padding: 6px 10px; }
}
/* celulares bajos en vertical: la música de YouTube va arriba a la derecha,
   así que el cartel de la región se pega a la izquierda para no quedar debajo */
@media (max-width: 600px) and (max-aspect-ratio: 1/1) and (max-height: 700px) {
  .region { left: 10px; transform: none; top: calc(104px + var(--safe-top)); width: calc(100vw - 226px); min-width: 90px; align-items: flex-start; }
  .next { display: none; }
}
/* ---------- celulares en horizontal (pantalla baja) ---------- */
@media (max-height: 500px) and (min-aspect-ratio: 1/1) {
  .score { font-size: 30px; }
  .dist, .mult { font-size: 14px; }
  .region { width: min(40vw, 320px); }
  .mapname { font-size: 14px; }
  .powers { top: 60%; }
  .pw { transform: scale(0.75); transform-origin: left center; margin: -8px 0; }
  .hint { font-size: 12px; padding: 5px 12px; bottom: calc(8px + var(--safe-bottom)); }
}
.tr .vip { color: var(--gold); gap: 6px; font-size: 16px; }
.tr .revive { color: #ff5d7a; gap: 6px; }
</style>
