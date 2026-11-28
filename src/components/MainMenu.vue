<script setup>
import { computed } from 'vue';
import { Play, Users, ShoppingBag, Rocket, Target, Trophy, Settings, Info, Gift, Siren, Map, Crown, Gem } from 'lucide-vue-next';
import GemIcon from './ui/GemIcon.vue';
import Logo from './ui/Logo.vue';
import CoinIcon from './ui/CoinIcon.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import { save, dailyAvailable, claimDaily, baseMultiplier } from '../store/save.js';
import { go, toast } from '../store/ui.js';
import { getCharacter } from '../game/art/characters.js';
import { audio } from '../game/audio/AudioEngine.js';

const emit = defineEmits(['play']);
const char = computed(() => getCharacter(save.selectedChar));
const daily = computed(() => dailyAvailable());
const pendingMissions = computed(() => save.missions.length);

const items = [
  { id: 'select', label: 'Personajes', icon: Users, cls: 'blue' },
  { id: 'pursuers', label: 'Perseguidores', icon: Siren, cls: 'red' },
  { id: 'maps', label: 'Mapas', icon: Map, cls: 'green' },
  { id: 'shop', label: 'Tienda', icon: ShoppingBag, cls: 'pink' },
  { id: 'upgrades', label: 'Mejoras', icon: Rocket, cls: '' },
  { id: 'missions', label: 'Misiones', icon: Target, cls: 'violet' },
  { id: 'records', label: 'Récords', icon: Trophy, cls: 'blue' },
  { id: 'settings', label: 'Ajustes', icon: Settings, cls: 'dark' }
];

function claim() {
  const r = claimDaily();
  if (r) {
    audio.sfx('buy');
    toast(`¡Recompensa diaria! +${r} hojas`, 'gold', 3000);
  }
}
</script>

<template>
  <div class="menu">
    <div class="top">
      <div class="chip"><CoinIcon :size="28" />{{ save.coins.toLocaleString('es') }}</div>
      <button class="chip gems" @click="go('premium')" title="Tienda Premium"><GemIcon :size="26" />{{ save.gems.toLocaleString('es') }}</button>
      <div v-if="save.vip" class="chip vip"><Crown :size="20" /> VIP</div>
      <div class="chip best"><Trophy :size="22" class="ti" />{{ save.bestScore.toLocaleString('es') }}</div>
      <div class="chip mult" title="Multiplicador base (sube con misiones)">x{{ baseMultiplier() }}</div>
      <div class="spacer" />
      <button v-if="daily" class="gbtn green sm gift" @click="claim"><Gift :size="20" :stroke-width="2.6" /> Regalo diario</button>
    </div>

    <div class="stage">
      <div class="hero">
        <Logo :size="1" class="logo" />
        <div class="podium">
          <CharacterPreview :char-id="save.selectedChar" :acc="save.equipped" anim="idleFront" :width="240" :height="300" />
          <div class="name-tag"><span class="display">{{ char.name }}</span><small>{{ char.title }}</small></div>
        </div>
      </div>

      <nav class="actions">
        <button class="gbtn play" @click="emit('play')" @mouseenter="audio.sfx('hover')">
          <Play :size="34" :stroke-width="3" fill="currentColor" /> JUGAR
        </button>
        <div class="grid">
          <button v-for="it in items" :key="it.id" class="gbtn tile" :class="it.cls" @click="go(it.id)" @mouseenter="audio.sfx('hover')">
            <component :is="it.icon" :size="26" :stroke-width="2.6" />
            <span>{{ it.label }}</span>
            <i v-if="it.id === 'missions' && pendingMissions" class="badge">{{ pendingMissions }}</i>
          </button>
        </div>
        <button class="gbtn violet premium" @click="go('premium')" @mouseenter="audio.sfx('hover')">
          <Gem :size="24" :stroke-width="2.6" /> Tienda Premium <small>Personajes · Estelas · VIP</small>
        </button>
        <div class="hint">
          <span class="kbd">← →</span> carril <span class="kbd">↑</span>/<span class="kbd">Espacio</span> saltar <span class="kbd">↓</span> deslizar <span class="kbd">Esc</span> pausa
        </div>
        <button class="credits-link" @click="go('credits')"><Info :size="16" /> Créditos y licencias</button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.menu { position: absolute; inset: 0; display: flex; flex-direction: column; padding: calc(14px + var(--safe-top)) 22px calc(14px + var(--safe-bottom)); }
