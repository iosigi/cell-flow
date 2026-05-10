import type { Flow, FlowExportEnvelope } from '../types/flow'

export function exportFlows(flows: Flow[]): void {
  const envelope: FlowExportEnvelope = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    flows,
  }
  const json = JSON.stringify(envelope, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a') as HTMLAnchorElement
  a.href = url
  a.download = `cell-flow-export-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
