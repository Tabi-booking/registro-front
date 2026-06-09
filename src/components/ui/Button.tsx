import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'
import { Spinner } from './Spinner'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gradient' | 'blue-fill' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'gradient', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed min-h-11 touch-manipulation'

    const variants = {
      'gradient': 'bg-[#f55e57] text-white hover:bg-[#e04e48] focus:ring-[#f55e57]/40 shadow-sm',
      'blue-fill': 'bg-[#1b2637] text-white hover:bg-[#141c29] focus:ring-[#1b2637]/40 shadow-sm',
      'ghost': 'text-[#374151] hover:text-[#f55e57] hover:bg-[#f55e57]/5 focus:ring-[#f55e57]/20',
      'outline': 'border border-[#e8e6df] bg-white text-[#1b2637] hover:bg-[#f3f4f6] focus:ring-[#1b2637]/20',
    }

    const sizes = {
      sm: 'px-4 py-2 text-sm gap-1.5',
      md: 'px-6 py-3 text-sm gap-2',
      lg: 'px-8 py-4 text-base gap-2',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Spinner size="sm" className="text-current" />}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
