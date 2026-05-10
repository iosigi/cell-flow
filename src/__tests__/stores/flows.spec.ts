import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFlowsStore } from '../../stores/flows'

describe('stores/flows', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('addFlow', () => {
    it('creates a flow with generated id and empty cells array', () => {
      const store = useFlowsStore()
      store.addFlow('Alpha Flow')
      expect(store.flows).toHaveLength(1)
      expect(store.flows[0].name).toBe('Alpha Flow')
      expect(store.flows[0].cells).toEqual([])
      expect(store.flows[0].connections).toEqual([])
    })

    it('stores empty string name without throwing', () => {
      const store = useFlowsStore()
      store.addFlow('')
      expect(store.flows).toHaveLength(1)
      expect(store.flows[0].name).toBe('')
    })
  })

  describe('deleteFlow', () => {
    it('removes the targeted flow and leaves others intact', () => {
      const store = useFlowsStore()
      const a = store.addFlow('A')
      store.addFlow('B')
      store.deleteFlow(a.id)
      expect(store.flows).toHaveLength(1)
      expect(store.flows[0].name).toBe('B')
    })

    it('is a no-op for non-existent id', () => {
      const store = useFlowsStore()
      store.addFlow('X')
      store.addFlow('Y')
      store.deleteFlow('ghost-99')
      expect(store.flows).toHaveLength(2)
    })
  })

  describe('updateFlow', () => {
    it('mutates only the targeted flow name', () => {
      const store = useFlowsStore()
      const c = store.addFlow('Charlie')
      const d = store.addFlow('Delta')
      store.updateFlow(c.id, { name: 'Renamed C' })
      expect(store.flows.find((f) => f.id === c.id)!.name).toBe('Renamed C')
      expect(store.flows.find((f) => f.id === d.id)!.name).toBe('Delta')
    })
  })

  describe('setActiveFlow', () => {
    it('sets activeFlowId', () => {
      const store = useFlowsStore()
      const e = store.addFlow('E')
      store.setActiveFlow(e.id)
      expect(store.activeFlowId).toBe(e.id)
    })

    it('clears active selection when called with null', () => {
      const store = useFlowsStore()
      const f = store.addFlow('F')
      store.setActiveFlow(f.id)
      store.setActiveFlow(null)
      expect(store.activeFlowId).toBeNull()
    })
  })

  describe('addCellToFlow', () => {
    it('appends a cell with default idle state', () => {
      const store = useFlowsStore()
      const g = store.addFlow('G')
      store.addCellToFlow(g.id, { label: 'Gamma', position: { x: 120, y: 250 } })
      expect(g.cells).toHaveLength(1)
      expect(g.cells[0].state).toBe('idle')
      expect(g.cells[0].position).toEqual({ x: 120, y: 250 })
    })
  })

  describe('removeCellFromFlow', () => {
    it('removes cell and associated connections', () => {
      const store = useFlowsStore()
      const flow = store.addFlow('H')
      const cell = store.addCellToFlow(flow.id, {
        label: 'H',
        position: { x: 0, y: 0 },
      })
      const other = store.addCellToFlow(flow.id, {
        label: 'I',
        position: { x: 10, y: 10 },
      })
      store.addConnection(flow.id, cell.id, other.id)
      store.removeCellFromFlow(flow.id, cell.id)
      expect(flow.cells).toHaveLength(1)
      expect(flow.connections).toHaveLength(0)
    })
  })

  describe('setCellState', () => {
    it('transitions a cell to multiplying', () => {
      const store = useFlowsStore()
      const flow = store.addFlow('I')
      const cell = store.addCellToFlow(flow.id, {
        label: 'i',
        position: { x: 0, y: 0 },
      })
      store.setCellState(cell.id, 'multiplying')
      expect(flow.cells[0].state).toBe('multiplying')
    })

    it('setting dead on already-dead cell is idempotent', () => {
      const store = useFlowsStore()
      const flow = store.addFlow('J')
      const cell = store.addCellToFlow(flow.id, {
        label: 'j',
        position: { x: 0, y: 0 },
      })
      store.setCellState(cell.id, 'dead')
      store.setCellState(cell.id, 'dead')
      expect(flow.cells[0].state).toBe('dead')
    })
  })
})
