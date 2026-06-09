import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Minus, Plus } from 'lucide-react'
import { step4Schema, type Step4Data } from '../../../lib/schemas'
import { TIME_OPTIONS } from '../../../lib/constants'
import { cn } from '../../../lib/utils'
import { Select } from '../../../components/ui/Select'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAutoSave } from '../../../hooks/useAutoSave'
import { UI_STEP } from '../../../lib/stepFlow'

function NumberField({
  value,
  onChange,
  min = 0,
  max = 9999,
  error,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  error?: boolean
}) {
  const [text, setText] = useState(String(value))

  useEffect(() => {
    setText(String(value))
  }, [value])

  function commitInput(raw: string) {
    if (raw === '') {
      onChange(0)
      setText('0')
      return
    }
    const parsed = parseInt(raw, 10)
    if (Number.isNaN(parsed)) {
      onChange(0)
      setText('0')
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    onChange(clamped)
    setText(String(clamped))
  }

  return (
    <div
      className={cn(
        'flex items-center gap-0 border rounded-xl overflow-hidden w-full sm:w-fit max-w-full',
        error ? 'border-red-300' : 'border-[#e8e6df]'
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        className="px-4 py-3 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1b2637] transition-colors shrink-0"
      >
        <Minus className="w-4 h-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={text}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, '')
          setText(raw)
          if (raw === '') {
            onChange(0)
            return
          }
          const parsed = parseInt(raw, 10)
          if (!Number.isNaN(parsed)) {
            onChange(Math.min(max, Math.max(min, parsed)))
          }
        }}
        onBlur={() => commitInput(text)}
        className={cn(
          'flex-1 sm:flex-none sm:w-24 px-3 py-3 text-sm font-semibold text-[#1b2637] text-center border-x min-w-0',
          'focus:outline-none focus:ring-2 focus:ring-[#f55e57]/20',
          error ? 'border-red-300 bg-red-50' : 'border-[#e8e6df] bg-white'
        )}
        aria-label="Cantidad"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        className="px-4 py-3 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1b2637] transition-colors shrink-0"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  )
}

const timeOptions = TIME_OPTIONS.map(t => ({ value: t, label: t }))

const STEP4_DEFAULTS: Step4Data = {
  opening_hours: '00:00',
  closing_hours: '00:00',
  seating_capacity: 0,
  number_tables: 0,
}

export function Step4Operations() {
  const { stepData, submitStep, goToStep, completedSteps } = useOnboarding()
  const saved = stepData[4] as Partial<Step4Data> | undefined

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Step4Data>({
    resolver: zodResolver(step4Schema),
    defaultValues: { ...STEP4_DEFAULTS, ...saved },
  })

  const formValues = watch()
  useAutoSave(4, formValues as Record<string, unknown>)

  async function onSubmit(data: Step4Data) {
    try {
      await submitStep(4, data as unknown as Record<string, unknown>)
      goToStep(UI_STEP.FEATURES)
    } catch {
      // submitStep already shows toast
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
      <StepHeader
        step={4}
        title="Horarios y capacidad"
        subtitle="Configura tu disponibilidad operativa"
      />

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-3">
          Horario de atención <span className="text-[#f55e57]">*</span>
        </label>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-[#6b7280] mb-1.5">Apertura</p>
            <Controller
              control={control}
              name="opening_hours"
              render={({ field }) => (
                <Select
                  {...field}
                  options={timeOptions}
                  error={!!errors.opening_hours}
                />
              )}
            />
            <FieldError message={errors.opening_hours?.message} />
          </div>
          <div>
            <p className="text-xs text-[#6b7280] mb-1.5">Cierre</p>
            <Controller
              control={control}
              name="closing_hours"
              render={({ field }) => (
                <Select
                  {...field}
                  options={timeOptions}
                  error={!!errors.closing_hours}
                />
              )}
            />
            <FieldError message={errors.closing_hours?.message} />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-3">
          Capacidad total de comensales <span className="text-[#f55e57]">*</span>
        </label>
        <Controller
          control={control}
          name="seating_capacity"
          render={({ field }) => (
            <NumberField
              value={field.value}
              onChange={field.onChange}
              min={0}
              max={2000}
              error={!!errors.seating_capacity}
            />
          )}
        />
        <FieldError message={errors.seating_capacity?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-3">
          Número de mesas <span className="text-[#f55e57]">*</span>
        </label>
        <Controller
          control={control}
          name="number_tables"
          render={({ field }) => (
            <NumberField
              value={field.value}
              onChange={field.onChange}
              min={0}
              max={500}
              error={!!errors.number_tables}
            />
          )}
        />
        <FieldError message={errors.number_tables?.message} />
      </div>

      <StepNavigation
        onBack={() => goToStep(UI_STEP.REGISTER_OWNER)}
        isLoading={isSubmitting}
        showSaveDraft={completedSteps.includes(4)}
      />
    </form>
  )
}
