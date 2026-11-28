<script setup>
import { coinUrl } from './artCache.js';
defineProps({ size: { type: Number, default: 30 } });
const src = coinUrl();
</script>

<template>
  <img :src="src" :width="size" :height="size" class="coin-img" alt="" draggable="false" />
</template>

<style scoped>
.coin-img { display: inline-block; flex: none; filter: drop-shadow(0 2px 0 rgba(0, 0, 0, 0.35)); }
</style>
