import { cn } from '../../lib/utils'

type LogoVariant = 'full' | 'icon'

interface LogoProps {
  /** `full` = icono + wordmark. `icon` = solo el ícono. */
  variant?: LogoVariant
  /** `dark` = fondos oscuros (logo claro). `light` = fondos claros (icono + texto). */
  theme?: 'dark' | 'light'
  className?: string
  iconClassName?: string
}

export function Logo({
  variant = 'full',
  theme = 'dark',
  className,
  iconClassName,
}: LogoProps) {
  if (variant === 'icon') {
    return (
      <img
        src="/brand/tabi-icon.png"
        alt="Tabi"
        className={cn('object-contain', iconClassName ?? 'h-9 w-9')}
      />
    )
  }

  if (theme === 'dark') {
    return (
      <img
        src="/brand/tabi-logo-light.png"
        alt="Tabi"
        className={cn('object-contain h-9 w-auto', className)}
      />
    )
  }

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <img
        src="/brand/tabi-icon.png"
        alt=""
        aria-hidden
        className={cn('object-contain h-8 w-8', iconClassName)}
      />
      <span className="font-bold text-[#1b2637] text-lg tracking-tight">Tabi</span>
    </div>
  )
}
