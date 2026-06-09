import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  showLabel?: boolean
  variant?: 'coral' | 'navy'
  height?: 'thin' | 'normal'
}

export function ProgressBar({ value, max = 100, className, showLabel, variant = 'coral', height = 'normal' }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  const trackColor = 'bg-[#e8e6df]'
  const fillColor = variant === 'coral' ? 'bg-[#f55e57]' : 'bg-[#1b2637]'
  const h = height === 'thin' ? 'h-1.5' : 'h-2.5'

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium text-[#374151] mb-1.5">
          <span>Progreso</span>
          <span>{Math.round(pct)}%</span>
        </div>
      )}
      <div className={cn('w-full rounded-full overflow-hidden', trackColor, h)}>
        <motion.div
          className={cn('h-full rounded-full', fillColor)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
