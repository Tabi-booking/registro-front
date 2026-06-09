import { useOnboardingStore } from '../store/onboardingStore'
import { startOnboarding, saveStep, patchStep, getStatus, submitOnboarding } from '../api/onboarding'
import { toApiStepPayload } from '../lib/onboardingMappers'
import { getApiErrorMessage } from '../lib/apiErrors'
import { UI_STEP, getResumeUiStep, resolveGuardedStep } from '../lib/stepFlow'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export function useOnboarding() {
  const store = useOnboardingStore()

  async function start() {
    try {
      const res = await startOnboarding()
      if (res.success && res.data?.restaurant_id) {
        store.setRestaurantId(res.data.restaurant_id)
        store.setStep(UI_STEP.BASIC_INFO)
        store.setStatus('draft')
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No se pudo iniciar el proceso. Intenta de nuevo.'))
      throw error
    }
  }

  async function resume() {
    if (store.restaurantId) {
      try {
        const res = await getStatus()
        if (res.success) {
          store.setProgress(res.data.completion_percentage)
          store.setStatus(res.data.status === 'submitted' ? 'submitted' : 'draft')
          res.data.steps_completed.forEach(step => store.markStepComplete(step))
          if (res.data.last_saved_at) {
            store.setLastSavedAt(new Date(res.data.last_saved_at))
          }
        }
      } catch {
        // Usar estado local si el status no está disponible
      }
    }

    const isRegistered = store.isOwnerRegistered || useAuthStore.getState().isAuthenticated
    const nextStep = getResumeUiStep(store.completedSteps, isRegistered)
    store.setStep(nextStep)
  }

  async function submitStep(apiStep: number, data: Record<string, unknown>) {
    const payload = toApiStepPayload(apiStep, data)
    try {
      store.setIsSaving(true)
      const isAlreadySaved = store.completedSteps.includes(apiStep)
      if (isAlreadySaved) {
        await patchStep(apiStep, payload)
      } else {
        await saveStep(apiStep, payload)
      }
      store.saveStepData(apiStep, data)
      store.markStepComplete(apiStep)
      store.setLastSavedAt(new Date())

      const res = await getStatus()
      if (res.success) {
        store.setProgress(res.data.completion_percentage)
        store.setStatus(res.data.status === 'submitted' ? 'submitted' : 'draft')
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Error al guardar. Intenta de nuevo.'))
      throw error
    } finally {
      store.setIsSaving(false)
    }
  }

  async function submit() {
    if (!useAuthStore.getState().isAuthenticated) {
      toast.error('Debes crear tu cuenta antes de enviar la solicitud.')
      const isRegistered = store.isOwnerRegistered
      store.setStep(getResumeUiStep(store.completedSteps, isRegistered))
      throw new Error('Not authenticated')
    }

    try {
      store.setIsSaving(true)
      await submitOnboarding()
      store.setStatus('submitted')
      store.setStep(UI_STEP.SUCCESS)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Error al enviar. Intenta de nuevo.'))
      throw error
    } finally {
      store.setIsSaving(false)
    }
  }

  function goToStep(step: number) {
    const state = useOnboardingStore.getState()
    const target = resolveGuardedStep(
      step,
      state.completedSteps,
      state.isOwnerRegistered,
      state.stepData,
      state.restaurantId
    )
    store.setStep(target)
  }

  return {
    ...store,
    start,
    resume,
    submitStep,
    submit,
    goToStep,
  }
}
