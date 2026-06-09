import { useEffect, useRef } from 'react'
import { useOnboardingStore } from '../store/onboardingStore'
import { patchStep } from '../api/onboarding'
import { toApiStepPayload } from '../lib/onboardingMappers'
import toast from 'react-hot-toast'

export function useAutoSave(step: number, data: Record<string, unknown>, enabled = true) {
  const { restaurantId, completedSteps, setIsSaving, setLastSavedAt } = useOnboardingStore()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    if (!enabled) return
    if (!restaurantId) return
    if (!completedSteps.includes(step)) return

    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      try {
        setIsSaving(true)
        await patchStep(step, toApiStepPayload(step, dataRef.current))
        setLastSavedAt(new Date())
      } catch {
        toast.error('Sin conexión, se guardará cuando vuelva la red', {
          id: 'autosave-error',
          duration: 3000,
        })
      } finally {
        setIsSaving(false)
      }
    }, 2000)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [JSON.stringify(data), enabled, restaurantId, step]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
