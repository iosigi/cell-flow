<script setup lang="ts">
import { ref } from 'vue'
import { useFlowsStore } from '../stores/flows'

const props = defineProps<{ flowId: string; name: string }>()
const store = useFlowsStore()

const editing = ref(false)
const draft = ref('')

function startEdit() {
  draft.value = props.name
  editing.value = true
}

function save() {
  const trimmed = draft.value.trim()
  store.updateFlow(props.flowId, { name: trimmed || props.name })
  editing.value = false
}

function cancel() {
  editing.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') save()
  if (e.key === 'Escape') cancel()
}
</script>

<template>
  <span v-if="!editing" @dblclick="startEdit" class="flow-name" :title="name">
    {{ name }}
  </span>
  <input
    v-else
    v-model="draft"
    @blur="save"
    @keydown="onKeydown"
    class="flow-name-input"
    autofocus
    aria-label="Rename flow"
  />
</template>

<style scoped>
.flow-name {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 160px;
  font-size: 0.9rem;
}
.flow-name-input {
  background: #0f172a;
  border: 1px solid #3b82f6;
  border-radius: 4px;
  color: #e2e8f0;
  padding: 2px 6px;
  font-size: 0.9rem;
  width: 100%;
  outline: none;
}
</style>
