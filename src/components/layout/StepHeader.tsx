interface StepHeaderProps {
  step?: number
  totalSteps?: number
  title: string
  subtitle?: string
}

export function StepHeader({ step, totalSteps = 7, title, subtitle }: StepHeaderProps) {
  return (
    <div className="mb-6">
      {step !== undefined && (
        <p className="text-xs font-semibold text-[#f55e57] uppercase tracking-wider mb-1">
          Paso {step} de {totalSteps}
        </p>
      )}
      <h1 className="text-xl sm:text-2xl font-bold text-[#1b2637] leading-tight">{title}</h1>
      {subtitle && (
        <p className="text-sm text-[#6b7280] mt-1.5 leading-relaxed">{subtitle}</p>
      )}
    </div>
  )
}
