import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { loadFromSession, saveToSession } from '../../services/storage'
import type { Flow } from '../../types/flow'

const flows: Flow[] = [
  { id: 'f1', name: 'Test', cells: [], connections: [], endText: '' },
]

describe('services/storage', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns null when nothing stored', () => {
    expect(loadFromSession()).toBeNull()
  })

  it('roundtrips flows through sessionStorage', async () => {
    saveToSession(flows)
    await new Promise((r) => setTimeout(r, 300))
    const loaded = loadFromSession()
    expect(loaded).toHaveLength(1)
    expect(loaded![0].name).toBe('Test')
  })

  it('calls onQuotaExceeded when storage throws QuotaExceededError', async () => {
    const cb = vi.fn()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const e = new DOMException('Quota exceeded', 'QuotaExceededError')
      throw e
    })
    saveToSession(flows, cb)
    await new Promise((r) => setTimeout(r, 300))
    expect(cb).toHaveBeenCalled()
  })
})
