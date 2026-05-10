import { ref, watch } from 'vue'
import { useFlowsStore } from '../stores/flows'
import { loadFromSession, saveToSession } from '../services/storage'
import { useToastsStore } from '../stores/toasts'

export function useSessionStorage() {
  const store = useFlowsStore()
  const toasts = useToastsStore()

  const isHydrating = ref(true)

  const saved = loadFromSession()
  if (saved && saved.length > 0) {
    store.replaceFlows(saved)
  }
  isHydrating.value = false

  let suppressSave = false

  watch(
    () => store.flows,
    (flows) => {
      if (suppressSave) return
      saveToSession(flows, () => {
        toasts.add({
          message: 'Storage full — changes saved in memory only',
          type: 'warning',
        })
      })
    },
    { deep: true },
  )

  return { isHydrating, suppressSave: (val: boolean) => (suppressSave = val) }
}