.top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.spacer { flex: 1; }
.best { padding-left: 12px; color: var(--gold); }
.ti { color: var(--gold); }
.mult { padding-left: 14px; color: #c7a8ff; }
.gift { animation: pulse 1.2s ease-in-out infinite; }
.stage { flex: 1; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center; gap: 20px; min-height: 0; }
.hero { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.logo { margin-bottom: 4px; }
.podium { position: relative; display: flex; flex-direction: column; align-items: center; }
.name-tag { margin-top: -10px; display: flex; flex-direction: column; align-items: center; padding: 6px 22px; background: rgba(20, 10, 50, 0.75); border: 3px solid var(--ink); border-radius: 16px; box-shadow: 0 5px 0 rgba(0, 0, 0, 0.3); }
.name-tag .display { font-size: 24px; color: var(--gold); line-height: 1; }
.name-tag small { color: var(--muted); font-weight: 800; }
.actions { display: flex; flex-direction: column; gap: 16px; max-width: 520px; width: 100%; justify-self: center; }
.play { font-size: 44px; padding: 18px 26px 22px; border-radius: 24px; animation: pulse 2.2s ease-in-out infinite; }
.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.premium { font-size: 20px; gap: 10px; }
.premium small { font-size: 13px; opacity: 0.85; }
.gems { cursor: pointer; font: inherit; color: inherit; }
.vip { color: var(--gold); gap: 6px; }
.tile { flex-direction: column; gap: 4px; font-size: 14px; padding: 10px 4px 12px; }
.badge { position: absolute; top: -10px; right: -8px; min-width: 26px; height: 26px; border-radius: 13px; display: grid; place-items: center; font-style: normal; font-size: 14px; background: var(--red); color: #fff; border: 3px solid var(--ink); }
.hint { text-align: center; color: var(--muted); font-weight: 800; font-size: 13px; line-height: 2; }
.kbd { display: inline-block; padding: 0 7px; margin: 0 2px; border-radius: 6px; background: rgba(255, 255, 255, 0.15); border: 2px solid rgba(255, 255, 255, 0.25); color: #fff; }
.credits-link { align-self: center; display: inline-flex; gap: 6px; align-items: center; background: none; border: 0; color: var(--muted); font-weight: 800; cursor: pointer; }
.credits-link:hover { color: #fff; }
@media (max-width: 820px), (max-aspect-ratio: 1/1) {
  .stage { grid-template-columns: 1fr; gap: 6px; align-content: center; }
  .hero :deep(.char-preview) { width: 170px !important; height: 210px !important; }
  .logo { --logo-size: 46px; }
  .play { font-size: 34px; }
  .actions { gap: 12px; }
  .hint { display: none; }
}
@media (max-width: 520px) {
  .menu { padding-left: 14px; padding-right: 14px; }
  .top { gap: 6px; }
  .top .chip { font-size: 15px; padding-top: 4px; padding-bottom: 4px; }
  .top .mult { display: none; }
  .top .spacer { display: none; }
  .gift { flex-basis: 100%; font-size: 14px; padding: 6px 10px; }
  .play { font-size: 30px; padding: 12px 18px 16px; }
  .grid { gap: 8px; }
  .tile { font-size: 11px; padding: 8px 2px 10px; }
  .tile span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .premium { font-size: 17px; }
  .premium small { display: none; }
}
@media (max-height: 560px) and (min-aspect-ratio: 1/1) {
  .hero :deep(.char-preview) { width: 170px !important; height: 210px !important; }
  .hint { display: none; }
}
</style>
