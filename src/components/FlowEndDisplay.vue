<script setup lang="ts">
defineProps<{ endText: string }>()
</script>

<template>
  <div class="end-display" role="status" aria-live="assertive">
    <p class="end-text">{{ endText }}</p>
  </div>
</template>

<style scoped>
.end-display {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(4px);
  animation: fade-in 0.6s ease forwards;
  z-index: 20;
}
.end-text {
  font-size: 2.5rem;
  font-weight: 700;
  color: #e2e8f0;
  text-align: center;
  max-width: 600px;
  text-shadow: 0 2px 20px rgba(59, 130, 246, 0.5);
}
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
