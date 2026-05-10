<script setup lang="ts">
import { useFlowsStore } from '../stores/flows'
import { exportFlows } from '../services/exportFlow'
import { importFlows } from '../services/importFlow'
import { useToastsStore } from '../stores/toasts'

const store = useFlowsStore()
const toasts = useToastsStore()

function handleExport() {
  try {
    exportFlows(store.flows)
    toasts.add({ message: 'Exported successfully', type: 'success' })
  } catch {
    toasts.add({ message: 'Export failed', type: 'error' })
  }
}

async function handleImport() {
  try {
    const imported = await importFlows()
    if (imported) {
      store.replaceFlows(imported)
      toasts.add({
        message: `Imported ${imported.length} flow(s)`,
        type: 'success',
      })
    }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Import failed'
    toasts.add({ message: msg, type: 'error' })
  }
}
</script>

<template>
  <div class="controls">
    <button @click="handleExport" class="control-btn" aria-label="Export flows as JSON">
      Export JSON
    </button>
    <button @click="handleImport" class="control-btn" aria-label="Import flows from JSON">
      Import JSON
    </button>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  gap: 8px;
}
.control-btn {
  flex: 1;
  background: #334155;
  border: none;
  color: #e2e8f0;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
}
.control-btn:hover {
  background: #475569;
}
</style>
