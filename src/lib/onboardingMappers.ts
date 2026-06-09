import { buildE164, findPhoneCountryByIso } from './phoneCountries'

function toApiTime(value: string): string {
  if (/^\d{2}:\d{2}:\d{2}$/.test(value)) return value
  if (/^\d{2}:\d{2}$/.test(value)) return `${value}:00`
  return value
}

export function toApiStepPayload(step: number, data: Record<string, unknown>): Record<string, unknown> {
  switch (step) {
    case 1: {
      const payload = { ...data } as Record<string, unknown>
      if (payload.website === '') delete payload.website
      if (payload.description === undefined || payload.description === null) {
        payload.description = ''
      }

      const socialKeys = [
        ['social_instagram', 'instagram'],
        ['social_facebook', 'facebook'],
        ['social_twitter', 'twitter'],
        ['social_tiktok', 'tiktok'],
        ['social_youtube', 'youtube'],
        ['social_linkedin', 'linkedin'],
      ] as const

      const social_links: Record<string, string> = {}
      for (const [formKey, apiKey] of socialKeys) {
        const value = payload[formKey]
        if (typeof value === 'string' && value.length > 0) {
          social_links[apiKey] = value
        }
        delete payload[formKey]
      }
      if (Object.keys(social_links).length > 0) {
        payload.social_links = social_links
      }

      return payload
    }
    case 2: {
      const payload = { ...data } as Record<string, unknown>
      if (payload.google_maps === '') delete payload.google_maps
      if (payload.department === '') delete payload.department
      delete payload.lat
      delete payload.lng
      return payload
    }
    case 3: {
      const iso = data.phone_country_iso
      const national = data.phone_number
      if (typeof iso === 'string' && typeof national === 'string') {
        const dial = findPhoneCountryByIso(iso)?.dial
        if (dial) {
          return {
            owner_name: data.owner_name,
            email: data.email,
            phone: buildE164(dial, national),
          }
        }
      }
      return data
    }
    case 4:
      return {
        opening_hours: toApiTime(String(data.opening_hours ?? '')),
        closing_hours: toApiTime(String(data.closing_hours ?? '')),
        seating_capacity: data.seating_capacity,
        number_tables: data.number_tables,
      }
    case 6:
      return {
        logo_key: data.logo_key ?? null,
        cover_image_keys: Array.isArray(data.cover_image_keys) ? data.cover_image_keys : [],
        document_keys: Array.isArray(data.document_keys) ? data.document_keys : [],
      }
    default:
      return data
  }
}
