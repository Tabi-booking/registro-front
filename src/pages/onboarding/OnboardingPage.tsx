import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { OnboardingLayout } from '../../components/layout/OnboardingLayout'
import { Step0Welcome } from './steps/Step0Welcome'
import { Step1BasicInfo } from './steps/Step1BasicInfo'
import { Step2Location } from './steps/Step2Location'
import { Step3Contact } from './steps/Step3Contact'
import { Step4Operations } from './steps/Step4Operations'
import { Step5Features } from './steps/Step5Features'
import { Step6Uploads } from './steps/Step6Uploads'
import { Step7Plan } from './steps/Step7Plan'
import { StepRegisterOwner } from './steps/StepRegisterOwner'
import { Step8Review } from './steps/Step8Review'
import { Step9Success } from './steps/Step9Success'
import { useOnboardingStore } from '../../store/onboardingStore'
import { useAuthStore } from '../../store/authStore'
import { UI_STEP, resolveGuardedStep } from '../../lib/stepFlow'

const STEPS: Record<number, React.ReactNode> = {
  [UI_STEP.BASIC_INFO]: <Step1BasicInfo />,
  [UI_STEP.LOCATION]: <Step2Location />,
  [UI_STEP.CONTACT]: <Step3Contact />,
  [UI_STEP.OPERATIONS]: <Step4Operations />,
  [UI_STEP.FEATURES]: <Step5Features />,
  [UI_STEP.UPLOADS]: <Step6Uploads />,
  [UI_STEP.PLAN]: <Step7Plan />,
  [UI_STEP.REGISTER_OWNER]: <StepRegisterOwner />,
  [UI_STEP.REVIEW]: <Step8Review />,
}

export function OnboardingPage() {
  const [searchParams] = useSearchParams()
  const currentStep = useOnboardingStore(state => state.currentStep)
  const setStep = useOnboardingStore(state => state.setStep)

  useEffect(() => {
    const { user, isAuthenticated } = useAuthStore.getState()
    const onboarding = useOnboardingStore.getState()

    if (isAuthenticated && user?.restaurant_id) {
      if (!onboarding.restaurantId) {
        onboarding.setRestaurantId(user.restaurant_id)
      }
      if (!onboarding.isOwnerRegistered) {
        onboarding.setOwnerRegistered(true)
      }
    }
  }, [])

  useEffect(() => {
    const stepParam = searchParams.get('step')
    if (!stepParam) return

    const n = parseInt(stepParam, 10)
    if (isNaN(n) || n < 0 || n > UI_STEP.SUCCESS) return

    const onboarding = useOnboardingStore.getState()
    const targetStep = resolveGuardedStep(
      n,
      onboarding.completedSteps,
      onboarding.isOwnerRegistered,
      onboarding.stepData,
      onboarding.restaurantId
    )

    if (targetStep !== onboarding.currentStep) {
      setStep(targetStep)
    }
  }, [searchParams, setStep])

  if (currentStep === UI_STEP.WELCOME) return <Step0Welcome />
  if (currentStep === UI_STEP.SUCCESS) return <Step9Success />

  const stepContent = STEPS[currentStep]

  return (
    <OnboardingLayout>
      <AnimatePresence initial={false}>
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {stepContent ?? <Step1BasicInfo />}
        </motion.div>
      </AnimatePresence>
    </OnboardingLayout>
  )
}
