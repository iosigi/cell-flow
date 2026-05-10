import type { Flow, FlowExportEnvelope } from '../types/flow'

function hasCycle(flows: Flow[]): boolean {
  for (const flow of flows) {
    const visited = new Set<string>()
    const stack = new Set<string>()
    const adj = new Map<string, string[]>()
    for (const conn of flow.connections) {
      if (!adj.has(conn.fromCellId)) adj.set(conn.fromCellId, [])
      adj.get(conn.fromCellId)!.push(conn.toCellId)
    }
    for (const cell of flow.cells) {
      if (!visited.has(cell.id)) {
        const iterStack: Array<{ id: string; done: boolean }> = [{ id: cell.id, done: false }]
        while (iterStack.length) {
          const top = iterStack[iterStack.length - 1]
          if (!top.done) {
            if (stack.has(top.id)) return true
            if (visited.has(top.id)) {
              iterStack.pop()
              continue
            }
            visited.add(top.id)
            stack.add(top.id)
            top.done = true
            for (const neighbor of adj.get(top.id) ?? []) {
              iterStack.push({ id: neighbor, done: false })
            }
          } else {
            stack.delete(top.id)
            iterStack.pop()
          }
        }
      }
    }
  }
  return false
}

export function importFlows(): Promise<Flow[] | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input') as HTMLInputElement
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(null)
        return
      }
      try {
        const text = await file.text()
        const parsed = JSON.parse(text) as FlowExportEnvelope
        if (parsed.schemaVersion !== 1) {
          throw new Error(`Unknown schema version: ${parsed.schemaVersion}`)
        }
        if (!Array.isArray(parsed.flows)) {
          throw new Error('Invalid format: flows must be an array')
        }
        if (hasCycle(parsed.flows)) {
          throw new Error('Import failed: circular connection detected')
        }
        resolve(parsed.flows)
      } catch (e) {
        reject(e)
      }
    }
    input.click()
  })
}
