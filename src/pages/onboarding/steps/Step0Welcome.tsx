import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, BarChart2, Calendar, Star } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { useOnboarding } from '../../../hooks/useOnboarding'
import { Logo } from '../../../components/brand/Logo'
import { RESTAURANT_DASHBOARD_URL } from '../../../lib/constants'

export function Step0Welcome() {
  const { start, resume, restaurantId } = useOnboarding()
  const [isLoading, setIsLoading] = useState(false)

  async function handleStart() {
    setIsLoading(true)
    try {
      if (restaurantId) {
        await resume()
        return
      }
      await start()
    } catch {
      // start/resume muestran toast en el hook
    } finally {
      setIsLoading(false)
    }
  }

  const features = [
    { icon: <Calendar className="w-5 h-5" />, label: 'Reservas inteligentes' },
    { icon: <BarChart2 className="w-5 h-5" />, label: 'Analytics en tiempo real' },
    { icon: <Star className="w-5 h-5" />, label: 'Perfil destacado' },
    { icon: <Clock className="w-5 h-5" />, label: '~10 minutos de setup' },
  ]

  return (
    <div
      className="min-h-screen min-h-dvh flex items-center justify-center p-4 sm:p-6 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
      style={{ background: 'linear-gradient(135deg, #031314 0%, #1b2637 100%)' }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#f55e57]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#f55e57]/8 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 text-center max-w-lg w-full"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="flex justify-center mb-8"
        >
          <Logo variant="full" theme="dark" className="h-14" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl sm:text-4xl font-bold text-white mb-3 leading-tight"
        >
          Registra tu restaurante en{' '}
          <span className="text-[#f55e57]">Tabi</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-white/70 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed"
        >
          Completa los datos obligatorios, crea tu acceso y envía la solicitud. Gratis para comenzar.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mb-8 sm:mb-10"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.07 }}
              className="flex items-center gap-3 bg-white/8 border border-white/10 rounded-xl px-4 py-3 text-left"
            >
              <span className="text-[#f55e57]">{f.icon}</span>
              <span className="text-white/80 text-sm font-medium">{f.label}</span>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
        >
          <Button
            variant="gradient"
            size="lg"
            onClick={handleStart}
            isLoading={isLoading}
            className="w-full max-w-sm mx-auto text-base"
          >
            {restaurantId ? 'Continuar registro' : 'Comenzar registro'}
          </Button>
          <p className="text-white/40 text-xs mt-4">
            Sin tarjeta de crédito · Gratis para empezar
          </p>
          <p className="text-white/50 text-sm mt-6">
            ¿Ya tienes cuenta?{' '}
            <a
              href={RESTAURANT_DASHBOARD_URL}
              className="text-[#f55e57] font-semibold hover:underline"
            >
              Inicia sesión
            </a>
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}
