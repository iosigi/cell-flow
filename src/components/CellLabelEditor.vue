<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ cellId: string; flowId: string; label: string }>()
const emit = defineEmits<{ save: [label: string]; cancel: [] }>()

const draft = ref(props.label)

watch(
  () => props.label,
  (v) => {
    draft.value = v
  },
)

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') emit('save', draft.value.trim() || props.label)
  if (e.key === 'Escape') emit('cancel')
}
</script>

<template>
  <input
    v-model="draft"
    class="label-input"
    @blur="emit('save', draft.trim() || label)"
    @keydown="onKeydown"
    autofocus
    aria-label="Edit cell label"
    maxlength="50"
  />
</template>

<style scoped>
.label-input {
  background: #0f172a;
  border: 1px solid #3b82f6;
  border-radius: 4px;
  color: #fff;
  padding: 2px 4px;
  font-size: 0.7rem;
  width: 60px;
  text-align: center;
  outline: none;
}
</style>
