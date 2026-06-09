import { useMemo } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { User, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { step3FormSchema, type Step3FormData } from '../../../lib/schemas'
import { Input } from '../../../components/ui/Input'
import { FieldError } from '../../../components/forms/FieldError'
import { PhoneInput } from '../../../components/forms/PhoneInput'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAutoSave } from '../../../hooks/useAutoSave'
import { getStepAfterContact } from '../../../lib/stepFlow'
import { useOnboardingStore } from '../../../store/onboardingStore'
import { getIsoByCountryName, parseE164 } from '../../../lib/phoneCountries'

function getStep3Defaults(
  saved: Partial<Step3FormData & { phone?: string }> | undefined,
  locationCountry?: string
): Step3FormData {
  if (saved?.phone_country_iso && saved?.phone_number) {
    return {
      owner_name: saved.owner_name ?? '',
      email: saved.email ?? '',
      phone_country_iso: saved.phone_country_iso,
      phone_number: saved.phone_number,
    }
  }

  if (saved?.phone) {
    const { iso, nationalNumber } = parseE164(saved.phone)
    return {
      owner_name: saved.owner_name ?? '',
      email: saved.email ?? '',
      phone_country_iso: iso,
      phone_number: nationalNumber,
    }
  }

  return {
    owner_name: saved?.owner_name ?? '',
    email: saved?.email ?? '',
    phone_country_iso: getIsoByCountryName(locationCountry),
    phone_number: '',
  }
}

export function Step3Contact() {
  const { stepData, submitStep, goToStep, completedSteps } = useOnboarding()
  const saved = stepData[3] as Partial<Step3FormData & { phone?: string }> | undefined
  const locationCountry = (stepData[2] as { country?: string } | undefined)?.country

  const defaultValues = useMemo(
    () => getStep3Defaults(saved, locationCountry),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Step3FormData>({
    resolver: zodResolver(step3FormSchema),
    defaultValues,
  })

  const formValues = watch()
  useAutoSave(3, formValues as Record<string, unknown>)

  async function onSubmit(data: Step3FormData) {
    try {
      await submitStep(3, data as unknown as Record<string, unknown>)
      const { completedSteps: steps, isOwnerRegistered } = useOnboardingStore.getState()
      goToStep(getStepAfterContact(steps, isOwnerRegistered))
    } catch {
      toast.error('Error al guardar. Intenta de nuevo.')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepHeader
        step={3}
        title="Información de contacto"
        subtitle="Datos del dueño o encargado — después crearás tu acceso a Tabi"
      />

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Nombre del propietario / Encargado <span className="text-[#f55e57]">*</span>
        </label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('owner_name')}
            placeholder="Ej. María García"
            error={!!errors.owner_name}
            className="pl-10"
          />
        </div>
        <FieldError message={errors.owner_name?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Email de contacto <span className="text-[#f55e57]">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('email')}
            placeholder="contacto@mirestaurante.com"
            type="email"
            error={!!errors.email}
            className="pl-10"
          />
        </div>
        <FieldError message={errors.email?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Teléfono <span className="text-[#f55e57]">*</span>
        </label>
        <Controller
          control={control}
          name="phone_country_iso"
          render={({ field: countryField }) => (
            <Controller
              control={control}
              name="phone_number"
              render={({ field: numberField }) => (
                <PhoneInput
                  countryIso={countryField.value}
                  nationalNumber={numberField.value}
                  onCountryIsoChange={countryField.onChange}
                  onNationalNumberChange={numberField.onChange}
                  error={!!errors.phone_number || !!errors.phone_country_iso}
                />
              )}
            />
          )}
        />
        <p className="text-xs text-[#6b7280] mt-1">
          Selecciona tu país y escribe el número sin el código (ej. 3001234567).
        </p>
        <FieldError message={errors.phone_number?.message ?? errors.phone_country_iso?.message} />
      </div>

      <div className="bg-[#fff5f4] border border-[#f55e57]/20 rounded-xl p-4">
        <p className="text-sm text-[#374151]">
          <span className="font-semibold text-[#f55e57]">Nota:</span>{' '}
          Tras guardar el contacto crearás la contraseña de acceso. Los pasos 4–7 son opcionales.
        </p>
      </div>

      <StepNavigation
        onBack={() => goToStep(2)}
        isLoading={isSubmitting}
        showSaveDraft={completedSteps.includes(3)}
      />
    </form>
  )
}
