import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
  prefix?: string
  suffix?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, prefix, suffix, ...props }, ref) => {
    return (
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-4 text-[#6b7280] text-sm pointer-events-none select-none">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-white border rounded-xl px-4 py-3 text-sm text-[#1b2637] placeholder-[#6b7280]',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[#f55e57]/20 focus:border-[#f55e57]',
            error
              ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
              : 'border-[#e8e6df] hover:border-[#6b7280]',
            prefix && 'pl-14',
            suffix && 'pr-12',
            className
          )}
          {...props}
        />
        {suffix && (
          <span className="absolute right-4 text-[#6b7280] text-sm pointer-events-none select-none">
            {suffix}
          </span>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'
