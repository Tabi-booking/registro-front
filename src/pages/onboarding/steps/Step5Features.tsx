import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Wifi, Music, ShoppingBag, Bike, UtensilsCrossed, Trees, Car, Accessibility, DoorOpen, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { step5Schema, type Step5Data } from '../../../lib/schemas'
import { CUISINE_TYPES, RESERVATION_TYPES } from '../../../lib/constants'
import { Chip } from '../../../components/ui/Chip'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAutoSave } from '../../../hooks/useAutoSave'
import { UI_STEP } from '../../../lib/stepFlow'

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  parking: <Car className="w-5 h-5" />,
  wifi: <Wifi className="w-5 h-5" />,
  terrace: <Trees className="w-5 h-5" />,
  private_room: <DoorOpen className="w-5 h-5" />,
  accessibility: <Accessibility className="w-5 h-5" />,
  live_music: <Music className="w-5 h-5" />,
  catering: <UtensilsCrossed className="w-5 h-5" />,
  delivery: <Bike className="w-5 h-5" />,
  takeaway: <ShoppingBag className="w-5 h-5" />,
}

const SERVICES_LIST = [
  { value: 'parking', label: 'Parqueadero' },
  { value: 'wifi', label: 'WiFi' },
  { value: 'terrace', label: 'Terraza' },
  { value: 'private_room', label: 'Salón privado' },
  { value: 'accessibility', label: 'Accesibilidad' },
  { value: 'live_music', label: 'Música en vivo' },
  { value: 'catering', label: 'Catering' },
  { value: 'delivery', label: 'Domicilio' },
  { value: 'takeaway', label: 'Para llevar' },
] as const

export function Step5Features() {
  const { stepData, submitStep, goToStep, completedSteps } = useOnboarding()
  const saved = stepData[5] as Partial<Step5Data> | undefined

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Step5Data>({
    resolver: zodResolver(step5Schema),
    defaultValues: saved ?? {
      reservation_types: [],
      cuisine_types: [],
      services_offered: [],
    },
  })

  const formValues = watch()
  const cuisineTypes = watch('cuisine_types')
  useAutoSave(5, formValues as Record<string, unknown>)

  async function onSubmit(data: Step5Data) {
    try {
      await submitStep(5, data as unknown as Record<string, unknown>)
      goToStep(UI_STEP.UPLOADS)
    } catch {
      // submitStep already shows toast
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
      <StepHeader
        step={5}
        title="Tu propuesta culinaria"
        subtitle="Ayuda a los comensales a encontrarte"
      />

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-2">
          Tipos de reserva aceptados <span className="text-[#f55e57]">*</span>
        </label>
        <Controller
          control={control}
          name="reservation_types"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {RESERVATION_TYPES.map(type => (
                <Chip
                  key={type.value}
                  label={type.label}
                  selected={field.value.includes(type.value)}
                  onClick={() => {
                    const current = field.value
                    if (current.includes(type.value)) {
                      field.onChange(current.filter(t => t !== type.value))
                    } else {
                      field.onChange([...current, type.value])
                    }
                  }}
                />
              ))}
            </div>
          )}
        />
        <FieldError message={errors.reservation_types?.message} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-[#1b2637]">
            Tipo de cocina <span className="text-[#f55e57]">*</span>
          </label>
          <span className="text-xs text-[#6b7280]">
            {cuisineTypes?.length ?? 0}/5 seleccionadas
          </span>
        </div>
        <Controller
          control={control}
          name="cuisine_types"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {CUISINE_TYPES.map(cuisine => {
                const isSelected = field.value.includes(cuisine)
                const maxReached = field.value.length >= 5 && !isSelected
                return (
                  <Chip
                    key={cuisine}
                    label={cuisine}
                    selected={isSelected}
                    disabled={maxReached}
                    onClick={() => {
                      if (isSelected) {
                        field.onChange(field.value.filter(c => c !== cuisine))
                      } else if (!maxReached) {
                        field.onChange([...field.value, cuisine])
                      }
                    }}
                  />
                )
              })}
            </div>
          )}
        />
        <FieldError message={errors.cuisine_types?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-3">
          Servicios y comodidades
          <span className="text-[#6b7280] font-normal ml-1">(selecciona todos los que apliquen)</span>
        </label>
        <Controller
          control={control}
          name="services_offered"
          render={({ field }) => (
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 gap-2">
              {SERVICES_LIST.map((service, i) => {
                const isSelected = field.value.includes(service.value)
                return (
                  <motion.button
                    key={service.value}
                    type="button"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      if (isSelected) {
                        field.onChange(field.value.filter(s => s !== service.value))
                      } else {
                        field.onChange([...field.value, service.value])
                      }
                    }}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-sm font-medium transition-all duration-150 text-left ${
                      isSelected
                        ? 'border-[#f55e57] bg-[#fff5f4] text-[#f55e57]'
                        : 'border-[#e8e6df] bg-white text-[#374151] hover:border-[#f55e57]/40'
                    }`}
                  >
                    <span className={isSelected ? 'text-[#f55e57]' : 'text-[#6b7280]'}>
                      {SERVICE_ICONS[service.value]}
                    </span>
                    <span className="flex-1">{service.label}</span>
                    {isSelected && (
                      <div className="w-5 h-5 bg-[#f55e57] rounded-full flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </motion.button>
                )
              })}
            </div>
          )}
        />
      </div>

      <StepNavigation
        onBack={() => goToStep(UI_STEP.OPERATIONS)}
        isLoading={isSubmitting}
        showSaveDraft={completedSteps.includes(5)}
      />
    </form>
  )
}
