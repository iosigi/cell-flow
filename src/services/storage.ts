import type { Flow } from '../types/flow'
import { useLogger } from './logger'

const STORAGE_KEY = 'cell-flow-state'
const logger = useLogger()
let debounceTimer: ReturnType<typeof setTimeout> | null = null

export function loadFromSession(): Flow[] | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Flow[]) : null
  } catch (e) {
    logger.error('Failed to load from session storage', e)
    return null
  }
}

export function saveToSession(flows: Flow[], onQuotaExceeded?: () => void): void {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flows))
    } catch (e) {
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        logger.error('Session storage quota exceeded')
        onQuotaExceeded?.()
      } else {
        logger.error('Failed to save to session storage', e)
      }
    }
  }, 200)
}
