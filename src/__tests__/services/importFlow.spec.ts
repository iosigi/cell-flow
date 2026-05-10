import { describe, it, expect, vi } from 'vitest'
import { importFlows } from '../../services/importFlow'
import type { FlowExportEnvelope } from '../../types/flow'

function makeFile(content: string): File {
  return new File([content], 'test.json', { type: 'application/json' })
}

interface MockInput {
  type: string
  accept: string
  click: ReturnType<typeof vi.fn>
  files: File[]
  onchange: (() => void) | null
}

function makeMockInput(file: File): MockInput {
  return {
    type: '',
    accept: '',
    click: vi.fn(),
    files: [file],
    onchange: null,
  }
}

describe('services/importFlow', () => {
  it('rejects unknown schema version', async () => {
    const env = { schemaVersion: 99, exportedAt: '', flows: [] }
    const mockInput = makeMockInput(makeFile(JSON.stringify(env)))
    vi.spyOn(document, 'createElement').mockReturnValueOnce(
      mockInput as unknown as HTMLInputElement,
    )
    const promise = importFlows()
    await Promise.resolve()
    mockInput.onchange?.()
    await expect(promise).rejects.toThrow('Unknown schema version')
  })

  it('rejects cyclic connections', async () => {
    const env: FlowExportEnvelope = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      flows: [
        {
          id: 'f1',
          name: 'Cycle',
          endText: '',
          cells: [
            {
              id: 'c1',
              label: 'A',
              position: { x: 0, y: 0 },
              state: 'idle',
              backgroundColor: '#000',
              borderColor: '#000',
              reaction: 'multiply',
            },
            {
              id: 'c2',
              label: 'B',
              position: { x: 10, y: 10 },
              state: 'idle',
              backgroundColor: '#000',
              borderColor: '#000',
              reaction: 'multiply',
            },
          ],
          connections: [
            { id: 'conn1', fromCellId: 'c1', toCellId: 'c2' },
            { id: 'conn2', fromCellId: 'c2', toCellId: 'c1' },
          ],
        },
      ],
    }
    const mockInput = makeMockInput(makeFile(JSON.stringify(env)))
    vi.spyOn(document, 'createElement').mockReturnValueOnce(
      mockInput as unknown as HTMLInputElement,
    )
    const promise = importFlows()
    await Promise.resolve()
    mockInput.onchange?.()
    await expect(promise).rejects.toThrow('circular connection')
  })

  it('resolves valid import', async () => {
    const env: FlowExportEnvelope = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      flows: [
        { id: 'f2', name: 'Valid', cells: [], connections: [], endText: 'Done' },
      ],
    }
    const mockInput = makeMockInput(makeFile(JSON.stringify(env)))
    vi.spyOn(document, 'createElement').mockReturnValueOnce(
      mockInput as unknown as HTMLInputElement,
    )
    const promise = importFlows()
    await Promise.resolve()
    mockInput.onchange?.()
    const result = await promise
    expect(result).toHaveLength(1)
    expect(result![0].name).toBe('Valid')
  })
})
