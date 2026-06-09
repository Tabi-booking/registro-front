import { useLayoutEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, User, Mail, Store } from 'lucide-react'
import toast from 'react-hot-toast'
import { ownerAccountSchema, type OwnerAccountData } from '../../../lib/schemas'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { FieldError } from '../../../components/forms/FieldError'
import { StepHeader } from '../../../components/layout/StepHeader'
import { Spinner } from '../../../components/ui/Spinner'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { useAuth } from '../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { UI_STEP } from '../../../lib/stepFlow'

export function StepRegisterOwner() {
  const {
    stepData,
    restaurantId,
    goToStep,
    setOwnerRegistered,
  } = useOnboarding()
  const { registerOwner, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const contact = stepData[3] as { owner_name?: string; email?: string } | undefined
  const restaurant = stepData[1] as { restaurant_name?: string } | undefined

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OwnerAccountData>({
    resolver: zodResolver(ownerAccountSchema),
  })

  const isReady = Boolean(restaurantId && contact?.email && contact?.owner_name)

  useLayoutEffect(() => {
    if (!isReady) {
      goToStep(UI_STEP.CONTACT)
    }
  }, [isReady, goToStep])

  if (!isReady || !contact?.email || !contact?.owner_name || !restaurantId) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-[#6b7280]">
        <Spinner size="lg" className="text-[#f55e57]" />
        <p className="text-sm">Preparando registro…</p>
      </div>
    )
  }

  const ownerEmail = contact.email
  const ownerName = contact.owner_name
  const activeRestaurantId = restaurantId

  async function onSubmit(data: OwnerAccountData) {
    try {
      await registerOwner(activeRestaurantId, ownerEmail, data.password, ownerName)
      setOwnerRegistered(true)
      toast.success('¡Cuenta creada! Continúa con los pasos opcionales.')
      goToStep(UI_STEP.OPERATIONS)
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Error al crear la cuenta'))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepHeader
        title="Crea tu acceso"
        subtitle="Vincula tu cuenta al restaurante y continúa con horarios, fotos y plan"
      />

      <div className="bg-[#f3f4f6] rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#fff5f4] rounded-xl flex items-center justify-center text-[#f55e57]">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#6b7280]">Restaurante</p>
            <p className="text-sm font-semibold text-[#1b2637]">
              {restaurant?.restaurant_name ?? 'Sin nombre'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#fff5f4] rounded-xl flex items-center justify-center text-[#f55e57]">
            <User className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#6b7280]">Dueño / encargado</p>
            <p className="text-sm font-semibold text-[#1b2637]">{ownerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#fff5f4] rounded-xl flex items-center justify-center text-[#f55e57]">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#6b7280]">Email de acceso</p>
            <p className="text-sm font-semibold text-[#1b2637]">{ownerEmail}</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-[#6b7280]">
        Usa el email del paso de contacto. Tras crear la cuenta iniciarás sesión automáticamente.
      </p>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Contraseña <span className="text-[#f55e57]">*</span>
        </label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('password')}
            placeholder="Mín. 8 chars, mayúscula, minúscula y número"
            type={showPassword ? 'text' : 'password'}
            error={!!errors.password}
            className="pl-10 pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#374151] transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <FieldError message={errors.password?.message} />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
          Confirmar contraseña <span className="text-[#f55e57]">*</span>
        </label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <Input
            {...register('confirm_password')}
            placeholder="Repite la contraseña"
            type={showConfirm ? 'text' : 'password'}
            error={!!errors.confirm_password}
            className="pl-10 pr-11"
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#374151] transition-colors"
          >
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <FieldError message={errors.confirm_password?.message} />
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Button
          variant="outline"
          type="button"
          onClick={() => goToStep(UI_STEP.CONTACT)}
          className="w-full sm:w-auto"
        >
          Atrás
        </Button>
        <Button
          variant="gradient"
          type="submit"
          isLoading={isSubmitting || isLoading}
          className="w-full sm:flex-1 sm:max-w-xs"
        >
          Crear acceso y continuar
        </Button>
      </div>
    </form>
  )
}
