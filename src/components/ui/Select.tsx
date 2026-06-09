import { forwardRef, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, options, placeholder, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            'w-full bg-white border rounded-xl px-4 py-3 text-sm text-[#1b2637] appearance-none pr-10',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[#f55e57]/20 focus:border-[#f55e57]',
            error
              ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
              : 'border-[#e8e6df] hover:border-[#6b7280]',
            !props.value && 'text-[#6b7280]',
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280] pointer-events-none" />
      </div>
    )
  }
)
Select.displayName = 'Select'
