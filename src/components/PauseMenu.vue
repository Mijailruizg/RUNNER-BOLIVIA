<script setup>
import { Play, RotateCcw, House } from 'lucide-vue-next';
import SettingsPanel from './SettingsPanel.vue';
const emit = defineEmits(['resume', 'restart', 'quit']);
</script>

<template>
  <div class="overlay">
    <div class="panel box">
      <h2 class="outline-text title">PAUSA</h2>
      <div class="btns">
        <button class="gbtn green" @click="emit('resume')"><Play :size="24" :stroke-width="3" fill="currentColor" /> Continuar</button>
        <button class="gbtn blue" @click="emit('restart')"><RotateCcw :size="22" :stroke-width="3" /> Reiniciar</button>
        <button class="gbtn dark" @click="emit('quit')"><House :size="22" :stroke-width="3" /> Menú principal</button>
      </div>
      <SettingsPanel compact class="sp" />
    </div>
  </div>
</template>

<style scoped>
.overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(15, 6, 40, 0.55); backdrop-filter: blur(4px); padding: 16px; }
.box { width: min(440px, 100%); padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 18px; }
.title { margin: 0; text-align: center; font-size: 52px; color: var(--gold); }
.btns { display: flex; flex-direction: column; gap: 14px; }
.btns .gbtn { width: 100%; }
.sp { padding-top: 6px; border-top: 2px solid var(--line); }
</style>
