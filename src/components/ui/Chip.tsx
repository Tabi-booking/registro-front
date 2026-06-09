import { cn } from '../../lib/utils'

interface ChipProps {
  label: string
  selected?: boolean
  onClick?: () => void
  disabled?: boolean
  className?: string
}

export function Chip({ label, selected, onClick, disabled, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150',
        'focus:outline-none focus:ring-2 focus:ring-[#f55e57]/20',
        selected
          ? 'bg-[#f55e57] border-[#f55e57] text-white'
          : 'bg-white border-[#e8e6df] text-[#374151] hover:border-[#f55e57] hover:text-[#f55e57]',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {label}
    </button>
  )
}
