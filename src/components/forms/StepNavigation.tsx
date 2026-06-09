import { ArrowLeft, ArrowRight, Save } from 'lucide-react'
import { Button } from '../ui/Button'
import { useOnboardingStore } from '../../store/onboardingStore'
import { Spinner } from '../ui/Spinner'
import { formatDate } from '../../lib/utils'
import { cn } from '../../lib/utils'

interface StepNavigationProps {
  onBack?: () => void
  onNext?: () => void
  onSaveDraft?: () => void
  isFirstStep?: boolean
  isLastStep?: boolean
  isLoading?: boolean
  nextLabel?: string
  showSaveDraft?: boolean
}

export function StepNavigation({
  onBack,
  onNext,
  onSaveDraft,
  isFirstStep,
  isLastStep,
  isLoading,
  nextLabel,
  showSaveDraft = true,
}: StepNavigationProps) {
  const { isSaving, lastSavedAt } = useOnboardingStore()

  return (
    <div className="flex flex-col gap-3 pt-2">
      {showSaveDraft && (
        <div className="flex items-center justify-center sm:justify-end gap-2 h-5">
          {isSaving ? (
            <span className="flex items-center gap-1.5 text-xs text-[#6b7280]">
              <Spinner size="sm" className="text-[#6b7280]" />
              Guardando...
            </span>
          ) : lastSavedAt ? (
            <span className="text-xs text-[#6b7280]">
              Guardado a las {formatDate(lastSavedAt)} ✓
            </span>
          ) : null}
        </div>
      )}

      <div
        className={cn(
          'flex gap-3',
          isFirstStep
            ? 'flex-col sm:flex-row sm:justify-end'
            : 'flex-col-reverse sm:flex-row sm:items-center sm:justify-between'
        )}
      >
        {!isFirstStep ? (
          <Button variant="outline" onClick={onBack} type="button" className="w-full sm:w-auto">
            <ArrowLeft className="w-4 h-4" />
            Atrás
          </Button>
        ) : null}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          {showSaveDraft && onSaveDraft && (
            <Button
              variant="ghost"
              onClick={onSaveDraft}
              type="button"
              size="sm"
              className="w-full sm:w-auto order-2 sm:order-1"
            >
              <Save className="w-4 h-4" />
              Guardar borrador
            </Button>
          )}
          <Button
            variant="gradient"
            onClick={onNext}
            type="submit"
            isLoading={isLoading}
            className="w-full sm:w-auto order-1 sm:order-2"
          >
            {isLastStep ? 'Enviar solicitud' : (nextLabel ?? 'Continuar')}
            {!isLastStep && !isLoading && <ArrowRight className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
