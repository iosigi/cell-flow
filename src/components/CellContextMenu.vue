<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { Cell } from '../types/flow'

defineProps<{
  cell: Cell
  x: number
  y: number
  flowId: string
}>()

const emit = defineEmits<{
  close: []
  'set-reaction': [reaction: 'multiply' | 'mutate' | 'die']
  'edit-label': []
  'delete-cell': []
  'start-connect': []
}>()

const menuRef = ref<HTMLElement | null>(null)

onMounted(() => {
  menuRef.value?.focus()
  document.addEventListener('click', handleOutsideClick)
  document.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick)
  document.removeEventListener('keydown', handleGlobalKeydown)
})

function handleOutsideClick(e: MouseEvent) {
  if (!menuRef.value?.contains(e.target as Node)) emit('close')
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
</script>

<template>
  <div
    ref="menuRef"
    class="context-menu"
    :style="{ left: `${x}px`, top: `${y}px` }"
    role="menu"
    aria-label="Cell options"
    tabindex="-1"
  >
    <button role="menuitem" @click="emit('set-reaction', 'multiply')">
      Reaction: Multiply
    </button>
    <button role="menuitem" @click="emit('set-reaction', 'mutate')">
      Reaction: Mutate
    </button>
    <button role="menuitem" @click="emit('set-reaction', 'die')">
      Reaction: Die
    </button>
    <hr />
    <button role="menuitem" @click="emit('edit-label')">Edit Label</button>
    <button role="menuitem" @click="emit('start-connect')">Connect to...</button>
    <hr />
    <button role="menuitem" class="danger" @click="emit('delete-cell')">
      Delete Cell
    </button>
  </div>
</template>

<style scoped>
.context-menu {
  position: fixed;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 6px;
  min-width: 160px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}
.context-menu button {
  background: none;
  border: none;
  color: #e2e8f0;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  font-size: 0.875rem;
  width: 100%;
}
.context-menu button:hover,
.context-menu button:focus {
  background: #334155;
  outline: none;
}
.context-menu button.danger:hover {
  color: #ef4444;
}
.context-menu hr {
  border-color: #334155;
  margin: 4px 0;
}
</style>
