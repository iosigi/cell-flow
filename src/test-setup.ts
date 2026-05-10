import { vi } from 'vitest'

vi.mock('gsap', () => {
  const timelineMock = () => ({
    to: vi.fn().mockReturnThis(),
    kill: vi.fn(),
  })

  return {
    default: {
      to: vi.fn(() => ({ kill: vi.fn() })),
      timeline: vi.fn(() => timelineMock()),
      globalTimeline: {
        pause: vi.fn(),
        resume: vi.fn(),
        timeScale: vi.fn(),
      },
    },
    gsap: {
      to: vi.fn(),
      timeline: vi.fn(() => timelineMock()),
    },
  }
})

if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.randomUUID) {
  let counter = 0
  Object.defineProperty(globalThis, 'crypto', {
    value: {
      randomUUID: () => `test-uuid-${++counter}`,
    },
    writable: true,
    configurable: true,
  })
}
