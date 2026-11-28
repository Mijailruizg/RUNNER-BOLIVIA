<script setup>
// Tienda Premium (estilo Roblox): personajes, estelas, potenciadores de un uso y Pase VIP.
// Todo lo que se vende sale de src/data/premium.json y src/data/personajes.json.
import { ref, computed } from 'vue';
import { Crown, Sparkles, Users, Zap, Gem, Check, Lock, ArrowRightLeft } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import CoinIcon from './ui/CoinIcon.vue';
import GemIcon from './ui/GemIcon.vue';
import { CHARACTERS } from '../game/art/characters.js';
import { save, PREMIUM } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';

const tab = ref('chars');
const tabs = [
  { id: 'chars', label: 'Personajes', icon: Users },
  { id: 'fx', label: 'Estelas', icon: Sparkles },
  { id: 'boosts', label: 'Potenciadores', icon: Zap },
  { id: 'vip', label: 'Pase VIP', icon: Crown },
  { id: 'gems', label: 'Gemas', icon: Gem }
];
const premiumChars = computed(() => CHARACTERS.filter((c) => c.moneda === 'gemas'));
const G = PREMIUM.ganar;

function done(ok, text) {
  if (ok) { audio.sfx('record'); toast(text, 'gold', 2600); }
  else { audio.sfx('error'); toast('No tienes suficientes gemas', 'error'); }
}
function buyChar(c) {
  if (save.ownedChars.includes(c.id)) { save.selectedChar = c.id; audio.sfx('buy'); toast(`${c.name} está listo para correr`, 'info'); return; }
  done(save.buyCharacter(c.id), `¡${c.name} desbloqueado!`);
}
function fxAct(f) {
  if (save.ownedFx.includes(f.id)) { save.toggleFx(f.id); audio.sfx('click'); return; }
  done(save.buyFx(f.id), `¡${f.name} equipada!`);
}
function buyBoost(b) {
  done(save.buyBoost(b.id), `+1 ${b.name}. Se usará en tu próxima carrera.`);
}
function buyVip() {
  done(save.buyVip(), '¡Ya eres VIP! Disfruta tus ventajas');
}
function exchange() {
  if (save.exchangeGems()) { audio.sfx('buy'); toast(`+${G.cambio.gemas} gemas`, 'gold'); }
  else { audio.sfx('error'); toast('No tienes suficientes hojas', 'error'); }
}
const grad = (cols) => `linear-gradient(90deg, ${cols.join(', ')})`;
</script>

