<script setup>
import { Check, Siren } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import { PURSUERS } from '../game/art/characters.js';
import { save } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';

function choose(p) {
  save.selectedPursuer = p.id;
  audio.sfx('buy');
  toast(`${p.name} te perseguirá en la próxima carrera`, 'info');
}
</script>

<template>
  <ScreenFrame title="Perseguidores" accent="#7fe3ff">
    <p class="intro"><Siren :size="18" /> Elige quién te persigue. Aparece detrás de ti al empezar y cuando tropiezas; si tropiezas dos veces seguidas, te atrapa.</p>
    <div class="grid">
      <div v-for="p in PURSUERS" :key="p.id" class="card panel" :class="{ on: save.selectedPursuer === p.id }">
        <div class="stage">
          <CharacterPreview :char-id="p.id" anim="idleFront" :width="200" :height="250" />
          <CharacterPreview :char-id="p.id" anim="capture" :width="120" :height="150" :podium="false" class="mini" />
        </div>
        <h2 class="outline-text name">{{ p.name }}</h2>
        <p class="desc">{{ p.desc }}</p>
        <button v-if="save.selectedPursuer === p.id" class="gbtn green" disabled><Check :size="20" :stroke-width="3" /> Seleccionado</button>
        <button v-else class="gbtn blue" @click="choose(p)">Elegir</button>
      </div>
    </div>
    <p class="legal">Parodia ficticia: los personajes basados en figuras públicas son caricaturas humorísticas, sin atribuirles delitos ni vinculación oficial con el juego.</p>
  </ScreenFrame>
</template>

<style scoped>
.intro { display: flex; gap: 8px; align-items: center; margin: 0 0 12px; color: var(--muted); font-weight: 800; }
.grid { flex: 1; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; overflow: auto; padding: 4px; }
.card { padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.card.on { box-shadow: 0 0 0 3px var(--cyan) inset, 0 16px 30px rgba(0, 0, 0, 0.4); }
.stage { position: relative; }
.mini { position: absolute; right: -40px; bottom: 0; }
.name { margin: 0; font-size: 30px; color: var(--cyan); }
.desc { margin: 0; color: #efe7ff; font-weight: 700; }
.card .gbtn { width: 100%; }
.legal { color: var(--muted); font-size: 12px; font-weight: 700; text-align: center; margin: 10px 0 0; }
</style>
