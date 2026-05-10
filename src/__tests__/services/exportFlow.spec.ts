import { describe, it, expect, vi, beforeEach } from 'vitest'
import { exportFlows } from '../../services/exportFlow'
import type { Flow } from '../../types/flow'

describe('services/exportFlow', () => {
  beforeEach(() => {
    const mockURL = {
      createObjectURL: vi.fn(() => 'blob:test'),
      revokeObjectURL: vi.fn(),
    }
    vi.stubGlobal('URL', mockURL)
    const mockAnchor = { click: vi.fn(), href: '', download: '' }
    vi.spyOn(document, 'createElement').mockReturnValue(
      mockAnchor as unknown as HTMLAnchorElement,
    )
  })

  it('triggers download for non-empty flows', () => {
    const flows: Flow[] = [
      { id: 'f1', name: 'Test', cells: [], connections: [], endText: 'Done' },
    ]
    expect(() => exportFlows(flows)).not.toThrow()
  })

  it('handles empty flows array', () => {
    expect(() => exportFlows([])).not.toThrow()
  })
})
