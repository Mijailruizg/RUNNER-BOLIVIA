<script setup>
import ScreenFrame from './ui/ScreenFrame.vue';
import Logo from './ui/Logo.vue';
import CharacterPreview from './ui/CharacterPreview.vue';
import { CHARACTERS, PURSUERS } from '../game/art/characters.js';
</script>

<template>
  <ScreenFrame title="Créditos" accent="#ffcf33">
    <div class="wrap scroll">
      <div class="hero"><Logo :size="0.8" /></div>
      <div class="cast">
        <CharacterPreview v-for="c in [...CHARACTERS, ...PURSUERS]" :key="c.id" :char-id="c.id" anim="victory" :width="86" :height="108" :podium="false" />
      </div>
      <section class="panel box">
        <h3 class="display">Aventura original</h3>
        <p>Bolivia Runner es un endless runner 2.5D que recorre diez regiones de Bolivia. Los escenarios son reinterpretaciones artísticas, no mapas geográficos exactos. Personajes, escenarios, obstáculos, objetos, música y efectos se crean por código propio de este proyecto (dibujo vectorial en Canvas 2D y síntesis con Web Audio API). No contiene recursos de terceros ni grabaciones comerciales.</p>
      </section>
      <section class="panel box">
        <h3 class="display">Aviso de parodia</h3>
        <p>Los personajes basados en figuras públicas (Evo Morales, Jhonny Fernández, Rodrigo Paz y Mamén Saavedra) son caricaturas humorísticas y ficticias. No se les atribuyen delitos ni conductas, y no existe ninguna vinculación oficial con el videojuego. Martina, Inti y Killa son personajes originales.</p>
      </section>
      <section class="panel box">
        <h3 class="display">Tecnología</h3>
        <ul>
          <li><b>Phaser 3.90</b>: motor del juego (WebGL), licencia MIT</li>
          <li><b>Vue 3</b>: interfaz y menús, licencia MIT</li>
          <li><b>Vite</b>: desarrollo y compilación, licencia MIT</li>
          <li><b>Lucide Icons</b> (lucide-vue-next): iconos, licencia ISC</li>
          <li><b>Lilita One</b> y <b>Nunito</b> vía Fontsource: SIL Open Font License 1.1</li>
        </ul>
      </section>
    </div>
  </ScreenFrame>
</template>

<style scoped>
.wrap { display: flex; flex-direction: column; gap: 14px; max-width: 820px; width: 100%; margin: 0 auto; padding: 4px; }
.hero { display: flex; justify-content: center; padding: 10px 0; }
.cast { display: flex; justify-content: center; flex-wrap: wrap; }
.box { padding: 18px 22px; }
h3 { margin: 0 0 8px; font-weight: 400; font-size: 22px; color: var(--gold); }
p, li { font-weight: 700; color: #efe7ff; line-height: 1.6; }
ul { margin: 0; padding-left: 18px; }
</style>
