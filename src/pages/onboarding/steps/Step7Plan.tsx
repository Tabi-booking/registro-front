import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { step7Schema, type Step7Data } from '../../../lib/schemas'
import { PLANS } from '../../../lib/constants'
import { Badge } from '../../../components/ui/Badge'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { UI_STEP } from '../../../lib/stepFlow'

export function Step7Plan() {
  const { stepData, submitStep, goToStep } = useOnboarding()
  const saved = stepData[7] as Partial<Step7Data> | undefined
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(saved?.billing_cycle ?? 'monthly')

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Step7Data>({
    resolver: zodResolver(step7Schema),
    defaultValues: saved ?? { plan: 'starter', billing_cycle: 'monthly' },
  })

  function toggleBilling(cycle: 'monthly' | 'annual') {
    setBillingCycle(cycle)
    setValue('billing_cycle', cycle)
  }

  async function onSubmit(data: Step7Data) {
    try {
      await submitStep(7, data as unknown as Record<string, unknown>)
      goToStep(UI_STEP.REVIEW)
    } catch {
      toast.error('Error al guardar. Intenta de nuevo.')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepHeader
        step={7}
        title="Elige tu plan"
        subtitle="Comienza gratis y escala cuando lo necesites"
      />

      {/* Billing toggle */}
      <div className="flex items-center justify-center">
        <div className="bg-[#f3f4f6] rounded-full p-1 flex gap-1">
          {(['monthly', 'annual'] as const).map(cycle => (
            <button
              key={cycle}
              type="button"
              onClick={() => toggleBilling(cycle)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                billingCycle === cycle
                  ? 'bg-white text-[#1b2637] shadow-sm'
                  : 'text-[#6b7280] hover:text-[#374151]'
              }`}
            >
              {cycle === 'monthly' ? 'Mensual' : 'Anual'}
              {cycle === 'annual' && (
                <span className="ml-1.5 bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded-full font-semibold">-20%</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plans */}
      <Controller
        control={control}
        name="plan"
        render={({ field }) => (
          <div className="grid gap-4">
            {PLANS.map((plan, idx) => {
              const isSelected = field.value === plan.id
              const price = billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => field.onChange(plan.id)}
                  className={`relative cursor-pointer rounded-2xl border-2 p-5 transition-all duration-200 ${
                    isSelected
                      ? 'border-[#f55e57] bg-[#fff5f4]'
                      : 'border-[#e8e6df] bg-white hover:border-[#f55e57]/40'
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3 left-5">
                      <Badge label={plan.badge} variant="coral" />
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1.5">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? 'border-[#f55e57] bg-[#f55e57]' : 'border-[#e8e6df]'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <h3 className="font-bold text-[#1b2637] text-lg">{plan.name}</h3>
                      </div>

                      <ul className="space-y-1.5 ml-8">
                        {plan.features.map(f => (
                          <li key={f} className="flex items-center gap-2 text-sm text-[#374151]">
                            <Check className="w-3.5 h-3.5 text-[#f55e57] shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-left sm:text-right shrink-0 flex sm:block items-baseline gap-2 sm:gap-0">
                      <p className="text-2xl font-bold text-[#1b2637]">
                        {price === 0 ? 'Gratis' : `$${price}`}
                      </p>
                      {price > 0 && (
                        <p className="text-xs text-[#6b7280]">/mes</p>
                      )}
                      {billingCycle === 'annual' && price > 0 && (
                        <p className="text-xs text-green-600 font-medium mt-0.5">20% ahorro</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      />
      <FieldError message={errors.plan?.message} />

      <StepNavigation
        onBack={() => goToStep(UI_STEP.UPLOADS)}
        isLoading={isSubmitting}
      />
    </form>
  )
}
