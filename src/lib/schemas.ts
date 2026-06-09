import { z } from 'zod'
import { buildE164, findPhoneCountryByIso } from './phoneCountries'

const passwordSchema = z
  .string()
  .min(8, 'Mínimo 8 caracteres')
  .max(128, 'Máximo 128 caracteres')
  .regex(/[A-Z]/, 'Debe incluir al menos una mayúscula')
  .regex(/[a-z]/, 'Debe incluir al menos una minúscula')
  .regex(/\d/, 'Debe incluir al menos un dígito')

const reservationTypeSchema = z.enum(['online', 'phone', 'walk_in', 'third_party'])

const socialLinkUrl = z.string().url('URL inválida').optional().or(z.literal(''))

export const step1Schema = z.object({
  restaurant_name: z.string().min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
  legal_name: z.string().min(2, 'Mínimo 2 caracteres').max(255, 'Máximo 255 caracteres'),
  restaurant_type: z.enum(['casual', 'fine_dining', 'fast_casual', 'cafe', 'bar', 'food_truck', 'other'], {
    errorMap: () => ({ message: 'Selecciona un tipo de restaurante' }),
  }),
  description: z.string().max(1000, 'Máximo 1000 caracteres').optional(),
  website: z.string().url('URL inválida').optional().or(z.literal('')),
  social_instagram: socialLinkUrl,
  social_facebook: socialLinkUrl,
  social_twitter: socialLinkUrl,
  social_tiktok: socialLinkUrl,
  social_youtube: socialLinkUrl,
  social_linkedin: socialLinkUrl,
})

const googleMapsUrlSchema = z
  .string()
  .url('URL inválida')
  .refine(
    url => /google\.(com|[a-z.]+)\/maps|maps\.google|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(url),
    'Usa un enlace de Google Maps válido'
  )

export const step2Schema = z.object({
  country: z.string().min(2, 'Selecciona un país'),
  department: z.string().optional().or(z.literal('')),
  city: z.string().min(2, 'Ingresa la ciudad'),
  address: z.string().min(5, 'Ingresa la dirección completa').max(500, 'Máximo 500 caracteres'),
  google_maps: googleMapsUrlSchema.optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  if (data.country === 'Colombia' && (!data.department || data.department.length < 2)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Selecciona un departamento',
      path: ['department'],
    })
  }
})

export const step3FormSchema = z.object({
  owner_name: z.string().min(2, 'Mínimo 2 caracteres').max(255, 'Máximo 255 caracteres'),
  email: z.string().email('Email inválido'),
  phone_country_iso: z.string().min(2, 'Selecciona un país'),
  phone_number: z
    .string()
    .min(6, 'Mínimo 6 dígitos')
    .max(14, 'Máximo 14 dígitos')
    .regex(/^\d+$/, 'Solo números, sin espacios'),
}).superRefine((data, ctx) => {
  const dial = findPhoneCountryByIso(data.phone_country_iso)?.dial
  if (!dial) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Selecciona un país válido',
      path: ['phone_country_iso'],
    })
    return
  }
  const phone = buildE164(dial, data.phone_number)
  if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Número de teléfono inválido',
      path: ['phone_number'],
    })
  }
})

export const step3Schema = z.object({
  owner_name: z.string().min(2, 'Mínimo 2 caracteres').max(255, 'Máximo 255 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z
    .string()
    .regex(/^\+[1-9]\d{6,14}$/, 'Número de teléfono inválido'),
})

export const step4Schema = z.object({
  opening_hours: z.string().regex(/^\d{2}:\d{2}$/, 'Formato inválido'),
  closing_hours: z.string().regex(/^\d{2}:\d{2}$/, 'Formato inválido'),
  seating_capacity: z.number().int().min(0, 'Mínimo 0').max(2000, 'Máximo 2000'),
  number_tables: z.number().int().min(0, 'Mínimo 0').max(500, 'Máximo 500'),
}).refine(
  data => data.opening_hours === '00:00' && data.closing_hours === '00:00'
    || data.closing_hours > data.opening_hours,
  {
    message: 'La hora de cierre debe ser posterior a la de apertura',
    path: ['closing_hours'],
  }
)

export const step5Schema = z.object({
  reservation_types: z.array(reservationTypeSchema).min(1, 'Selecciona al menos uno'),
  cuisine_types: z.array(z.string()).min(1, 'Selecciona al menos una').max(5, 'Máximo 5 cocinas'),
  services_offered: z.array(
    z.enum([
      'parking',
      'wifi',
      'terrace',
      'private_room',
      'accessibility',
      'live_music',
      'catering',
      'delivery',
      'takeaway',
    ])
  ),
})

export const step6Schema = z.object({
  logo_key: z.string().nullable().optional(),
  cover_image_keys: z.array(z.string()).max(5, 'Máximo 5 imágenes').optional(),
  document_keys: z.array(z.string()).optional(),
})

export const step7Schema = z.object({
  plan: z.enum(['starter', 'pro', 'elite'], {
    errorMap: () => ({ message: 'Selecciona un plan' }),
  }),
  billing_cycle: z.enum(['monthly', 'annual']),
})

export const ownerAccountSchema = z.object({
  password: passwordSchema,
  confirm_password: z.string(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Las contraseñas no coinciden',
  path: ['confirm_password'],
})

export const registerSchema = z.object({
  full_name: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: passwordSchema,
  confirm_password: z.string(),
}).refine(data => data.password === data.confirm_password, {
  message: 'Las contraseñas no coinciden',
  path: ['confirm_password'],
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})

export type Step1Data = z.infer<typeof step1Schema>
export type Step2Data = z.infer<typeof step2Schema>
export type Step3FormData = z.infer<typeof step3FormSchema>
export type Step3Data = z.infer<typeof step3Schema>
export type Step4Data = z.infer<typeof step4Schema>
export type Step5Data = z.infer<typeof step5Schema>
export type Step6Data = z.infer<typeof step6Schema>
export type Step7Data = z.infer<typeof step7Schema>
export type OwnerAccountData = z.infer<typeof ownerAccountSchema>
export type RegisterData = z.infer<typeof registerSchema>
export type LoginData = z.infer<typeof loginSchema>
