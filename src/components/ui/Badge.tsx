import { cn } from '../../lib/utils'

interface BadgeProps {
  label: string
  variant?: 'coral' | 'navy' | 'gray' | 'green'
  className?: string
}

export function Badge({ label, variant = 'coral', className }: BadgeProps) {
  const variants = {
    coral: 'bg-[#f55e57] text-white',
    navy: 'bg-[#1b2637] text-white',
    gray: 'bg-[#f3f4f6] text-[#374151]',
    green: 'bg-green-100 text-green-700',
  }

  return (
    <span className={cn(
      'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
      variants[variant],
      className
    )}>
      {label}
    </span>
  )
}