<template>
  <ScreenFrame title="Tienda Premium" accent="#29d3ff">
    <div class="tabs">
      <button v-for="t in tabs" :key="t.id" class="gbtn sm" :class="tab === t.id ? 'violet' : 'dark'" @click="tab = t.id; audio.sfx('click')">
        <component :is="t.icon" :size="18" /> {{ t.label }}
      </button>
    </div>

    <!-- Personajes premium -->
    <div v-if="tab === 'chars'" class="grid scroll">
      <div v-for="c in premiumChars" :key="c.id" class="card panel" :class="{ on: save.selectedChar === c.id }">
        <CharacterPreview :char-id="c.id" :acc="save.equipped" anim="idleFront" :width="150" :height="186" :locked="!save.ownedChars.includes(c.id)" />
        <h3 class="display">{{ c.name }}</h3>
        <small class="sub">{{ c.title }}</small>
        <p>{{ c.desc }}</p>
        <button v-if="save.selectedChar === c.id" class="gbtn sm green" disabled><Check :size="18" /> Seleccionado</button>
        <button v-else-if="save.ownedChars.includes(c.id)" class="gbtn sm blue" @click="buyChar(c)">Elegir</button>
        <button v-else class="gbtn sm" @click="buyChar(c)" :disabled="save.gems < c.price"><Lock :size="16" /> <GemIcon :size="22" />{{ c.price }}</button>
      </div>
    </div>

    <!-- Estelas -->
    <div v-else-if="tab === 'fx'" class="grid scroll">
      <div v-for="f in PREMIUM.efectos" :key="f.id" class="card panel" :class="{ on: save.fx === f.id }">
        <div class="trail" :style="{ background: grad(f.colores) }"></div>
        <h3 class="display">{{ f.name }}</h3>
        <p>{{ f.desc }}</p>
        <button v-if="!save.ownedFx.includes(f.id)" class="gbtn sm" @click="fxAct(f)" :disabled="save.gems < f.price"><GemIcon :size="22" />{{ f.price }}</button>
        <button v-else class="gbtn sm" :class="save.fx === f.id ? 'green' : 'blue'" @click="fxAct(f)">
          <Check v-if="save.fx === f.id" :size="18" />{{ save.fx === f.id ? 'Equipada' : 'Equipar' }}
        </button>
      </div>
    </div>

    <!-- Potenciadores de un uso -->
    <div v-else-if="tab === 'boosts'" class="grid scroll">
      <div v-for="b in PREMIUM.potenciadores" :key="b.id" class="card panel">
        <div class="count">x{{ save.boosts[b.id] || 0 }}</div>
        <Zap :size="44" class="bolt" />
        <h3 class="display">{{ b.name }}</h3>
        <p>{{ b.desc }}</p>
        <button class="gbtn sm" @click="buyBoost(b)" :disabled="save.gems < b.price"><GemIcon :size="22" />{{ b.price }}</button>
      </div>
      <p class="note">Los potenciadores comprados se activan solos al pulsar JUGAR (uno de cada tipo por carrera). No se gastan en el modo práctica.</p>
    </div>

    <!-- Pase VIP -->
    <div v-else-if="tab === 'vip'" class="vip scroll">
      <div class="vip-card panel" :class="{ owned: save.vip }">
        <Crown :size="64" class="crown" />
        <h2 class="outline-text">{{ PREMIUM.vip.name }}</h2>
        <ul>
          <li v-for="(v, i) in PREMIUM.vip.ventajas" :key="i"><Check :size="18" /> {{ v }}</li>
        </ul>
        <button v-if="save.vip" class="gbtn green" disabled><Check :size="20" /> Ya eres VIP</button>
        <button v-else class="gbtn" @click="buyVip" :disabled="save.gems < PREMIUM.vip.price"><Crown :size="20" /> Comprar <GemIcon :size="26" />{{ PREMIUM.vip.price }}</button>
      </div>
    </div>

    <!-- Cómo conseguir gemas -->
    <div v-else class="vip scroll">
      <div class="vip-card panel">
        <GemIcon :size="64" />
        <h2 class="outline-text">Gemas</h2>
        <p class="lead">{{ PREMIUM.nota }}</p>
        <ul>
          <li><Check :size="18" /> Completa una misión: +{{ G.mision }} gemas</li>
          <li><Check :size="18" /> Desbloquea un logro: +{{ G.logro }} gemas</li>
          <li><Check :size="18" /> Regalo diario: +{{ G.diario }} gemas</li>
          <li><Check :size="18" /> Cada 1.000 m en una carrera: +{{ G.cada1000m }} gema</li>
        </ul>
        <button class="gbtn blue" @click="exchange" :disabled="save.coins < G.cambio.hojas">
          <ArrowRightLeft :size="20" /> Cambiar <CoinIcon :size="24" />{{ G.cambio.hojas.toLocaleString('es') }} por <GemIcon :size="24" />{{ G.cambio.gemas }}
        </button>
      </div>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.tabs { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.grid { flex: 1; display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; align-content: start; padding: 4px; }
.card { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 16px 14px; }
.card.on { box-shadow: 0 0 0 3px var(--green) inset, 0 12px 26px rgba(0, 0, 0, 0.4); }
.card h3 { margin: 4px 0 0; font-size: 22px; color: #fff; font-weight: 400; }
.card p { margin: 0 0 6px; color: var(--muted); font-weight: 700; font-size: 14px; flex: 1; }
.sub { color: #29d3ff; font-weight: 900; }
.trail { width: 100%; height: 54px; border-radius: 14px; border: 3px solid var(--ink); box-shadow: 0 4px 0 rgba(0, 0, 0, 0.35); }
.count { position: absolute; top: 10px; right: 12px; font-weight: 900; color: var(--gold); font-size: 18px; }
.bolt { color: var(--gold); margin-top: 6px; }
.note { grid-column: 1 / -1; color: var(--muted); font-weight: 800; font-size: 13px; text-align: center; }
.vip { flex: 1; display: flex; justify-content: center; align-items: flex-start; padding: 4px; }
.vip-card { max-width: 560px; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px; background: radial-gradient(circle at 50% 0%, rgba(255, 207, 51, 0.35), transparent 60%), linear-gradient(180deg, var(--panel-2), var(--panel)); }
.vip-card.owned { box-shadow: 0 0 0 3px var(--gold) inset, 0 12px 26px rgba(0, 0, 0, 0.4); }
.vip-card h2 { margin: 0; font-size: 38px; color: var(--gold); }
.crown { color: var(--gold); }
.lead { margin: 0; color: var(--muted); font-weight: 800; text-align: center; }
.vip-card ul { list-style: none; padding: 0; margin: 4px 0 10px; display: flex; flex-direction: column; gap: 8px; width: 100%; }
.vip-card li { display: flex; gap: 8px; align-items: center; font-weight: 800; color: #fff; }
.vip-card li :deep(svg) { color: var(--green); flex: none; }
</style>
