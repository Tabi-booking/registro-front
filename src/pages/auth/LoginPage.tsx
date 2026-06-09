import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginSchema, type LoginData } from '../../lib/schemas'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { FieldError } from '../../components/forms/FieldError'
import { useAuth } from '../../hooks/useAuth'
import { getApiErrorMessage } from '../../lib/apiErrors'
import { Logo } from '../../components/brand/Logo'
import { useAuthStore } from '../../store/authStore'
import { useOnboardingStore } from '../../store/onboardingStore'
import { getResumeUiStep } from '../../lib/stepFlow'

export function LoginPage() {
  const { login, isLoading } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  })

  async function onSubmit(data: LoginData) {
    try {
      await login(data.email, data.password)

      const user = useAuthStore.getState().user
      const onboarding = useOnboardingStore.getState()
      if (user?.restaurant_id) {
        onboarding.setRestaurantId(user.restaurant_id)
        onboarding.setOwnerRegistered(true)
        onboarding.setStep(getResumeUiStep(onboarding.completedSteps, true))
      }

      navigate('/registro')
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Email o contraseña incorrectos'))
    }
  }

  function handleForgotPassword() {
    toast('Próximamente — te contactaremos por email.', {
      icon: <Lock className="w-4 h-4 text-[#f55e57]" />,
    })
  }

  return (
    <div className="min-h-screen min-h-dvh flex flex-col lg:flex-row overflow-x-hidden">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-[42%] flex-col p-10 justify-center"
        style={{ background: 'linear-gradient(to bottom right, #031314 0%, #1b2637 100%)' }}
      >
        <div className="mb-16">
          <Logo variant="full" theme="dark" className="h-10" />
        </div>

        <h2 className="text-3xl font-bold text-white mb-3 leading-tight">
          Bienvenido<br />de vuelta
        </h2>
        <p className="text-white/60 text-base leading-relaxed">
          Gestiona tus reservas, analítica y configuración desde un solo lugar.
        </p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-white pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Logo variant="full" theme="light" />
          </div>

          <h1 className="text-2xl font-bold text-[#1b2637] mb-1.5">Inicia sesión</h1>
          <p className="text-[#6b7280] text-sm mb-8">Accede a tu cuenta de Tabi</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[#1b2637] mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
                <Input
                  {...register('email')}
                  placeholder="tu@email.com"
                  type="email"
                  error={!!errors.email}
                  className="pl-10"
                />
              </div>
              <FieldError message={errors.email?.message} />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1b2637]">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-[#f55e57] hover:underline"
                >
                  Olvidé mi contraseña
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
                <Input
                  {...register('password')}
                  placeholder="Tu contraseña"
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

            <Button
              variant="gradient"
              size="lg"
              className="w-full mt-2"
              type="submit"
              isLoading={isSubmitting || isLoading}
            >
              Iniciar sesión
            </Button>
          </form>

          <p className="text-center text-sm text-[#6b7280] mt-6">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-[#f55e57] font-semibold hover:underline">
              Registrar restaurante
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
