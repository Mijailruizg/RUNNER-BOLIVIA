<script setup>
import { ChevronLeft } from 'lucide-vue-next';
import CoinIcon from './CoinIcon.vue';
import GemIcon from './GemIcon.vue';
import { save } from '../../store/save.js';
import { go } from '../../store/ui.js';
defineProps({ title: String, back: { type: String, default: 'menu' }, accent: { type: String, default: '#ffcf33' } });
</script>

<template>
  <div class="frame">
    <header class="bar">
      <button class="gbtn dark sm back" @click="go(back)" aria-label="Volver"><ChevronLeft :size="22" :stroke-width="3" /></button>
      <h1 class="outline-text title" :style="{ color: accent }">{{ title }}</h1>
      <button class="chip gems" @click="go('premium')" title="Tienda Premium"><GemIcon :size="26" />{{ save.gems.toLocaleString('es') }}</button>
      <div class="chip"><CoinIcon :size="28" />{{ save.coins.toLocaleString('es') }}</div>
    </header>
    <main class="body"><slot /></main>
  </div>
</template>

<style scoped>
.frame { position: absolute; inset: 0; display: flex; flex-direction: column; padding: calc(14px + var(--safe-top)) 18px calc(14px + var(--safe-bottom)); }
.bar { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
.title { flex: 1; margin: 0; font-size: clamp(28px, 4.6vw, 46px); line-height: 1; }
.back { width: 50px; height: 50px; padding: 0; }
.gems { cursor: pointer; font: inherit; color: inherit; }
.body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
@media (max-width: 520px) {
  .frame { padding-left: 16px; padding-right: 16px; }
  .bar { gap: 8px; }
  .chip { font-size: 14px; padding-top: 3px; padding-bottom: 3px; }
  .title { font-size: 22px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .back { width: 42px; height: 42px; }
}
</style>
