export interface PhoneCountry {
  iso: string
  name: string
  dial: string
}

/** Convierte ISO 3166-1 alpha-2 a emoji de bandera (ej. CO → 🇨🇴) */
export function countryFlagEmoji(iso: string): string {
  const code = iso.toUpperCase()
  if (code.length !== 2 || !/^[A-Z]{2}$/.test(code)) return '🌐'
  return String.fromCodePoint(
    ...[...code].map(char => 0x1f1e6 - 65 + char.charCodeAt(0))
  )
}

/** Países del wizard + opciones frecuentes, ordenados por nombre */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: 'DE', name: 'Alemania', dial: '+49' },
  { iso: 'AR', name: 'Argentina', dial: '+54' },
  { iso: 'BO', name: 'Bolivia', dial: '+591' },
  { iso: 'BR', name: 'Brasil', dial: '+55' },
  { iso: 'CA', name: 'Canadá', dial: '+1' },
  { iso: 'CL', name: 'Chile', dial: '+56' },
  { iso: 'CO', name: 'Colombia', dial: '+57' },
  { iso: 'EC', name: 'Ecuador', dial: '+593' },
  { iso: 'ES', name: 'España', dial: '+34' },
  { iso: 'US', name: 'Estados Unidos', dial: '+1' },
  { iso: 'FR', name: 'Francia', dial: '+33' },
  { iso: 'IT', name: 'Italia', dial: '+39' },
  { iso: 'MX', name: 'México', dial: '+52' },
  { iso: 'PA', name: 'Panamá', dial: '+507' },
  { iso: 'PY', name: 'Paraguay', dial: '+595' },
  { iso: 'PE', name: 'Perú', dial: '+51' },
  { iso: 'PT', name: 'Portugal', dial: '+351' },
  { iso: 'GB', name: 'Reino Unido', dial: '+44' },
  { iso: 'DO', name: 'Rep. Dominicana', dial: '+1' },
  { iso: 'UY', name: 'Uruguay', dial: '+598' },
  { iso: 'VE', name: 'Venezuela', dial: '+58' },
]

const DIAL_CODES_DESC = [...new Set(PHONE_COUNTRIES.map(c => c.dial))].sort(
  (a, b) => b.length - a.length
)

export const COUNTRY_NAME_TO_DIAL: Record<string, string> = {
  Colombia: '+57',
  México: '+52',
  Argentina: '+54',
  Chile: '+56',
  Perú: '+51',
  Ecuador: '+593',
  Venezuela: '+58',
  Bolivia: '+591',
  Paraguay: '+595',
  Uruguay: '+598',
  Brasil: '+55',
  Otro: '+1',
}

export function getDefaultDialCode(countryName?: string): string {
  if (countryName && COUNTRY_NAME_TO_DIAL[countryName]) {
    return COUNTRY_NAME_TO_DIAL[countryName]
  }
  return '+57'
}

export function parseE164(phone: string): { iso: string; nationalNumber: string } {
  const normalized = phone.replace(/\s/g, '')
  if (!normalized.startsWith('+')) {
    return { iso: 'CO', nationalNumber: normalized.replace(/\D/g, '') }
  }

  for (const dial of DIAL_CODES_DESC) {
    if (normalized.startsWith(dial)) {
      const country = PHONE_COUNTRIES.find(c => c.dial === dial)
      return {
        iso: country?.iso ?? 'CO',
        nationalNumber: normalized.slice(dial.length).replace(/\D/g, ''),
      }
    }
  }

  const digits = normalized.slice(1).replace(/\D/g, '')
  return { iso: 'CO', nationalNumber: digits }
}

export function buildE164(dialCode: string, nationalNumber: string): string {
  const digits = nationalNumber.replace(/\D/g, '')
  return `${dialCode}${digits}`
}

export function findPhoneCountryByIso(iso: string): PhoneCountry | undefined {
  return PHONE_COUNTRIES.find(c => c.iso === iso)
}

export function findPhoneCountryByDial(dial: string): PhoneCountry | undefined {
  return PHONE_COUNTRIES.find(c => c.dial === dial)
}

export function getIsoByCountryName(countryName?: string): string {
  const dial = getDefaultDialCode(countryName)
  return PHONE_COUNTRIES.find(c => c.dial === dial && c.name === countryName)?.iso
    ?? PHONE_COUNTRIES.find(c => c.dial === dial)?.iso
    ?? 'CO'
}
