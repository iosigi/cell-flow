import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'

export function useMotion() {
  const prefersReducedMotion = ref(false)

  let mediaQuery: MediaQueryList | null = null

  function handleMotionChange(e: MediaQueryListEvent | MediaQueryList) {
    prefersReducedMotion.value = e.matches
    if (e.matches) {
      gsap.globalTimeline.timeScale(1000)
    } else {
      gsap.globalTimeline.timeScale(1)
    }
  }

  function handleVisibility() {
    if (document.hidden) {
      gsap.globalTimeline.pause()
    } else {
      gsap.globalTimeline.resume()
    }
  }

  onMounted(() => {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    handleMotionChange(mediaQuery)
    mediaQuery.addEventListener('change', handleMotionChange)
    document.addEventListener('visibilitychange', handleVisibility)
  })

  onUnmounted(() => {
    mediaQuery?.removeEventListener('change', handleMotionChange)
    document.removeEventListener('visibilitychange', handleVisibility)
  })

  return { prefersReducedMotion }
}
