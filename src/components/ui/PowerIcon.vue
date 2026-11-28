<script setup>
import { computed } from 'vue';
import { powerUrl } from './artCache.js';
const props = defineProps({ id: String, size: { type: Number, default: 48 } });
const src = computed(() => powerUrl(props.id));
</script>

<template>
  <img :src="src" :width="size" :height="size" alt="" draggable="false" class="pw-img" />
</template>

<style scoped>
.pw-img { display: block; flex: none; border-radius: 50%; object-fit: cover; background: #fff; border: 3px solid var(--ink); box-shadow: 0 3px 0 rgba(0, 0, 0, 0.35); }
</style>
