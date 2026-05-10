<template>
  <div class="empty-state" role="status" aria-live="polite">
    <div class="empty-icon" aria-hidden="true">○</div>
    <p class="empty-title">No cells yet</p>
    <p class="empty-hint">Click anywhere on the canvas to add a cell</p>
  </div>
</template>

<style scoped>
.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #6b7280;
  pointer-events: none;
}
.empty-icon {
  font-size: 3rem;
  margin-bottom: 12px;
  opacity: 0.4;
}
.empty-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 6px;
}
.empty-hint {
  font-size: 0.875rem;
  margin: 0;
}
</style>
