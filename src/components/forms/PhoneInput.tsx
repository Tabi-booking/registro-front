import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'
import { PHONE_COUNTRIES, countryFlagEmoji } from '../../lib/phoneCountries'

interface PhoneInputProps {
  countryIso: string
  nationalNumber: string
  onCountryIsoChange: (iso: string) => void
  onNationalNumberChange: (value: string) => void
  error?: boolean
  disabled?: boolean
}

export function PhoneInput({
  countryIso,
  nationalNumber,
  onCountryIsoChange,
  onNationalNumberChange,
  error,
  disabled,
}: PhoneInputProps) {
  const selected = PHONE_COUNTRIES.find(c => c.iso === countryIso)
  const selectedFlag = countryFlagEmoji(countryIso)

  function handleNumberChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, '')
    onNationalNumberChange(digits)
  }

  return (
    <div
      className={cn(
        'flex rounded-xl border overflow-hidden transition-all duration-150',
        'focus-within:ring-2 focus-within:ring-[#f55e57]/20 focus-within:border-[#f55e57]',
        error
          ? 'border-red-300 bg-red-50 focus-within:ring-red-200 focus-within:border-red-400'
          : 'border-[#e8e6df] hover:border-[#6b7280] bg-white'
      )}
    >
      <div className="relative shrink-0 border-r border-[#e8e6df] flex items-center">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-lg leading-none pointer-events-none select-none"
          aria-hidden
        >
          {selectedFlag}
        </span>
        <select
          value={countryIso}
          onChange={e => onCountryIsoChange(e.target.value)}
          disabled={disabled}
          aria-label="País y código telefónico"
          className={cn(
            'h-full appearance-none bg-transparent pl-10 pr-8 py-3 text-sm text-[#1b2637]',
            'focus:outline-none cursor-pointer min-w-[5.5rem] sm:min-w-[7.5rem]',
            disabled && 'opacity-60 cursor-not-allowed'
          )}
        >
          {PHONE_COUNTRIES.map(country => (
            <option key={country.iso} value={country.iso}>
              {countryFlagEmoji(country.iso)} {country.dial} — {country.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280] pointer-events-none" />
      </div>

      <input
        type="tel"
        inputMode="numeric"
        value={nationalNumber}
        onChange={handleNumberChange}
        disabled={disabled}
        placeholder="3001234567"
        className={cn(
          'flex-1 min-w-0 px-4 py-3 text-sm text-[#1b2637] placeholder-[#6b7280] bg-transparent',
          'focus:outline-none',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
      />

      {selected && (
        <span className="hidden sm:flex items-center gap-1.5 px-3 text-xs text-[#9ca3af] border-l border-[#e8e6df] shrink-0 max-w-[9rem] truncate">
          <span className="text-base leading-none">{selectedFlag}</span>
          {selected.name}
        </span>
      )}
    </div>
  )
}
