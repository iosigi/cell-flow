<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFlowsStore } from '../stores/flows'
import { useToastsStore } from '../stores/toasts'
import { useCanvasPan } from '../composables/useCanvasPan'
import {
  canMitosize,
  acquireLock,
  playMitosisAnimation,
} from '../animations/MitosisAnimationController'
import CellNode from './CellNode.vue'
import ConnectionLine from './ConnectionLine.vue'
import CellContextMenu from './CellContextMenu.vue'
import CellLabelEditor from './CellLabelEditor.vue'
import EmptyFlowState from './EmptyFlowState.vue'
import FlowEndDisplay from './FlowEndDisplay.vue'
import type { Cell } from '../types/flow'

const store = useFlowsStore()
const toasts = useToastsStore()
const containerRef = ref<HTMLElement | null>(null)

const {
  transform,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onWheel,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
} = useCanvasPan(containerRef)

const activeFlow = computed(() => store.activeFlow)
const allDead = computed(() => {
  if (!activeFlow.value) return false
  return (
    activeFlow.value.cells.length > 0 &&
    activeFlow.value.cells.every((c) => c.state === 'dead')
  )
})

const contextMenu = ref<{ cell: Cell; x: number; y: number } | null>(null)
const editingCellId = ref<string | null>(null)
const connectingFrom = ref<Cell | null>(null)
const mousePos = ref({ x: 0, y: 0 })

function onCanvasClick(e: MouseEvent) {
  if (!activeFlow.value) return
  if (e.target !== containerRef.value && !(e.target as HTMLElement)?.classList.contains('canvas-inner')) {
    contextMenu.value = null
    return
  }
  contextMenu.value = null
  if (connectingFrom.value) {
    connectingFrom.value = null
    return
  }

  const rect = containerRef.value!.getBoundingClientRect()
  const x = (e.clientX - rect.left - transform.value.x) / transform.value.scale
  const y = (e.clientY - rect.top - transform.value.y) / transform.value.scale

  store.addCellToFlow(activeFlow.value.id, {
    label: 'Cell',
    position: { x, y },
  })
}

function onCellClick(cell: Cell) {
  if (!activeFlow.value) return
  contextMenu.value = null

  if (connectingFrom.value) {
    if (connectingFrom.value.id !== cell.id) {
      store.addConnection(activeFlow.value.id, connectingFrom.value.id, cell.id)
    }
    connectingFrom.value = null
    return
  }

  if (cell.reaction === 'multiply') {
    handleMitosis(cell)
  } else if (cell.reaction === 'mutate') {
    store.setCellState(cell.id, 'mutating')
    setTimeout(() => store.setCellState(cell.id, 'idle'), 500)
  } else if (cell.reaction === 'die') {
    store.setCellState(cell.id, 'dying')
    setTimeout(() => {
      if (activeFlow.value) {
        store.removeCellFromFlow(activeFlow.value.id, cell.id)
      }
    }, 600)
  }
}

function handleMitosis(cell: Cell) {
  if (!activeFlow.value) return
  const currentCount = activeFlow.value.cells.length
  if (!canMitosize(currentCount)) {
    if (currentCount >= 50) {
      toasts.add({ message: 'Maximum 50 cells reached', type: 'warning' })
    }
    return
  }
  if (!acquireLock()) return

  store.setCellState(cell.id, 'multiplying')
  const el = containerRef.value?.querySelector(
    `[data-cell-id="${cell.id}"]`,
  ) as HTMLElement | null

  if (!el || !activeFlow.value) return

  playMitosisAnimation({
    parentEl: el,
    offset: 60,
    onComplete: (d1Pos, d2Pos) => {
      if (!activeFlow.value || !containerRef.value) return
      const rect = containerRef.value.getBoundingClientRect()
      const toCanvas = (pos: { x: number; y: number }) => ({
        x: (pos.x - rect.left - transform.value.x) / transform.value.scale,
        y: (pos.y - rect.top - transform.value.y) / transform.value.scale,
      })
      store.removeCellFromFlow(activeFlow.value.id, cell.id)
      store.addCellToFlow(activeFlow.value.id, {
        label: cell.label,
        position: toCanvas(d1Pos),
      })
      store.addCellToFlow(activeFlow.value.id, {
        label: cell.label,
        position: toCanvas(d2Pos),
      })
    },
    onInterrupt: () => {
      store.setCellState(cell.id, 'idle')
    },
  })
}

