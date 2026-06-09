/**
 * Flujo API: start → pasos 1–3 → register → login → pasos 4–7 → submit
 * Pasos UI 1–7 coinciden con los pasos del API.
 */
export const UI_STEP = {
  WELCOME: 0,
  BASIC_INFO: 1,
  LOCATION: 2,
  CONTACT: 3,
  OPERATIONS: 4,
  FEATURES: 5,
  UPLOADS: 6,
  PLAN: 7,
  REGISTER_OWNER: 8,
  REVIEW: 9,
  SUCCESS: 10,
} as const

export const API_STEP_COUNT = 7
const REQUIRED_STEPS = [1, 2, 3] as const

export function isApiWizardStep(uiStep: number): boolean {
  return uiStep >= UI_STEP.BASIC_INFO && uiStep <= UI_STEP.PLAN
}

/** Paso activo en el stepper de 7 pasos del API. */
export function getStepperActiveStep(uiStep: number): number {
  if (isApiWizardStep(uiStep)) return uiStep
  if (uiStep === UI_STEP.REGISTER_OWNER) return 4
  if (uiStep === UI_STEP.REVIEW) return API_STEP_COUNT
  return 1
}

export function getResumeUiStep(
  completedSteps: number[],
  isOwnerRegistered: boolean
): number {
  for (const step of REQUIRED_STEPS) {
    if (!completedSteps.includes(step)) return step
  }
  if (!isOwnerRegistered) return UI_STEP.REGISTER_OWNER

  for (let step = 4; step <= API_STEP_COUNT; step++) {
    if (!completedSteps.includes(step)) return step
  }
  return UI_STEP.REVIEW
}

export function requiresAuthForStep(uiStep: number): boolean {
  return uiStep >= UI_STEP.OPERATIONS && uiStep <= UI_STEP.PLAN
}

export function hasRequiredContactData(
  stepData: Record<number, Record<string, unknown>>
): boolean {
  const contact = stepData[3]
  if (!contact) return false
  const ownerName = contact.owner_name
  const email = contact.email
  return (
    typeof ownerName === 'string'
    && ownerName.trim().length >= 2
    && typeof email === 'string'
    && email.trim().length > 0
  )
}

export function canAccessPostContactSteps(
  completedSteps: number[],
  isOwnerRegistered: boolean
): boolean {
  return REQUIRED_STEPS.every(step => completedSteps.includes(step)) && isOwnerRegistered
}

export function getStepAfterContact(
  completedSteps: number[],
  isOwnerRegistered: boolean
): number {
  if (canAccessPostContactSteps(completedSteps, isOwnerRegistered)) {
    return getResumeUiStep(completedSteps, true)
  }
  return UI_STEP.REGISTER_OWNER
}

export function resolveGuardedStep(
  uiStep: number,
  completedSteps: number[],
  isOwnerRegistered: boolean,
  stepData: Record<number, Record<string, unknown>>,
  restaurantId: number | null
): number {
  if (uiStep === UI_STEP.REGISTER_OWNER) {
    if (!restaurantId) return UI_STEP.WELCOME
    if (!REQUIRED_STEPS.every(step => completedSteps.includes(step))) {
      return getResumeUiStep(completedSteps, isOwnerRegistered)
    }
    if (!hasRequiredContactData(stepData)) return UI_STEP.CONTACT
    if (isOwnerRegistered) return getResumeUiStep(completedSteps, true)
    return UI_STEP.REGISTER_OWNER
  }

  if (requiresAuthForStep(uiStep) && !canAccessPostContactSteps(completedSteps, isOwnerRegistered)) {
    return getResumeUiStep(completedSteps, isOwnerRegistered)
  }

  return uiStep
}
