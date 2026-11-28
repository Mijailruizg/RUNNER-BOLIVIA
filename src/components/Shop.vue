<script setup>
import { ref, computed } from 'vue';
import { Check, Shirt } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import CoinIcon from './ui/CoinIcon.vue';
import { ACCESSORIES } from '../game/art/characters.js';
import { save, buyAccessory, toggleAccessory } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';
import { itemUrl } from './ui/artCache.js';

const previewAcc = ref(null);
const acc = computed(() => {
  if (!previewAcc.value) return save.equipped;
  const a = ACCESSORIES.find((x) => x.id === previewAcc.value);
  return { ...save.equipped, [a.slot]: a.id };
});
const backView = computed(() => {
  const a = ACCESSORIES.find((x) => x.id === previewAcc.value);
  return a && a.slot === 'back';
});
const slotName = { head: 'Cabeza', ears: 'Orejas', back: 'Espalda' };

function act(a) {
  if (save.ownedAcc.includes(a.id)) {
    toggleAccessory(a.id);
    audio.sfx('click');
    return;
  }
  if (buyAccessory(a.id)) {
    audio.sfx('buy');
    toast(`¡${a.name} comprado y equipado!`, 'gold');
  } else {
    audio.sfx('error');
    toast('No tienes suficientes hojas', 'error');
  }
}
</script>

<template>
  <ScreenFrame title="Tienda" accent="#ff9fd0">
    <div class="wrap">
      <div class="preview panel">
        <CharacterPreview :char-id="save.selectedChar" :acc="acc" :anim="backView ? 'run' : 'victory'" :width="240" :height="300" />
        <p class="tip"><Shirt :size="16" /> Pasa el cursor por un accesorio para probarlo</p>
      </div>
      <div class="list scroll">
        <div v-for="a in ACCESSORIES" :key="a.id" class="item panel" :class="{ on: save.equipped[a.slot] === a.id }" @mouseenter="previewAcc = a.id" @mouseleave="previewAcc = null" @focusin="previewAcc = a.id">
          <img class="thumb" :src="itemUrl(a.img)" alt="" draggable="false" />
          <div class="meta">
            <span class="slot">{{ slotName[a.slot] }}</span>
            <h3 class="display">{{ a.name }}</h3>
            <p>{{ a.desc }}</p>
          </div>
          <button v-if="!save.ownedAcc.includes(a.id)" class="gbtn sm" @click="act(a)" :disabled="save.coins < a.price"><CoinIcon :size="22" />{{ a.price.toLocaleString('es') }}</button>
          <button v-else class="gbtn sm" :class="save.equipped[a.slot] === a.id ? 'green' : 'blue'" @click="act(a)">
            <Check v-if="save.equipped[a.slot] === a.id" :size="18" :stroke-width="3" />{{ save.equipped[a.slot] === a.id ? 'Equipado' : 'Equipar' }}
          </button>
        </div>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { flex: 1; display: grid; grid-template-columns: 0.8fr 1.2fr; gap: 18px; min-height: 0; }
.preview { display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 70%, rgba(255, 63, 160, 0.35), transparent 60%), linear-gradient(180deg, var(--panel-2), var(--panel)); }
.tip { display: flex; gap: 6px; align-items: center; color: var(--muted); font-weight: 800; font-size: 14px; }
.list { display: flex; flex-direction: column; gap: 12px; padding: 4px; }
.item { display: flex; align-items: center; gap: 14px; padding: 14px 16px; transition: transform 0.15s; }
.item:hover { transform: translateX(4px); }
.item.on { box-shadow: 0 0 0 3px var(--green) inset, 0 12px 26px rgba(0, 0, 0, 0.4); }
.thumb { flex: none; width: 76px; height: 76px; border-radius: 18px; object-fit: cover; border: 3px solid var(--ink); box-shadow: 0 4px 0 rgba(0, 0, 0, 0.35); background: #fff; }
.meta { flex: 1; min-width: 0; }
.meta h3 { margin: 2px 0; font-size: 22px; color: #fff; font-weight: 400; }
.meta p { margin: 0; color: var(--muted); font-weight: 700; font-size: 14px; }
.slot { font-size: 12px; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; color: var(--pink); }
@media (max-width: 820px), (max-aspect-ratio: 1/1) {
  .wrap { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  .preview :deep(.char-preview) { width: 140px !important; height: 175px !important; }
  .tip { display: none; }
}
</style>
