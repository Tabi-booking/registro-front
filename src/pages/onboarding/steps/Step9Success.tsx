import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, ExternalLink, PlusCircle } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { LANDING_URL } from '../../../lib/constants'
import { useOnboardingStore } from '../../../store/onboardingStore'
import { useAuthStore } from '../../../store/authStore'
import { UI_STEP } from '../../../lib/stepFlow'

function ConfettiDot({ delay, x, y }: { delay: number; x: number; y: number }) {
  return (
    <motion.div
      className="absolute w-2.5 h-2.5 rounded-full bg-[#f55e57]"
      style={{ left: `${x}%`, top: `${y}%`, opacity: 0 }}
      animate={{
        y: [0, -60, -20],
        opacity: [0, 1, 0],
        scale: [0, 1, 0.5],
      }}
      transition={{
        delay,
        duration: 2,
        repeat: Infinity,
        repeatDelay: 3,
      }}
    />
  )
}

const DOTS = [
  { x: 10, y: 20 }, { x: 25, y: 10 }, { x: 40, y: 30 }, { x: 60, y: 15 },
  { x: 75, y: 25 }, { x: 90, y: 10 }, { x: 15, y: 60 }, { x: 85, y: 55 },
  { x: 50, y: 70 }, { x: 30, y: 80 }, { x: 70, y: 75 }, { x: 5, y: 40 },
]

export function Step9Success() {
  const navigate = useNavigate()
  const [showDots, setShowDots] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShowDots(true), 800)
    return () => clearTimeout(t)
  }, [])

  async function handleRegisterAnother() {
    setIsResetting(true)
    try {
      await useAuthStore.getState().logout()
    } catch {
      // Continuar aunque falle el logout en servidor
    }
    useOnboardingStore.getState().reset()
    useOnboardingStore.getState().setStep(UI_STEP.WELCOME)
    navigate('/registro', { replace: true })
    setIsResetting(false)
  }

  return (
    <div
      className="min-h-screen min-h-dvh flex items-center justify-center p-4 sm:p-6 relative overflow-hidden pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
      style={{ background: 'linear-gradient(135deg, #031314 0%, #1b2637 100%)' }}
    >
      {showDots && DOTS.map((dot, i) => (
        <ConfettiDot key={i} delay={i * 0.15} x={dot.x} y={dot.y} />
      ))}

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#f55e57]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-md w-full">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
          className="flex justify-center mb-8"
        >
          <div className="w-24 h-24 bg-[#f55e57] rounded-full flex items-center justify-center shadow-2xl">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
            >
              <Check className="w-12 h-12 text-white stroke-[3]" />
            </motion.div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-2xl sm:text-3xl font-bold text-white mb-3"
        >
          ¡Tu restaurante fue enviado!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="text-white/70 text-base mb-2 leading-relaxed"
        >
          Nuestro equipo revisará tu información en las próximas 24 horas.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-white/50 text-sm mb-10"
        >
          Recibirás un email de confirmación cuando tu perfil sea aprobado.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex flex-col gap-3 items-center w-full max-w-xs mx-auto"
        >
          <Button
            variant="gradient"
            size="lg"
            className="w-full"
            onClick={handleRegisterAnother}
            isLoading={isResetting}
          >
            <PlusCircle className="w-4 h-4" />
            Registrar otro restaurante
          </Button>

          <a
            href={LANDING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full px-8 py-4 text-base gap-2 font-semibold rounded-full border-2 border-white/50 bg-white/10 text-white hover:bg-white/20 hover:border-white/70 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/30"
          >
            Ir a la página de Tabi
            <ExternalLink className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </div>
  )
}
