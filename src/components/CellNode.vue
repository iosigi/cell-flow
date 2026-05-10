<script setup lang="ts">
import type { Cell } from '../types/flow'

const props = defineProps<{
  cell: Cell
  selected?: boolean
  connecting?: boolean
}>()

const emit = defineEmits<{
  click: [cell: Cell]
  'right-click': [cell: Cell, event: MouseEvent]
  'dbl-click': [cell: Cell]
}>()

function onClick(e: MouseEvent) {
  e.stopPropagation()
  emit('click', props.cell)
}

function onRightClick(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  emit('right-click', props.cell, e)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    emit('click', props.cell)
  }
  if (e.key === 'F10' && e.shiftKey) {
    e.preventDefault()
    emit('right-click', props.cell, new MouseEvent('contextmenu'))
  }
}
</script>

<template>
  <div
    class="cell-node"
    :class="[
      `cell-node--${cell.state}`,
      { 'cell-node--selected': selected, 'cell-node--connecting': connecting },
    ]"
    :style="{
      left: `${cell.position.x}px`,
      top: `${cell.position.y}px`,
      backgroundColor: cell.backgroundColor,
      borderColor: cell.borderColor,
    }"
    :data-cell-id="cell.id"
    role="button"
    :aria-label="`Cell: ${cell.label}, state: ${cell.state}`"
    tabindex="0"
    @click="onClick"
    @contextmenu="onRightClick"
    @keydown="onKeydown"
    @dblclick="() => emit('dbl-click', cell)"
  >
    <span class="cell-label" :title="cell.label">{{ cell.label }}</span>
  </div>
</template>

<style scoped>
.cell-node {
  position: absolute;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transform: translate(-50%, -50%);
  transition: box-shadow 0.15s, opacity 0.15s;
  user-select: none;
}
.cell-node:hover {
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.2);
}
.cell-node:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 4px;
}
.cell-node--idle {
  opacity: 1;
}
.cell-node--multiplying {
  animation: pulse-scale 0.6s ease-in-out;
}
.cell-node--mutating {
  animation: hue-rotate 0.4s ease-in-out;
}
.cell-node--dying {
  opacity: 0.4;
  animation: shrink 0.5s ease-in-out forwards;
}
.cell-node--dead {
  opacity: 0;
  pointer-events: none;
}
.cell-node--selected {
  box-shadow: 0 0 0 4px #3b82f6;
}
.cell-node--connecting {
  box-shadow: 0 0 0 4px #10b981;
}
.cell-label {
  font-size: 0.7rem;
  font-weight: 600;
  color: #fff;
  text-align: center;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
  max-width: 60px;
}
@keyframes pulse-scale {
  0% {
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
}
@keyframes hue-rotate {
  0%,
  100% {
    filter: hue-rotate(0deg);
  }
  50% {
    filter: hue-rotate(60deg);
  }
}
@keyframes shrink {
  0% {
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    transform: translate(-50%, -50%) scale(0);
  }
}
</style>
