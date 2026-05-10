import gsap from 'gsap'

const MAX_CELLS = 50
let animationLocked = false
let lockTimeout: ReturnType<typeof setTimeout> | null = null

export interface MitosisResult {
  success: boolean
  reason?: string
}

export function canMitosize(currentCellCount: number): boolean {
  return currentCellCount < MAX_CELLS && !animationLocked
}

export function acquireLock(): boolean {
  if (animationLocked) return false
  animationLocked = true
  lockTimeout = setTimeout(() => releaseLock(), 5000)
  return true
}

export function releaseLock() {
  animationLocked = false
  if (lockTimeout) {
    clearTimeout(lockTimeout)
    lockTimeout = null
  }
}

export interface MitosisConfig {
  parentEl: HTMLElement
  onComplete: (
    daughter1Pos: { x: number; y: number },
    daughter2Pos: { x: number; y: number },
  ) => void
  onInterrupt?: () => void
  offset?: number
}

export function playMitosisAnimation(config: MitosisConfig): gsap.core.Timeline {
  const { parentEl, onComplete, onInterrupt, offset = 60 } = config

  const rect = parentEl.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2

  const d1Pos = { x: cx - offset, y: cy - offset }
  const d2Pos = { x: cx + offset, y: cy + offset }

  const tl = gsap.timeline({
    onComplete: () => {
      releaseLock()
      onComplete(d1Pos, d2Pos)
    },
    onInterrupt: () => {
      releaseLock()
      onInterrupt?.()
    },
  })

  tl.to(parentEl, { scale: 1.3, duration: 0.2, ease: 'power2.out' })
    .to(parentEl, { scale: 0.8, duration: 0.15, ease: 'power2.in' })
    .to(parentEl, { opacity: 0, scale: 0, duration: 0.25, ease: 'power2.in' })

  return tl
}
