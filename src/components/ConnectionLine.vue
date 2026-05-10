<script setup lang="ts">
import { computed } from 'vue'
import type { Cell, Connection } from '../types/flow'

const props = defineProps<{
  connections: Connection[]
  cells: Cell[]
  drawingFrom?: Cell | null
  mousePos?: { x: number; y: number }
}>()

function getCell(id: string) {
  return props.cells.find((c) => c.id === id)
}

const paths = computed(() => {
  return props.connections
    .map((conn) => {
      const from = getCell(conn.fromCellId)
      const to = getCell(conn.toCellId)
      if (!from || !to) return null
      const f = { x: from.position.x, y: from.position.y }
      const t = { x: to.position.x, y: to.position.y }
      const mx = (f.x + t.x) / 2
      const my = (f.y + t.y) / 2
      return {
        id: conn.id,
        d: `M ${f.x} ${f.y} Q ${mx} ${my - 40} ${t.x} ${t.y}`,
      }
    })
    .filter((p): p is { id: string; d: string } => p !== null)
})
</script>

<template>
  <svg class="connection-layer" aria-hidden="true">
    <path
      v-for="p in paths"
      :key="p.id"
      :d="p.d"
      stroke="#3B82F6"
      stroke-width="2"
      fill="none"
      stroke-opacity="0.7"
    />
    <line
      v-if="drawingFrom && mousePos"
      :x1="drawingFrom.position.x"
      :y1="drawingFrom.position.y"
      :x2="mousePos.x"
      :y2="mousePos.y"
      stroke="#10B981"
      stroke-width="2"
      stroke-dasharray="6 4"
    />
  </svg>
</template>

<style scoped>
.connection-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}
</style>
