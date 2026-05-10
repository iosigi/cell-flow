<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{ title: string; message: string }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()

const dialogRef = ref<HTMLElement | null>(null)

onMounted(() => {
  dialogRef.value?.focus()
  document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('cancel')
  if (e.key === 'Tab') {
    const focusable = dialogRef.value?.querySelectorAll<HTMLElement>(
      'button, [tabindex]:not([tabindex="-1"])',
    )
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}
</script>

<template>
  <div class="dialog-overlay" role="presentation" @click.self="emit('cancel')">
    <div
      ref="dialogRef"
      class="dialog"
      role="dialog"
      :aria-label="title"
      tabindex="-1"
      @click.stop
    >
      <h2 class="dialog-title">{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="dialog-actions">
        <button class="btn-cancel" @click="emit('cancel')">Cancel</button>
        <button class="btn-confirm" @click="emit('confirm')">Delete</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 150;
}
.dialog {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 24px;
  min-width: 280px;
  max-width: 400px;
  outline: none;
}
.dialog-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 700;
}
.dialog-message {
  margin: 0 0 20px;
  color: #94a3b8;
  font-size: 0.9rem;
}
.dialog-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.btn-cancel {
  background: #334155;
  border: none;
  color: #e2e8f0;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}
.btn-cancel:hover {
  background: #475569;
}
.btn-confirm {
  background: #dc2626;
  border: none;
  color: #fff;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}
.btn-confirm:hover {
  background: #b91c1c;
}

@media (max-width: 767px) {
  .dialog-overlay {
    align-items: flex-end;
  }
  .dialog {
    width: 100%;
    border-radius: 12px 12px 0 0;
    border-bottom: none;
  }
}
</style>
