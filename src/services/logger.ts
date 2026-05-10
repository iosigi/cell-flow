const isDev = import.meta.env.DEV

export function useLogger() {
  return {
    log: (...args: unknown[]) => {
      if (isDev) console.log('[cell-flow]', ...args)
    },
    warn: (...args: unknown[]) => {
      if (isDev) console.warn('[cell-flow]', ...args)
    },
    error: (...args: unknown[]) => {
      if (isDev) console.error('[cell-flow]', ...args)
    },
  }
}
