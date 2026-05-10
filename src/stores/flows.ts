import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Flow, Cell, Connection, CellState } from '../types/flow'

type CellInput = Pick<Cell, 'label' | 'position'> &
  Partial<Pick<Cell, 'state' | 'backgroundColor' | 'borderColor' | 'reaction'>>

export const useFlowsStore = defineStore('flows', () => {
  const flows = ref<Flow[]>([])
  const activeFlowId = ref<string | null>(null)

  const activeFlow = computed(
    () => flows.value.find((f) => f.id === activeFlowId.value) ?? null,
  )

  function addFlow(name: string): Flow {
    const flow: Flow = {
      id: crypto.randomUUID(),
      name,
      cells: [],
      connections: [],
      endText: 'The End',
    }
    flows.value.push(flow)
    return flow
  }

  function deleteFlow(id: string) {
    const idx = flows.value.findIndex((f) => f.id === id)
    if (idx !== -1) flows.value.splice(idx, 1)
    if (activeFlowId.value === id) activeFlowId.value = null
  }

  function updateFlow(id: string, patch: Partial<Pick<Flow, 'name' | 'endText'>>) {
    const flow = flows.value.find((f) => f.id === id)
    if (flow) Object.assign(flow, patch)
  }

  function setActiveFlow(id: string | null) {
    activeFlowId.value = id
  }

  function addCellToFlow(flowId: string, cell: CellInput): Cell {
    const flow = flows.value.find((f) => f.id === flowId)
    if (!flow) throw new Error(`Flow ${flowId} not found`)
    const newCell: Cell = {
      id: crypto.randomUUID(),
      state: 'idle',
      backgroundColor: '#3B82F6',
      borderColor: '#1D4ED8',
      reaction: 'multiply',
      ...cell,
    }
    flow.cells.push(newCell)
    return newCell
  }

  function removeCellFromFlow(flowId: string, cellId: string) {
    const flow = flows.value.find((f) => f.id === flowId)
    if (!flow) return
    flow.cells = flow.cells.filter((c) => c.id !== cellId)
    flow.connections = flow.connections.filter(
      (c) => c.fromCellId !== cellId && c.toCellId !== cellId,
    )
  }

  function setCellState(cellId: string, state: CellState) {
    for (const flow of flows.value) {
      const cell = flow.cells.find((c) => c.id === cellId)
      if (cell) {
        cell.state = state
        return
      }
    }
  }

  function updateCell(flowId: string, cellId: string, patch: Partial<Omit<Cell, 'id'>>) {
    const flow = flows.value.find((f) => f.id === flowId)
    if (!flow) return
    const cell = flow.cells.find((c) => c.id === cellId)
    if (cell) Object.assign(cell, patch)
  }

  function addConnection(flowId: string, fromCellId: string, toCellId: string): Connection {
    const flow = flows.value.find((f) => f.id === flowId)
    if (!flow) throw new Error(`Flow ${flowId} not found`)
    const conn: Connection = { id: crypto.randomUUID(), fromCellId, toCellId }
    flow.connections.push(conn)
    return conn
  }

  function removeConnection(flowId: string, connId: string) {
    const flow = flows.value.find((f) => f.id === flowId)
    if (!flow) return
    flow.connections = flow.connections.filter((c) => c.id !== connId)
  }

  function replaceFlows(newFlows: Flow[]) {
    flows.value = newFlows
  }

  return {
    flows,
    activeFlowId,
    activeFlow,
    addFlow,
    deleteFlow,
    updateFlow,
    setActiveFlow,
    addCellToFlow,
    removeCellFromFlow,
    setCellState,
    updateCell,
    addConnection,
    removeConnection,
    replaceFlows,
  }
})
