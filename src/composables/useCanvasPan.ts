import { ref, type Ref } from 'vue'

export interface PanZoomState {
  x: number
  y: number
  scale: number
}

export function useCanvasPan(containerRef: Ref<HTMLElement | null>) {
  const transform = ref<PanZoomState>({ x: 0, y: 0, scale: 1 })

  let isDragging = false
  let startX = 0
  let startY = 0

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0) return
    isDragging = true
    startX = e.clientX - transform.value.x
    startY = e.clientY - transform.value.y
    containerRef.value?.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDragging) return
    transform.value.x = e.clientX - startX
    transform.value.y = e.clientY - startY
  }

  function onPointerUp() {
    isDragging = false
  }

  function onWheel(e: WheelEvent) {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    transform.value.scale = Math.min(4, Math.max(0.25, transform.value.scale * delta))
  }

  let lastTouchDist = 0
  function onTouchStart(e: TouchEvent) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      lastTouchDist = Math.hypot(dx, dy)
    } else if (e.touches.length === 1) {
      startX = e.touches[0].clientX - transform.value.x
      startY = e.touches[0].clientY - transform.value.y
      isDragging = true
    }
  }

  function onTouchMove(e: TouchEvent) {
    e.preventDefault()
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      if (lastTouchDist > 0) {
        const delta = dist / lastTouchDist
        transform.value.scale = Math.min(4, Math.max(0.25, transform.value.scale * delta))
      }
      lastTouchDist = dist
    } else if (e.touches.length === 1 && isDragging) {
      transform.value.x = e.touches[0].clientX - startX
      transform.value.y = e.touches[0].clientY - startY
    }
  }

  function onTouchEnd() {
    isDragging = false
    lastTouchDist = 0
  }

  function resetTransform() {
    transform.value = { x: 0, y: 0, scale: 1 }
  }

  return {
    transform,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onWheel,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    resetTransform,
  }
}
