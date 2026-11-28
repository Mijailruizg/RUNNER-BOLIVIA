<script setup>
defineProps({ size: { type: Number, default: 1 } });
</script>

<template>
  <div class="logo" :style="{ '--k': size }">
    <svg class="leaf" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6f07a" /><stop offset="1" stop-color="#2f8a24" /></linearGradient>
      </defs>
      <path d="M32 4 C50 16 50 44 32 60 C14 44 14 16 32 4 Z" fill="url(#lg-leaf)" stroke="#1d1530" stroke-width="5" stroke-linejoin="round" />
      <path d="M32 10 L32 56" stroke="#1f4f16" stroke-width="3" />
    </svg>
    <div class="words">
      <span class="w1">BOLIVIA</span><span class="w2">RUNNER</span>
    </div>
    <div class="flag"><i class="r"></i><i class="y"></i><i class="g"></i></div>
    <div class="tag">AVENTURA INFINITA</div>
  </div>
</template>

<style scoped>
.logo { position: relative; display: inline-flex; flex-direction: column; align-items: center; transform: rotate(-4deg); font-size: calc(min(var(--logo-size, 60px), 11vw) * var(--k)); line-height: 0.9; animation: float 4s ease-in-out infinite; }
.words { display: flex; flex-direction: column; align-items: center; font-family: var(--display); letter-spacing: 0.01em; }
.words span { display: inline-block; -webkit-text-stroke: calc(0.1em) #1d1530; paint-order: stroke fill; filter: drop-shadow(0 0.08em 0 #1d1530) drop-shadow(0 0.18em 0.2em rgba(0, 0, 0, 0.35)); }
.w1 { background: linear-gradient(180deg, #ff8a7a 5%, #e63946 45%, #b0182b 95%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.w2 { background: linear-gradient(180deg, #fff59a 10%, #ffd23f 50%, #ff9f1c 90%); -webkit-background-clip: text; background-clip: text; color: transparent; font-size: 0.86em; }
.leaf { position: absolute; width: 0.85em; height: 0.85em; left: -0.6em; top: -0.25em; transform: rotate(-25deg); filter: drop-shadow(0 4px 0 rgba(0, 0, 0, 0.3)); }
.flag { display: flex; width: 3.2em; height: 0.16em; margin-top: 0.12em; border: 3px solid #1d1530; border-radius: 6px; overflow: hidden; }
.flag i { flex: 1; }
.flag .r { background: #d52b1e; } .flag .y { background: #f9e300; } .flag .g { background: #007934; }
.tag { margin-top: 0.12em; padding: 0.12em 0.6em; font-family: var(--display); font-size: 0.24em; letter-spacing: 0.25em; color: #fff; background: #2a9d8f; border: 3px solid #1d1530; border-radius: 999px; box-shadow: 0 4px 0 #1d1530; }
</style>
