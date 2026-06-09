import { motion } from 'framer-motion'
import { ShieldCheck, Send } from 'lucide-react'
import { ProgressBar } from '../ui/ProgressBar'
import { Stepper } from '../ui/Stepper'
import { useOnboardingStore } from '../../store/onboardingStore'
import { UI_STEP, getStepperActiveStep } from '../../lib/stepFlow'
import { STEP_CONTENT } from '../../lib/stepContent'
import { Logo } from '../brand/Logo'

function formatLastSaved(date: Date | null): string | null {
  if (!date) return null
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
}

interface LeftPanelProps {
  currentStep: number
}

export function LeftPanel({ currentStep }: LeftPanelProps) {
  const { completedSteps, progress, lastSavedAt, isSaving } = useOnboardingStore()
  const content = STEP_CONTENT[currentStep]
  const stepperStep = getStepperActiveStep(currentStep)
  const savedLabel = formatLastSaved(lastSavedAt)
  const isWizardStep = currentStep >= UI_STEP.BASIC_INFO && currentStep <= UI_STEP.PLAN
  const isRegisterStep = currentStep === UI_STEP.REGISTER_OWNER
  const isPostWizard = currentStep === UI_STEP.REVIEW
  const completedCount = completedSteps.filter(s => s >= 1 && s <= 7).length

  return (
    <div className="relative flex flex-col h-full bg-[#faf9f7] border-r border-[#e8e6df] overflow-hidden">
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#f55e57]/[0.06] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#1b2637]/[0.03] rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col h-full px-8 py-10">
        <Logo variant="full" theme="light" className="h-9" />

        {/* Progress header */}
        {(isWizardStep || isRegisterStep || isPostWizard) && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10"
          >
            <div className="flex items-end justify-between gap-4 mb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  {isPostWizard ? 'Casi listo' : isRegisterStep ? 'Acceso' : 'Tu progreso'}
                </p>
                {content && (
                  <p className="text-sm font-medium text-[#1b2637] mt-0.5">{content.phase}</p>
                )}
              </div>
              <p className="text-3xl font-bold text-[#1b2637] tabular-nums leading-none">
                {Math.round(progress)}
                <span className="text-base font-semibold text-[#9ca3af]">%</span>
              </p>
            </div>
            <ProgressBar value={progress} height="thin" />
          </motion.div>
        )}

        {/* Wizard stepper */}
        {(isWizardStep || isRegisterStep) && (
          <nav aria-label="Pasos del registro" className="mt-8 flex-1 overflow-y-auto pr-1 -mr-1">
            <Stepper
              currentStep={stepperStep}
              completedSteps={completedSteps}
              orientation="vertical"
              theme="light"
            />
          </nav>
        )}

        {/* Post-wizard status */}
        {isPostWizard && (
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex-1 space-y-3"
          >
            <div className="bg-white rounded-2xl border border-[#e8e6df] p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#fff5f4] flex items-center justify-center text-[#f55e57]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1b2637]">
                    {completedCount} de 7 pasos completados
                  </p>
                  <p className="text-xs text-[#6b7280] mt-0.5">
                    Perfil del restaurante guardado
                  </p>
                </div>
              </div>
            </div>

            {currentStep === UI_STEP.REVIEW && (
              <div className="bg-white rounded-2xl border border-[#f55e57]/30 p-4 ring-1 ring-[#f55e57]/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f55e57] flex items-center justify-center text-white">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1b2637]">Listo para enviar</p>
                    <p className="text-xs text-[#6b7280] mt-0.5">Revisa y confirma tu solicitud</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Tip card */}
        {content && (
          <motion.div
            key={`tip-${currentStep}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 bg-white border border-[#e8e6df] rounded-2xl p-4 shadow-sm shadow-[#1b2637]/[0.03]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f55e57] mb-1.5">
              Consejo
            </p>
            <p className="text-sm text-[#374151] leading-relaxed">{content.tip}</p>
          </motion.div>
        )}

        {/* Save status */}
        <div className="mt-4 pt-4 border-t border-[#e8e6df]">
          <p className="text-xs text-[#9ca3af]">
            {isSaving
              ? 'Guardando cambios…'
              : savedLabel
                ? `Último guardado · ${savedLabel}`
                : 'Los cambios se guardan automáticamente'}
          </p>
        </div>
      </div>
    </div>
  )
}
