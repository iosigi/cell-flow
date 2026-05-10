<script setup lang="ts">
import { ref } from 'vue'
import { useFlowsStore } from '../stores/flows'
import FlowNameEditor from './FlowNameEditor.vue'
import ImportExportControls from './ImportExportControls.vue'
import ConfirmDialog from './ConfirmDialog.vue'

const emit = defineEmits<{ 'flow-selected': [] }>()
const store = useFlowsStore()

const pendingDeleteId = ref<string | null>(null)
const showConfirm = ref(false)

function selectFlow(id: string) {
  store.setActiveFlow(id)
  emit('flow-selected')
}

function createFlow() {
  const flow = store.addFlow('Untitled Flow')
  store.setActiveFlow(flow.id)
  emit('flow-selected')
}

function requestDelete(id: string) {
  pendingDeleteId.value = id
  showConfirm.value = true
}

function confirmDelete() {
  if (pendingDeleteId.value) store.deleteFlow(pendingDeleteId.value)
  showConfirm.value = false
  pendingDeleteId.value = null
}

function cancelDelete() {
  showConfirm.value = false
  pendingDeleteId.value = null
}
</script>

<template>
  <div class="sidebar-inner">
    <div class="sidebar-header">
      <span class="sidebar-title">Cell Flow</span>
      <button @click="createFlow" class="btn-primary" aria-label="Create new flow">
        + New Flow
      </button>
    </div>

    <nav aria-label="Flows list" class="flow-nav">
      <ul role="list" class="flow-list">
        <li
          v-for="flow in store.flows"
          :key="flow.id"
          class="flow-item"
          :class="{ 'flow-item--active': flow.id === store.activeFlowId }"
        >
          <button
            class="flow-select-btn"
            @click="selectFlow(flow.id)"
            :aria-current="flow.id === store.activeFlowId ? 'true' : undefined"
          >
            <FlowNameEditor :flow-id="flow.id" :name="flow.name" />
          </button>
          <button
            class="flow-delete-btn"
            @click.stop="requestDelete(flow.id)"
            :aria-label="`Delete flow ${flow.name}`"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="2" y1="2" x2="12" y2="12" />
              <line x1="12" y1="2" x2="2" y2="12" />
            </svg>
          </button>
        </li>
      </ul>
    </nav>

    <div v-if="store.flows.length === 0" class="empty-flows">
      <p>No flows yet. Create one!</p>
    </div>

    <div class="sidebar-footer">
      <ImportExportControls />
    </div>

    <ConfirmDialog
      v-if="showConfirm"
      title="Delete flow?"
      message="This cannot be undone."
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<style scoped>
.sidebar-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
  gap: 12px;
}
.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.sidebar-title {
  font-weight: 700;
  font-size: 1.1rem;
}
.btn-primary {
  background: #3b82f6;
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
}
.btn-primary:hover {
  background: #2563eb;
}
.flow-nav {
  flex: 1;
  overflow-y: auto;
}
.flow-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.flow-item {
  display: flex;
  align-items: center;
  gap: 4px;
  border-radius: 6px;
}
.flow-item--active {
  background: rgba(29, 78, 216, 0.13);
}
.flow-select-btn {
  flex: 1;
  background: none;
  border: none;
  color: #e2e8f0;
  cursor: pointer;
  text-align: left;
  padding: 8px;
  border-radius: 6px;
}
.flow-select-btn:hover {
  background: #334155;
}
.flow-delete-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  flex-shrink: 0;
}
.flow-delete-btn:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.13);
}
.empty-flows {
  color: #6b7280;
  font-size: 0.85rem;
  text-align: center;
  padding: 16px;
}
.sidebar-footer {
  margin-top: auto;
}
</style>
