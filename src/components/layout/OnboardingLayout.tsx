import { type ReactNode } from 'react'
import { LeftPanel } from './LeftPanel'
import { useOnboardingStore } from '../../store/onboardingStore'
import { ProgressBar } from '../ui/ProgressBar'
import { UI_STEP, getStepperActiveStep } from '../../lib/stepFlow'
import { STEP_CONTENT } from '../../lib/stepContent'
import { Logo } from '../brand/Logo'

interface OnboardingLayoutProps {
  children: ReactNode
}

function getMobileStepLabel(currentStep: number): string {
  if (currentStep === UI_STEP.REGISTER_OWNER) return 'Acceso'
  if (currentStep === UI_STEP.REVIEW) return 'Revisión'
  return `Paso ${getStepperActiveStep(currentStep)} de 7`
}

export function OnboardingLayout({ children }: OnboardingLayoutProps) {
  const { currentStep, progress } = useOnboardingStore()
  const showMobileHeader = currentStep >= UI_STEP.BASIC_INFO && currentStep <= UI_STEP.REVIEW
  const content = STEP_CONTENT[currentStep]

  return (
    <div className="min-h-screen min-h-dvh flex flex-col lg:flex-row overflow-x-hidden">
      {/* Mobile header */}
      {showMobileHeader && (
        <header className="lg:hidden sticky top-0 z-20 bg-[#faf9f7] border-b border-[#e8e6df] pt-[env(safe-area-inset-top)]">
          <div className="px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <Logo variant="full" theme="light" className="h-7 shrink-0" />
              <div className="flex-1 min-w-0 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6b7280]">
                  {getMobileStepLabel(currentStep)}
                </p>
                {content && (
                  <p className="text-xs font-semibold text-[#1b2637] truncate">{content.phase}</p>
                )}
              </div>
              <p className="text-lg font-bold text-[#1b2637] tabular-nums shrink-0">
                {Math.round(progress)}
                <span className="text-xs font-semibold text-[#9ca3af]">%</span>
              </p>
            </div>
            <div className="mt-2.5">
              <ProgressBar value={progress} height="thin" />
            </div>
          </div>
          {content && (
            <div className="px-4 pb-3 border-t border-[#e8e6df]/60">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#f55e57] mb-0.5">
                Consejo
              </p>
              <p className="text-xs text-[#374151] leading-relaxed line-clamp-2">{content.tip}</p>
            </div>
          )}
        </header>
      )}

      {/* Desktop left panel */}
      <div className="hidden lg:flex lg:w-[38%] xl:w-[36%] flex-col min-h-screen shrink-0">
        <LeftPanel currentStep={currentStep} />
      </div>

      {/* Form area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white min-h-0">
        <div className="max-w-2xl mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  )
}
