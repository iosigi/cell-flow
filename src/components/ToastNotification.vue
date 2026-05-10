<script setup lang="ts">
import { useToastsStore } from '../stores/toasts'
const store = useToastsStore()
</script>

<template>
  <div class="toast-container" aria-live="polite" aria-atomic="false" role="status">
    <TransitionGroup name="toast">
      <div
        v-for="toast in store.toasts"
        :key="toast.id"
        class="toast"
        :class="`toast--${toast.type}`"
        role="alert"
      >
        <span>{{ toast.message }}</span>
        <button
          @click="store.remove(toast.id)"
          class="toast-close"
          aria-label="Dismiss notification"
        >
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 200;
  max-width: 360px;
}
.toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.875rem;
  color: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}
.toast--success {
  background: #059669;
}
.toast--error {
  background: #dc2626;
}
.toast--warning {
  background: #d97706;
}
.toast--info {
  background: #2563eb;
}
.toast-close {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  padding: 0 4px;
  opacity: 0.8;
}
.toast-close:hover {
  opacity: 1;
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
