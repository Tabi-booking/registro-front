import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type OnboardingStatus = 'draft' | 'in_progress' | 'submitted'

interface OnboardingState {
  restaurantId: number | null
  currentStep: number
  completedSteps: number[]
  stepData: Record<number, Record<string, unknown>>
  progress: number
  status: OnboardingStatus
  isOwnerRegistered: boolean
  isSaving: boolean
  lastSavedAt: Date | null

  setRestaurantId: (id: number) => void
  setStep: (step: number) => void
  saveStepData: (step: number, data: Record<string, unknown>) => void
  markStepComplete: (step: number) => void
  setProgress: (pct: number) => void
  setStatus: (status: OnboardingStatus) => void
  setOwnerRegistered: (value: boolean) => void
  setIsSaving: (saving: boolean) => void
  setLastSavedAt: (date: Date) => void
  reset: () => void
}

const initialState = {
  restaurantId: null,
  currentStep: 0,
  completedSteps: [] as number[],
  stepData: {} as Record<number, Record<string, unknown>>,
  progress: 0,
  status: 'draft' as OnboardingStatus,
  isOwnerRegistered: false,
  isSaving: false,
  lastSavedAt: null as Date | null,
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,

      setRestaurantId: (id) => set({ restaurantId: id }),

      setStep: (step) => set({ currentStep: step }),

      saveStepData: (step, data) =>
        set((state) => ({
          stepData: { ...state.stepData, [step]: { ...(state.stepData[step] ?? {}), ...data } },
        })),

      markStepComplete: (step) =>
        set((state) => ({
          completedSteps: state.completedSteps.includes(step)
            ? state.completedSteps
            : [...state.completedSteps, step],
        })),

      setProgress: (pct) => set({ progress: pct }),

      setStatus: (status) => set({ status }),

      setOwnerRegistered: (value) => set({ isOwnerRegistered: value }),

      setIsSaving: (saving) => set({ isSaving: saving }),

      setLastSavedAt: (date) => set({ lastSavedAt: date }),

      reset: () => set(initialState),
    }),
    {
      name: 'onboarding-storage',
      partialize: (state) => ({
        restaurantId: state.restaurantId,
        currentStep: state.currentStep,
        completedSteps: state.completedSteps,
        stepData: state.stepData,
        progress: state.progress,
        status: state.status,
        isOwnerRegistered: state.isOwnerRegistered,
      }),
    }
  )
)
