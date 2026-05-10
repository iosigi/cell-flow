<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useSessionStorage } from '../composables/useSessionStorage'
import FlowMenuSidebar from './FlowMenuSidebar.vue'
import FlowCanvas from './FlowCanvas.vue'
import ToastNotification from './ToastNotification.vue'

const { isHydrating } = useSessionStorage()
const showSidebar = ref(true)
const isMobile = ref(false)
const isTablet = ref(false)

function checkBreakpoint() {
  const w = window.innerWidth
  isMobile.value = w < 768
  isTablet.value = w >= 768 && w < 1024
  if (isMobile.value || isTablet.value) showSidebar.value = false
  else showSidebar.value = true
}

onMounted(() => {
  checkBreakpoint()
  window.addEventListener('resize', checkBreakpoint)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkBreakpoint)
})

function toggleSidebar() {
  showSidebar.value = !showSidebar.value
}
function closeSidebar() {
  showSidebar.value = false
}
</script>

<template>
  <div class="app-shell" :class="{ hydrating: isHydrating }">
    <header v-if="isMobile || isTablet" class="mobile-header">
      <button @click="toggleSidebar" aria-label="Toggle menu" class="hamburger-btn">
        <span class="sr-only">Menu</span>
        <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <span class="app-title">Cell Flow</span>
    </header>

    <div
      v-if="(isMobile || isTablet) && showSidebar"
      class="sidebar-backdrop"
      @click="closeSidebar"
      aria-hidden="true"
    />

    <aside
      class="sidebar"
      :class="{
        'sidebar--overlay': isMobile || isTablet,
        'sidebar--open': showSidebar,
      }"
      aria-label="Flow menu"
    >
      <FlowMenuSidebar
        @flow-selected="
          () => {
            if (isMobile || isTablet) closeSidebar()
          }
        "
      />
    </aside>

    <main class="canvas-area">
      <template v-if="!isHydrating">
        <FlowCanvas />
      </template>
      <template v-else>
        <div class="hydrating-skeleton" aria-busy="true" aria-label="Loading...">
          <div class="skeleton-bar" />
          <div class="skeleton-bar skeleton-bar--sm" />
        </div>
      </template>
    </main>

    <ToastNotification />
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: 280px 1fr;
  grid-template-rows: 1fr;
  height: 100vh;
  overflow: hidden;
  background-color: #0f172a;
  color: #e2e8f0;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.mobile-header {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #1e293b;
  border-bottom: 1px solid #334155;
}
.app-title {
  font-weight: 700;
  font-size: 1.1rem;
}
.hamburger-btn {
  background: none;
  border: none;
  color: #e2e8f0;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
}
.hamburger-btn:hover {
  background: #334155;
}
.sidebar {
  background: #1e293b;
  border-right: 1px solid #334155;
  overflow-y: auto;
  width: 280px;
  flex-shrink: 0;
}
.sidebar--overlay {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 50;
  transform: translateX(-100%);
  transition: transform 0.25s ease;
  width: 280px;
}
.sidebar--overlay.sidebar--open {
  transform: translateX(0);
}
.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 40;
}
.canvas-area {
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
}
.hydrating-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 32px;
}
.skeleton-bar {
  height: 16px;
  background: #334155;
  border-radius: 8px;
  width: 60%;
  animation: pulse 1.5s ease-in-out infinite;
}
.skeleton-bar--sm {
  width: 40%;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

@media (min-width: 1024px) {
  .app-shell {
    grid-template-columns: 280px 1fr;
  }
  .mobile-header {
    display: none;
  }
}
@media (min-width: 768px) and (max-width: 1023px) {
  .app-shell {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
}
@media (max-width: 767px) {
  .app-shell {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
}
</style>
