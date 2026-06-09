import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MapPin, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { step2Schema, type Step2Data } from '../../../lib/schemas'
import { COUNTRIES } from '../../../lib/constants'
import { getCitiesForCountry } from '../../../lib/cities'
import {
  getColombiaDepartments,
  getCitiesForColombiaDepartment,
} from '../../../lib/colombiaLocations'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { StepNavigation } from '../../../components/forms/StepNavigation'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAutoSave } from '../../../hooks/useAutoSave'

const COLOMBIA = 'Colombia'

export function Step2Location() {
  const { stepData, submitStep, goToStep, completedSteps } = useOnboarding()
  const saved = stepData[2] as Partial<Step2Data> | undefined

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: saved ?? {
      country: COLOMBIA,
      department: '',
      city: '',
      address: '',
      google_maps: '',
    },
  })

  const formValues = watch()
  const countryValue = watch('country')
  const departmentValue = watch('department')
  const cityValue = watch('city')
  const googleMapsValue = watch('google_maps')

  useAutoSave(2, formValues as Record<string, unknown>)

  const isColombia = countryValue === COLOMBIA

  const departmentOptions = useMemo(() => {
    if (!isColombia) return []
    const departments = getColombiaDepartments()
    const options = departments.map(dept => ({ value: dept, label: dept }))
    if (departmentValue && !departments.includes(departmentValue)) {
      options.unshift({ value: departmentValue, label: departmentValue })
    }
    return options
  }, [isColombia, departmentValue])

  const cityOptions = useMemo(() => {
    let cities: readonly string[]
    if (isColombia) {
      if (!departmentValue) return []
      cities = getCitiesForColombiaDepartment(departmentValue)
    } else {
      cities = getCitiesForCountry(countryValue)
    }
    const options = cities.map(city => ({ value: city, label: city }))
    if (cityValue && !cities.includes(cityValue)) {
      options.unshift({ value: cityValue, label: cityValue })
    }
    return options
  }, [isColombia, countryValue, departmentValue, cityValue])

  useEffect(() => {
    if (!countryValue || countryValue === 'Otro') return
    if (isColombia) {
      if (departmentValue && !getColombiaDepartments().includes(departmentValue)) {
        setValue('department', '')
        setValue('city', '')
      }
      return
    }
    setValue('department', '')
    const cities = getCitiesForCountry(countryValue)
    if (cityValue && !cities.includes(cityValue)) {
      setValue('city', '')
    }
  }, [countryValue, isColombia, departmentValue, cityValue, setValue])

  useEffect(() => {
    if (!isColombia || !departmentValue) return
    const cities = getCitiesForColombiaDepartment(departmentValue)
    if (cityValue && !cities.includes(cityValue)) {
      setValue('city', '')
    }
  }, [isColombia, departmentValue, cityValue, setValue])

  async function onSubmit(data: Step2Data) {
    try {
      await submitStep(2, data as unknown as Record<string, unknown>)
      goToStep(3)
    } catch {
      toast.error('Error al guardar. Intenta de nuevo.')
    }
  }

  const countryOptions = COUNTRIES.map(c => ({ value: c, label: c }))
  const useCitySelect = countryValue !== 'Otro' && cityOptions.length > 0
  const mapsPreviewUrl = googleMapsValue && googleMapsValue.length > 0 ? googleMapsValue : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepHeader
        step={2}
        title="Ubicación"
        subtitle="¿Dónde pueden encontrarte tus comensales?"
      />

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          País <span className="text-[#f55e57]">*</span>
        </label>
        <Select
          {...register('country')}
          options={countryOptions}
          placeholder="Selecciona un país"
          error={!!errors.country}
        />
        <FieldError message={errors.country?.message} />
      </div>

      {isColombia && (
        <div>
          <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
            Departamento <span className="text-[#f55e57]">*</span>
          </label>
          <Select
            {...register('department')}
            options={departmentOptions}
            placeholder="Selecciona un departamento"
            error={!!errors.department}
          />
          <FieldError message={errors.department?.message} />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Ciudad <span className="text-[#f55e57]">*</span>
        </label>
        {useCitySelect ? (
          <Select
            {...register('city')}
            options={cityOptions}
            placeholder={isColombia && !departmentValue ? 'Primero selecciona un departamento' : 'Selecciona una ciudad'}
            error={!!errors.city}
            disabled={isColombia && !departmentValue}
          />
        ) : (
          <Input
            {...register('city')}
            placeholder="Ingresa tu ciudad"
            error={!!errors.city}
          />
        )}
        <FieldError message={errors.city?.message} />
        {useCitySelect && (
          <p className="text-xs text-[#6b7280] mt-1">
            {isColombia && departmentValue
              ? `${cityOptions.length} municipios en ${departmentValue}`
              : `${cityOptions.length} ciudades disponibles en ${countryValue}`}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Dirección <span className="text-[#f55e57]">*</span>
        </label>
        <Input
          {...register('address')}
          placeholder="Ej. Carrera 15 #93-75, Chapinero"
          error={!!errors.address}
        />
        <FieldError message={errors.address?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Enlace de Google Maps
          <span className="text-[#6b7280] font-normal ml-1">(opcional)</span>
        </label>
        <div className="relative">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('google_maps')}
            placeholder="https://maps.google.com/..."
            type="url"
            error={!!errors.google_maps}
            className="pl-10"
          />
        </div>
        <p className="text-xs text-[#6b7280] mt-1">
          Abre tu restaurante en Google Maps, comparte el enlace y pégalo aquí.
        </p>
        <FieldError message={errors.google_maps?.message} />
      </div>

      <div className="rounded-xl border-2 border-dashed border-[#e8e6df] bg-[#f3f4f6] h-44 flex flex-col items-center justify-center gap-3 px-6">
        {mapsPreviewUrl ? (
          <>
            <div className="w-12 h-12 bg-[#fff5f4] rounded-full flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[#f55e57]" />
            </div>
            <p className="text-sm font-medium text-[#374151] text-center">Enlace de mapa agregado</p>
            <a
              href={mapsPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f55e57] hover:underline"
            >
              Ver en Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </>
        ) : (
          <>
            <div className="w-12 h-12 bg-[#e8e6df] rounded-full flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[#6b7280]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-[#374151]">Sin enlace de mapa</p>
              <p className="text-xs text-[#6b7280]">Opcional — ayuda a ubicar tu restaurante</p>
            </div>
          </>
        )}
      </div>

      <StepNavigation
        onBack={() => goToStep(1)}
        isLoading={isSubmitting}
        showSaveDraft={completedSteps.includes(2)}
      />
    </form>
  )
}
