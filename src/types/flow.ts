export type CellState = 'idle' | 'multiplying' | 'mutating' | 'dying' | 'dead'

export interface Cell {
  id: string
  label: string
  position: { x: number; y: number }
  state: CellState
  backgroundColor: string
  borderColor: string
  reaction: 'multiply' | 'mutate' | 'die'
}

export interface Connection {
  id: string
  fromCellId: string
  toCellId: string
}

export interface Flow {
  id: string
  name: string
  cells: Cell[]
  connections: Connection[]
  endText: string
}

export interface FlowExportEnvelope {
  schemaVersion: 1
  exportedAt: string
  flows: Flow[]
}