function onCellRightClick(cell: Cell, e: MouseEvent) {
  contextMenu.value = { cell, x: e.clientX, y: e.clientY }
}

function onCellDblClick(cell: Cell) {
  editingCellId.value = cell.id
}

function onContextMenuSetReaction(reaction: 'multiply' | 'mutate' | 'die') {
  if (!activeFlow.value || !contextMenu.value) return
  store.updateCell(activeFlow.value.id, contextMenu.value.cell.id, { reaction })
  contextMenu.value = null
}

function onContextMenuEditLabel() {
  if (!contextMenu.value) return
  editingCellId.value = contextMenu.value.cell.id
  contextMenu.value = null
}

function onContextMenuDeleteCell() {
  if (!activeFlow.value || !contextMenu.value) return
  store.removeCellFromFlow(activeFlow.value.id, contextMenu.value.cell.id)
  contextMenu.value = null
}

function onContextMenuStartConnect() {
  if (!contextMenu.value) return
  connectingFrom.value = contextMenu.value.cell
  contextMenu.value = null
}

function saveCellLabel(cell: Cell, label: string) {
  if (!activeFlow.value) return
  store.updateCell(activeFlow.value.id, cell.id, { label })
  editingCellId.value = null
}

function onMouseMove(e: MouseEvent) {
  const rect = containerRef.value?.getBoundingClientRect()
  if (rect) {
    mousePos.value = {
      x: (e.clientX - rect.left - transform.value.x) / transform.value.scale,
      y: (e.clientY - rect.top - transform.value.y) / transform.value.scale,
    }
  }
}
</script>

<template>
  <div class="flow-canvas-wrapper">
    <template v-if="!activeFlow">
      <div class="no-flow">Select or create a flow from the sidebar</div>
    </template>
    <template v-else>
      <div
        ref="containerRef"
        class="canvas"
        @click="onCanvasClick"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @wheel.prevent="onWheel"
        @touchstart.passive="onTouchStart"
        @touchmove.prevent="onTouchMove"
        @touchend="onTouchEnd"
        @mousemove="onMouseMove"
        :style="{ cursor: connectingFrom ? 'crosshair' : 'default' }"
        role="region"
        :aria-label="`Canvas for flow: ${activeFlow.name}`"
      >
        <div
          class="canvas-inner"
          :style="{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          }"
        >
          <ConnectionLine
            :connections="activeFlow.connections"
            :cells="activeFlow.cells"
            :drawing-from="connectingFrom"
            :mouse-pos="mousePos"
          />

          <template v-for="cell in activeFlow.cells" :key="cell.id">
            <div
              v-if="editingCellId === cell.id"
              class="cell-editor-wrapper"
              :style="{
                left: `${cell.position.x}px`,
                top: `${cell.position.y}px`,
              }"
            >
              <CellLabelEditor
                :cell-id="cell.id"
                :flow-id="activeFlow.id"
                :label="cell.label"
                @save="(label) => saveCellLabel(cell, label)"
                @cancel="editingCellId = null"
              />
            </div>
            <CellNode
              v-else
              :cell="cell"
              :connecting="connectingFrom?.id === cell.id"
              @click="onCellClick"
              @right-click="onCellRightClick"
              @dbl-click="onCellDblClick"
            />
          </template>

          <EmptyFlowState v-if="activeFlow.cells.length === 0" />
        </div>
      </div>

      <FlowEndDisplay v-if="allDead" :end-text="activeFlow.endText" />

      <CellContextMenu
        v-if="contextMenu"
        :cell="contextMenu.cell"
        :x="contextMenu.x"
        :y="contextMenu.y"
        :flow-id="activeFlow.id"
        @close="contextMenu = null"
        @set-reaction="onContextMenuSetReaction"
        @edit-label="onContextMenuEditLabel"
        @delete-cell="onContextMenuDeleteCell"
        @start-connect="onContextMenuStartConnect"
      />
    </template>
  </div>
</template>

<style scoped>
.flow-canvas-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.canvas {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: #0f172a;
  background-image: radial-gradient(circle, #334155 1px, transparent 1px);
  background-size: 40px 40px;
}
.canvas-inner {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
}
.no-flow {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6b7280;
  font-size: 1rem;
}
.cell-editor-wrapper {
  position: absolute;
  transform: translate(-50%, -50%);
}
</style>
