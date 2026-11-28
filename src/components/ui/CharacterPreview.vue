<script setup>
// Vista previa animada en vivo del personaje (dibujo vectorial a 60 FPS)
import { ref, onMounted, onBeforeUnmount, watch } from 'vue';
import { drawCharacter } from '../../game/art/characterRenderer.js';
import { getCharacter } from '../../game/art/characters.js';
import { poseFor, ANIMS } from '../../game/art/poses.js';

const props = defineProps({
  charId: { type: String, default: 'nova' },
  acc: { type: Object, default: () => ({}) },
  anim: { type: String, default: 'idleFront' },
  width: { type: Number, default: 220 },
  height: { type: Number, default: 280 },
  locked: { type: Boolean, default: false },
  podium: { type: Boolean, default: true }
});

const canvas = ref(null);
let raf = 0;
let t0 = performance.now();

function frame(now) {
  const c = canvas.value;
  if (!c) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = props.width * dpr, H = props.height * dpr;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const k = (props.height / 245) * dpr;
  const feetY = H - 26 * dpr;
  if (props.podium) {
    const g = ctx.createRadialGradient(W / 2, feetY, 4, W / 2, feetY, 70 * k);
    g.addColorStop(0, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(W / 2, feetY + 4 * dpr, 78 * k, 20 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,10,40,0.45)';
    ctx.beginPath(); ctx.ellipse(W / 2, feetY, 46 * k, 11 * k, 0, 0, Math.PI * 2); ctx.fill();
  }
  const a = ANIMS[props.anim] || ANIMS.idleFront;
  const dur = a.frames / a.fps;
  const t = ((now - t0) / 1000) / dur;
  const pose = poseFor(props.anim, a.loop ? t : Math.min(1, t));
  ctx.save();
  ctx.translate(W / 2, feetY);
  if (props.locked) ctx.filter = 'brightness(0) opacity(0.55)';
  drawCharacter(ctx, getCharacter(props.charId), pose, props.acc, k);
  ctx.restore();
  raf = requestAnimationFrame(frame);
}

watch(() => props.anim, () => { t0 = performance.now(); });
onMounted(() => { raf = requestAnimationFrame(frame); });
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<template>
  <canvas ref="canvas" :style="{ width: width + 'px', height: height + 'px' }" class="char-preview"></canvas>
</template>

<style scoped>
.char-preview { display: block; }
</style>
