import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import {
  Globe, Utensils, Wine, Sandwich, Coffee, Beer, Truck, ChefHat,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { step1Schema, type Step1Data } from '../../../lib/schemas'
import { RESTAURANT_TYPES } from '../../../lib/constants'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAutoSave } from '../../../hooks/useAutoSave'

const RESTAURANT_TYPE_ICONS: Record<string, React.ReactNode> = {
  casual: <Utensils className="w-5 h-5" />,
  fine_dining: <Wine className="w-5 h-5" />,
  fast_casual: <Sandwich className="w-5 h-5" />,
  cafe: <Coffee className="w-5 h-5" />,
  bar: <Beer className="w-5 h-5" />,
  food_truck: <Truck className="w-5 h-5" />,
  other: <ChefHat className="w-5 h-5" />,
}

export function Step1BasicInfo() {
  const { stepData, submitStep, goToStep, completedSteps } = useOnboarding()
  const saved = stepData[1] as Partial<Step1Data> | undefined

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: saved ?? {
      restaurant_name: '',
      legal_name: '',
      restaurant_type: undefined,
      description: '',
      website: '',
      social_instagram: '',
      social_facebook: '',
      social_twitter: '',
      social_tiktok: '',
      social_youtube: '',
      social_linkedin: '',
    },
  })

  const description = watch('description') ?? ''
  const restaurantType = watch('restaurant_type')
  const formValues = watch()

  useAutoSave(1, formValues as Record<string, unknown>)

  async function onSubmit(data: Step1Data) {
    try {
      await submitStep(1, data as unknown as Record<string, unknown>)
      goToStep(2)
    } catch {
      toast.error('Error al guardar. Intenta de nuevo.')
    }
  }

  // Pre-populate if returning
  useEffect(() => {
    if (saved) {
      Object.entries(saved).forEach(([k, v]) => {
        if (v !== undefined) setValue(k as keyof Step1Data, v as string)
      })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepHeader
        step={1}
        title="Tu restaurante"
        subtitle="Cuéntanos los detalles básicos de tu establecimiento"
      />

      {/* Restaurant name */}
      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Nombre del restaurante <span className="text-[#f55e57]">*</span>
        </label>
        <Input
          {...register('restaurant_name')}
          placeholder="Ej. La Trattoria de Marco"
          error={!!errors.restaurant_name}
        />
        <FieldError message={errors.restaurant_name?.message} />
      </div>

      {/* Legal name */}
      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Razón social / Nombre legal <span className="text-[#f55e57]">*</span>
        </label>
        <Input
          {...register('legal_name')}
          placeholder="Ej. Restaurante Marco S.A.S"
          error={!!errors.legal_name}
        />
        <FieldError message={errors.legal_name?.message} />
      </div>

      {/* Restaurant type */}
      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-2">
          Tipo de restaurante <span className="text-[#f55e57]">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {RESTAURANT_TYPES.map((type) => (
            <motion.button
              key={type.value}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setValue('restaurant_type', type.value as Step1Data['restaurant_type'], { shouldValidate: true })}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all duration-150 ${
                restaurantType === type.value
                  ? 'border-[#f55e57] bg-[#fff5f4] text-[#f55e57]'
                  : 'border-[#e8e6df] bg-white text-[#374151] hover:border-[#f55e57]/50'
              }`}
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                restaurantType === type.value
                  ? 'bg-[#f55e57]/10 text-[#f55e57]'
                  : 'bg-[#f3f4f6] text-[#6b7280]'
              }`}>
                {RESTAURANT_TYPE_ICONS[type.value]}
              </span>
              <span className="text-center leading-tight">{type.label}</span>
            </motion.button>
          ))}
        </div>
        <FieldError message={errors.restaurant_type?.message} />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Descripción
        </label>
        <Textarea
          {...register('description')}
          placeholder="Describe la experiencia, ambiente y cocina de tu restaurante..."
          rows={4}
          charCount={description.length}
          maxChars={1000}
          error={!!errors.description}
        />
        <FieldError message={errors.description?.message} />
      </div>

      {/* Website */}
      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Sitio web
          <span className="text-[#6b7280] font-normal ml-1">(opcional)</span>
        </label>
        <div className="relative">
          <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('website')}
            placeholder="https://mirestaurante.com"
            type="url"
            error={!!errors.website}
            className="pl-10"
          />
        </div>
        <p className="text-xs text-[#6b7280] mt-1">Incluye https://</p>
        <FieldError message={errors.website?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-2">
          Redes sociales
          <span className="text-[#6b7280] font-normal ml-1">(opcional)</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {([
            ['social_instagram', 'Instagram'],
            ['social_facebook', 'Facebook'],
            ['social_twitter', 'X / Twitter'],
            ['social_tiktok', 'TikTok'],
            ['social_youtube', 'YouTube'],
            ['social_linkedin', 'LinkedIn'],
          ] as const).map(([name, label]) => (
            <div key={name}>
              <label className="block text-xs text-[#6b7280] mb-1">{label}</label>
              <Input
                {...register(name)}
                placeholder="https://..."
                type="url"
                error={!!errors[name]}
              />
              <FieldError message={errors[name]?.message} />
            </div>
          ))}
        </div>
      </div>

      <StepNavigation
        isFirstStep
        isLoading={isSubmitting}
        onNext={handleSubmit(onSubmit)}
        showSaveDraft={completedSteps.includes(1)}
      />
    </form>
  )
}
