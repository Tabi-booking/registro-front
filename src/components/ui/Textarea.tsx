import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
  charCount?: number
  maxChars?: number
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, charCount, maxChars, ...props }, ref) => {
    return (
      <div className="relative">
        <textarea
          ref={ref}
          className={cn(
            'w-full bg-white border rounded-xl px-4 py-3 text-sm text-[#1b2637] placeholder-[#6b7280] resize-none',
            'transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[#f55e57]/20 focus:border-[#f55e57]',
            error
              ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
              : 'border-[#e8e6df] hover:border-[#6b7280]',
            className
          )}
          {...props}
        />
        {maxChars !== undefined && charCount !== undefined && (
          <span className={cn(
            'absolute bottom-3 right-3 text-xs',
            charCount > maxChars ? 'text-red-500' : 'text-[#6b7280]'
          )}>
            {charCount}/{maxChars}
          </span>
        )}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
