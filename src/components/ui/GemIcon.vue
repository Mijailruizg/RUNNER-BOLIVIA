<script setup>
// Icono de la moneda premium (gemas), dibujado en SVG.
defineProps({ size: { type: Number, default: 30 } });
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 32 32" class="gem-img" aria-hidden="true">
    <path d="M9 4h14l7 8-14 17L2 12z" fill="#29d3ff" stroke="#231733" stroke-width="2.4" stroke-linejoin="round" />
    <path d="M2 12h28M9 4l4 8 3 17 3-17 4-8M13 12l3-8 3 8" fill="none" stroke="#231733" stroke-width="1.4" stroke-linejoin="round" opacity="0.55" />
    <path d="M9.5 6.5 12 11H5.5z" fill="#ffffff" opacity="0.75" />
    <path d="M16 29 4 13h9z" fill="#0e8fd6" opacity="0.6" />
  </svg>
</template>

<style scoped>
.gem-img { display: inline-block; flex: none; filter: drop-shadow(0 2px 0 rgba(0, 0, 0, 0.35)); }
</style>
