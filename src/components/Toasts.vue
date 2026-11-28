<script setup>
import { ui } from '../store/ui.js';
</script>

<template>
  <TransitionGroup name="toast" tag="div" class="toasts">
    <div v-for="t in ui.toasts" :key="t.id" class="toast" :class="t.kind">{{ t.text }}</div>
  </TransitionGroup>
</template>

<style scoped>
.toasts { position: absolute; left: 50%; top: calc(26% + var(--safe-top)); transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; z-index: 50; width: max-content; max-width: 92vw; }
.toast { padding: 10px 20px; border-radius: 16px; border: 3px solid var(--ink); background: #3b2a78; font-family: var(--display); font-size: 18px; box-shadow: 0 6px 0 rgba(0, 0, 0, 0.3); text-align: center; }
.toast.gold { background: linear-gradient(180deg, #ffe066, #ffb000); color: var(--ink); }
.toast.error { background: linear-gradient(180deg, #ff9a9a, #ff4b5c); }
.toast.power { background: linear-gradient(180deg, #c7a8ff, #8b5cf6); }
.toast-enter-active { animation: pop 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.4); }
.toast-leave-active { transition: all 0.3s; }
.toast-leave-to { opacity: 0; transform: translateY(-14px); }
</style>
