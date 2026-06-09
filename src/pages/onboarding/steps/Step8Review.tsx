import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Store, MapPin, Phone, Clock, Utensils, Image, CreditCard,
  Pencil, CheckCircle, AlertCircle, ExternalLink,
} from 'lucide-react'
import { cn } from '../../../lib/utils'
import toast from 'react-hot-toast'
import { StepHeader } from '../../../components/layout/StepHeader'
import { ProgressBar } from '../../../components/ui/ProgressBar'
import { Button } from '../../../components/ui/Button'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { RESTAURANT_TYPES, RESERVATION_TYPE_LABELS } from '../../../lib/constants'
import { UI_STEP, getResumeUiStep } from '../../../lib/stepFlow'
import { buildE164, findPhoneCountryByIso } from '../../../lib/phoneCountries'
import { useOnboardingStore } from '../../../store/onboardingStore'
import { useAuthStore } from '../../../store/authStore'

function ReviewSection({
  icon,
  title,
  items,
  onEdit,
}: {
  icon: React.ReactNode
  title: string
  items: { label: string; value?: string; href?: string; fullWidth?: boolean }[]
  onEdit: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-[#e8e6df] rounded-2xl p-5 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#fff5f4] rounded-xl flex items-center justify-center text-[#f55e57]">
            {icon}
          </div>
          <h3 className="font-semibold text-[#1b2637] text-sm">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1.5 text-xs text-[#f55e57] font-medium hover:underline"
        >
          <Pencil className="w-3 h-3" />
          Editar
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
        {items.map(item => (
          <div
            key={item.label}
            className={cn('min-w-0', item.fullWidth && 'sm:col-span-2')}
          >
            <p className="text-xs text-[#6b7280] mb-0.5">{item.label}</p>
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f55e57] hover:underline break-all"
              >
                {item.value ?? 'Abrir enlace'}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : (
              <p
                className={cn(
                  'text-sm font-medium break-words',
                  item.value ? 'text-[#1b2637]' : 'text-[#6b7280] italic'
                )}
              >
                {item.value ?? 'No proporcionado'}
              </p>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function Step8Review() {
  const { stepData, goToStep, submit, progress } = useOnboarding()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const s1 = stepData[1] as Record<string, string> | undefined
  const s2 = stepData[2] as Record<string, string> | undefined
  const s3 = stepData[3] as Record<string, string> | undefined
  const phoneDisplay = s3?.phone
    ?? (s3?.phone_country_iso && s3?.phone_number
      ? buildE164(findPhoneCountryByIso(s3.phone_country_iso)?.dial ?? '+57', s3.phone_number)
      : undefined)
  const s4 = stepData[4] as Record<string, unknown> | undefined
  const s5 = stepData[5] as Record<string, unknown> | undefined
  const s7 = stepData[7] as Record<string, string> | undefined

  const restaurantTypeLabel = s1?.restaurant_type
    ? (RESTAURANT_TYPES.find(t => t.value === s1.restaurant_type)?.label ?? s1.restaurant_type)
    : undefined

  async function handleSubmit() {
    if (!useAuthStore.getState().isAuthenticated) {
      toast.error('Crea tu cuenta de dueño antes de enviar.')
      const onboarding = useOnboardingStore.getState()
      goToStep(getResumeUiStep(onboarding.completedSteps, onboarding.isOwnerRegistered))
      return
    }

    setIsSubmitting(true)
    try {
      await submit()
    } catch {
      setIsSubmitting(false)
    }
  }

  const completionScore = Math.round(progress)

  return (
    <div className="space-y-6">
      <StepHeader
        step={9}
        totalSteps={9}
        title="Revisa tu información"
        subtitle="Verifica que todo esté correcto antes de enviar"
      />

      {/* Completion score */}
      <div className="bg-[#f3f4f6] rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-3">
          {completionScore >= 80 ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-[#f55e57]" />
          )}
          <span className="text-sm font-semibold text-[#1b2637]">
            Perfil {completionScore}% completo
          </span>
        </div>
        <ProgressBar value={completionScore} />
      </div>

      {/* Review sections */}
      <div className="space-y-3">
        <ReviewSection
          icon={<Store className="w-4 h-4" />}
          title="Información básica"
          onEdit={() => goToStep(UI_STEP.BASIC_INFO)}
          items={[
            { label: 'Nombre', value: s1?.restaurant_name },
            { label: 'Tipo', value: restaurantTypeLabel },
            { label: 'Razón social', value: s1?.legal_name },
            {
              label: 'Sitio web',
              value: s1?.website ? 'Visitar sitio' : undefined,
              href: s1?.website || undefined,
            },
          ]}
        />

        <ReviewSection
          icon={<MapPin className="w-4 h-4" />}
          title="Ubicación"
          onEdit={() => goToStep(UI_STEP.LOCATION)}
          items={[
            { label: 'País', value: s2?.country },
            { label: 'Departamento', value: s2?.department },
            { label: 'Ciudad', value: s2?.city },
            { label: 'Dirección', value: s2?.address },
            {
              label: 'Google Maps',
              value: s2?.google_maps ? 'Ver en Google Maps' : undefined,
              href: s2?.google_maps || undefined,
              fullWidth: true,
            },
          ]}
        />

        <ReviewSection
          icon={<Phone className="w-4 h-4" />}
          title="Contacto"
          onEdit={() => goToStep(UI_STEP.CONTACT)}
          items={[
            { label: 'Propietario', value: s3?.owner_name },
            { label: 'Email', value: s3?.email },
            { label: 'Teléfono', value: phoneDisplay },
          ]}
        />

        <ReviewSection
          icon={<Clock className="w-4 h-4" />}
          title="Operaciones"
          onEdit={() => goToStep(UI_STEP.OPERATIONS)}
          items={[
            { label: 'Apertura', value: s4?.opening_hours as string },
            { label: 'Cierre', value: s4?.closing_hours as string },
            {
              label: 'Capacidad',
              value: s4?.seating_capacity != null ? `${s4.seating_capacity} personas` : undefined,
            },
            {
              label: 'Mesas',
              value: s4?.number_tables != null ? `${s4.number_tables} mesas` : undefined,
            },
          ]}
        />

        <ReviewSection
          icon={<Utensils className="w-4 h-4" />}
          title="Características"
          onEdit={() => goToStep(UI_STEP.FEATURES)}
          items={[
            {
              label: 'Reservas',
              value: Array.isArray(s5?.reservation_types)
                ? (s5.reservation_types as string[]).map(type => RESERVATION_TYPE_LABELS[type] ?? type).join(', ')
                : undefined,
            },
            {
              label: 'Cocinas',
              value: Array.isArray(s5?.cuisine_types) ? (s5.cuisine_types as string[]).join(', ') : undefined,
            },
            {
              label: 'Servicios',
              value: Array.isArray(s5?.services_offered) && (s5.services_offered as string[]).length > 0
                ? `${(s5.services_offered as string[]).length} servicios`
                : undefined,
            },
          ]}
        />

        <ReviewSection
          icon={<Image className="w-4 h-4" />}
          title="Imágenes y documentos"
          onEdit={() => goToStep(UI_STEP.UPLOADS)}
          items={[
            {
              label: 'Logo',
              value: (stepData[6] as { logo_key?: string } | undefined)?.logo_key ? 'Subido' : undefined,
            },
            {
              label: 'Fotos',
              value: Array.isArray((stepData[6] as { cover_image_keys?: string[] } | undefined)?.cover_image_keys)
                && ((stepData[6] as { cover_image_keys: string[] }).cover_image_keys.length > 0)
                ? `${(stepData[6] as { cover_image_keys: string[] }).cover_image_keys.length} subidas`
                : undefined,
            },
          ]}
        />

        <ReviewSection
          icon={<CreditCard className="w-4 h-4" />}
          title="Plan seleccionado"
          onEdit={() => goToStep(UI_STEP.PLAN)}
          items={[
            { label: 'Plan', value: s7?.plan ? s7.plan.charAt(0).toUpperCase() + s7.plan.slice(1) : undefined },
            { label: 'Facturación', value: s7?.billing_cycle === 'annual' ? 'Anual' : 'Mensual' },
          ]}
        />
      </div>

      {/* Submit */}
      <div className="pt-2 border-t border-[#e8e6df]">
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => goToStep(UI_STEP.PLAN)}
            type="button"
            className="w-full sm:w-auto"
          >
            Atrás
          </Button>
          <Button
            variant="gradient"
            size="lg"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            className="w-full sm:flex-1 sm:max-w-xs"
          >
            Enviar solicitud
          </Button>
        </div>
      </div>
    </div>
  )
}
