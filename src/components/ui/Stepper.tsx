import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '../../lib/utils'
import { STEP_LABELS } from '../../lib/constants'

interface StepperProps {
  currentStep: number
  completedSteps: number[]
  onStepClick?: (step: number) => void
  orientation?: 'horizontal' | 'vertical'
  theme?: 'dark' | 'light'
}

export function Stepper({
  currentStep,
  completedSteps,
  onStepClick,
  orientation = 'vertical',
  theme = 'dark',
}: StepperProps) {
  const steps = Array.from({ length: 7 }, (_, i) => i + 1)
  const isLight = theme === 'light'

  if (orientation === 'horizontal') {
    return (
      <div className="flex items-center gap-1">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step)
          const isActive = currentStep === step

          return (
            <div key={step} className="flex items-center">
              <motion.button
                type="button"
                onClick={() => onStepClick?.(step)}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-200',
                  isLight
                    ? isCompleted
                      ? 'bg-[#f55e57] text-white'
                      : isActive
                        ? 'bg-[#fff5f4] border-2 border-[#f55e57] text-[#f55e57]'
                        : 'bg-[#f3f4f6] border border-[#e8e6df] text-[#9ca3af]'
                    : isCompleted
                      ? 'bg-[#f55e57] text-white cursor-pointer'
                      : isActive
                        ? 'bg-white border-2 border-[#f55e57] text-[#f55e57]'
                        : 'bg-white/20 border border-white/30 text-white/60'
                )}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : step}
              </motion.button>
              {step < 7 && (
                <div className={cn(
                  'w-4 h-0.5 mx-0.5 transition-colors duration-300',
                  isCompleted
                    ? 'bg-[#f55e57]'
                    : isLight ? 'bg-[#e8e6df]' : 'bg-white/20'
                )} />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {steps.map((step, idx) => {
        const isCompleted = completedSteps.includes(step)
        const isActive = currentStep === step
        const label = STEP_LABELS[step]
        const isLast = idx === steps.length - 1

        return (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center">
              <motion.button
                type="button"
                onClick={() => onStepClick?.(step)}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-200',
                  isLight
                    ? isCompleted
                      ? 'bg-[#f55e57] text-white shadow-sm shadow-[#f55e57]/25'
                      : isActive
                        ? 'bg-[#fff5f4] border-2 border-[#f55e57] text-[#f55e57] ring-4 ring-[#f55e57]/10'
                        : 'bg-white border border-[#e8e6df] text-[#9ca3af]'
                    : isCompleted
                      ? 'bg-[#f55e57] text-white'
                      : isActive
                        ? 'bg-white/10 border-2 border-[#f55e57] text-white'
                        : 'bg-white/10 border border-white/20 text-white/50'
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : step}
              </motion.button>
              {!isLast && (
                <div className={cn(
                  'w-px flex-1 min-h-[20px] my-1 transition-colors duration-300',
                  isCompleted
                    ? 'bg-[#f55e57]/40'
                    : isLight ? 'bg-[#e8e6df]' : 'bg-white/15'
                )} />
              )}
            </div>

            <div className={cn('pb-5 pt-2', isLast && 'pb-0')}>
              <span className={cn(
                'block text-sm leading-none transition-colors duration-200',
                isLight
                  ? isActive
                    ? 'font-semibold text-[#1b2637]'
                    : isCompleted
                      ? 'font-medium text-[#374151]'
                      : 'font-medium text-[#9ca3af]'
                  : isActive
                    ? 'text-white font-semibold'
                    : isCompleted
                      ? 'text-white/80'
                      : 'text-white/40'
              )}>
                {label}
              </span>
              {isActive && isLight && (
                <span className="block text-xs text-[#6b7280] mt-1">En curso</span>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
