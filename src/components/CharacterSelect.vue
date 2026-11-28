<script setup>
import { ref, computed } from 'vue';
import { ChevronLeft, ChevronRight, Lock, Check, RotateCcw } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import CoinIcon from './ui/CoinIcon.vue';
import GemIcon from './ui/GemIcon.vue';
import { CHARACTERS } from '../game/art/characters.js';
import { save, buyCharacter } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';

const idx = ref(Math.max(0, CHARACTERS.findIndex((c) => c.id === save.selectedChar)));
const char = computed(() => CHARACTERS[idx.value]);
const owned = computed(() => save.ownedChars.includes(char.value.id));
const premium = computed(() => char.value.moneda === 'gemas');
const wallet = computed(() => (premium.value ? save.gems : save.coins));
const anims = ['idleFront', 'victory', 'runFront', 'run'];
const animIdx = ref(0);
const anim = computed(() => anims[animIdx.value]);

function step(d) {
  audio.sfx('click');
  idx.value = (idx.value + d + CHARACTERS.length) % CHARACTERS.length;
  animIdx.value = 0;
}
function pick(i) {
  audio.sfx('click');
  idx.value = i;
  animIdx.value = 0;
}
function cycleAnim() {
  audio.sfx('click');
  animIdx.value = (animIdx.value + 1) % anims.length;
}
function select() {
  save.selectedChar = char.value.id;
  audio.sfx('buy');
  animIdx.value = 1;
  toast(`${char.value.name} está listo para correr`, 'info');
}
function buy() {
  if (buyCharacter(char.value.id)) {
    audio.sfx('record');
    animIdx.value = 1;
    toast(`¡${char.value.name} desbloqueado!`, 'gold', 3000);
  } else {
    audio.sfx('error');
    toast(premium.value ? 'No tienes suficientes gemas' : 'No tienes suficientes hojas', 'error');
  }
}
</script>

<template>
  <ScreenFrame title="Corredores">
    <div class="wrap">
      <div class="viewer panel">
        <button class="gbtn dark round nav l" @click="step(-1)" aria-label="Anterior"><ChevronLeft :size="28" :stroke-width="3" /></button>
        <div class="stage" @click="cycleAnim" title="Toca para cambiar la animación">
          <CharacterPreview :key="char.id" :char-id="char.id" :acc="save.equipped" :anim="anim" :width="260" :height="320" :locked="!owned" />
          <span class="anim-chip"><RotateCcw :size="14" /> {{ { idleFront: 'Reposo', victory: 'Victoria', runFront: 'Carrera (frente)', run: 'Carrera (espalda)' }[anim] }}</span>
        </div>
        <button class="gbtn dark round nav r" @click="step(1)" aria-label="Siguiente"><ChevronRight :size="28" :stroke-width="3" /></button>
      </div>

      <div class="info panel">
        <div class="head">
          <h2 class="outline-text name">{{ char.name }}</h2>
          <span class="title">{{ char.title }}</span>
        </div>
        <p class="desc">{{ char.desc }}</p>
        <p v-if="char.parody" class="parody">Parodia ficticia sin vinculación oficial.</p>
        <div class="swatches">
          <span :style="{ background: char.top.color }"></span>
          <span :style="{ background: char.hair.color }"></span>
          <span :style="{ background: char.bottom.color }"></span>
          <span :style="{ background: char.shoes.color }"></span>
        </div>
        <div class="cta">
          <button v-if="owned && save.selectedChar === char.id" class="gbtn green" disabled><Check :size="22" :stroke-width="3" /> Seleccionado</button>
          <button v-else-if="owned" class="gbtn" @click="select">Elegir</button>
          <button v-else class="gbtn pink" @click="buy" :disabled="wallet < char.price">
            <Lock :size="20" :stroke-width="3" /> Desbloquear <GemIcon v-if="premium" :size="24" /><CoinIcon v-else :size="24" /> {{ char.price.toLocaleString('es') }}
          </button>
        </div>
        <div class="thumbs">
          <button v-for="(c, i) in CHARACTERS" :key="c.id" class="thumb" :class="{ on: i === idx, lock: !save.ownedChars.includes(c.id) }" @click="pick(i)">
            <CharacterPreview :char-id="c.id" anim="idleFront" :width="64" :height="80" :podium="false" :locked="!save.ownedChars.includes(c.id)" />
            <small>{{ c.name }}</small>
          </button>
        </div>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; min-height: 0; }
.viewer { display: flex; align-items: center; justify-content: space-between; padding: 10px; background: radial-gradient(circle at 50% 70%, rgba(255, 207, 51, 0.35), transparent 60%), linear-gradient(180deg, var(--panel-2), var(--panel)); }
.stage { position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.anim-chip { display: inline-flex; gap: 6px; align-items: center; padding: 4px 10px; font-weight: 800; font-size: 13px; border-radius: 999px; background: rgba(0, 0, 0, 0.35); color: var(--muted); }
.nav { flex: none; }
.info { padding: 22px; display: flex; flex-direction: column; gap: 14px; overflow: auto; }
.head { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.name { margin: 0; font-size: 44px; color: var(--gold); }
.title { font-family: var(--display); color: var(--cyan); font-size: 20px; }
.parody { margin: 0; font-size: 12px; font-weight: 800; color: var(--muted); }
.desc { margin: 0; font-size: 17px; font-weight: 700; color: #efe7ff; line-height: 1.4; }
.swatches { display: flex; gap: 8px; }
.swatches span { width: 28px; height: 28px; border-radius: 8px; border: 3px solid var(--ink); }
.cta .gbtn { width: 100%; font-size: 22px; }
.thumbs { display: flex; gap: 10px; flex-wrap: wrap; margin-top: auto; }
.thumb { display: flex; flex-direction: column; align-items: center; padding: 4px 4px 6px; border-radius: 14px; border: 3px solid var(--ink); background: rgba(255, 255, 255, 0.08); cursor: pointer; font-weight: 800; color: var(--muted); transition: transform 0.15s; }
.thumb:hover { transform: translateY(-3px); }
.thumb.on { background: rgba(255, 207, 51, 0.3); color: #fff; box-shadow: 0 0 0 3px var(--gold); }
@media (max-width: 820px), (max-aspect-ratio: 1/1) {
  .wrap { grid-template-columns: 1fr; overflow: auto; }
  .viewer :deep(.char-preview) { width: 190px !important; height: 235px !important; }
  .name { font-size: 34px; }
}
</style>
