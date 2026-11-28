<script setup>
import { ref } from 'vue';
import { Keyboard, Smartphone, Trash2 } from 'lucide-vue-next';
import ScreenFrame from './ui/ScreenFrame.vue';
import SettingsPanel from './SettingsPanel.vue';
import { resetProgress } from '../store/save.js';
import { toast } from '../store/ui.js';
import { audio } from '../game/audio/AudioEngine.js';

const confirm = ref(false);
function doReset() {
  resetProgress();
  confirm.value = false;
  audio.sfx('error');
  toast('Progreso reiniciado', 'info');
}
</script>

<template>
  <ScreenFrame title="Ajustes" accent="#fff">
    <div class="wrap scroll">
      <section class="panel box">
        <h3 class="display">Audio y gráficos</h3>
        <SettingsPanel />
      </section>
      <section class="panel box">
        <h3 class="display">Controles</h3>
        <div class="controls">
          <div>
            <h4><Keyboard :size="20" /> Teclado</h4>
            <ul>
              <li><kbd>←</kbd><kbd>→</kbd> o <kbd>A</kbd><kbd>D</kbd> Cambiar de carril</li>
              <li><kbd>↑</kbd> <kbd>W</kbd> o <kbd>Espacio</kbd> Saltar</li>
              <li><kbd>↓</kbd> o <kbd>S</kbd> Deslizarse (en el aire: caída rápida)</li>
              <li><kbd>Esc</kbd> o <kbd>P</kbd> Pausa</li>
            </ul>
          </div>
          <div>
            <h4><Smartphone :size="20" /> Táctil</h4>
            <ul>
              <li>Desliza ← → para cambiar de carril</li>
              <li>Desliza ↑ para saltar</li>
              <li>Desliza ↓ para deslizarte</li>
              <li>Botón de pausa arriba a la derecha</li>
            </ul>
          </div>
        </div>
        <p class="tip">Choque lateral = tropiezo (avisos en rojo). Dos tropiezos seguidos o un choque frontal terminan la carrera.</p>
      </section>
      <section class="panel box">
        <h3 class="display">Datos</h3>
        <p class="tip">El progreso se guarda automáticamente en este navegador.</p>
        <button v-if="!confirm" class="gbtn red sm" @click="confirm = true"><Trash2 :size="18" /> Reiniciar progreso</button>
        <div v-else class="confirm">
          <b>¿Seguro? Se perderán hojas, personajes y récords.</b>
          <button class="gbtn red sm" @click="doReset">Sí, borrar</button>
          <button class="gbtn dark sm" @click="confirm = false">Cancelar</button>
        </div>
      </section>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { display: flex; flex-direction: column; gap: 14px; max-width: 820px; width: 100%; margin: 0 auto; padding: 4px; }
.box { padding: 18px 22px; }
h3 { margin: 0 0 14px; font-weight: 400; font-size: 24px; color: var(--gold); }
h4 { display: flex; gap: 8px; align-items: center; margin: 0 0 6px; }
.controls { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
ul { margin: 0; padding-left: 4px; list-style: none; font-weight: 700; line-height: 2; color: #efe7ff; }
kbd { display: inline-block; padding: 0 7px; margin-right: 3px; border-radius: 6px; background: rgba(255, 255, 255, 0.15); border: 2px solid rgba(255, 255, 255, 0.3); font-family: var(--body); font-weight: 900; line-height: 1.5; }
.tip { color: var(--muted); font-weight: 700; }
.confirm { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
@media (max-width: 640px) { .controls { grid-template-columns: 1fr; } }
</style>
