export interface ApiEnvelope<T> {
  success: boolean
  message: string
  data: T
}

export interface User {
  id: number
  email: string
  full_name: string
  role: string
  is_active: boolean
  is_verified: boolean
  restaurant_id: number | null
}

export interface TokenData {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export type DocumentType = 'logo' | 'cover' | 'business_doc'

export interface OnboardingStatus {
  restaurant_id: number
  current_step: number
  completion_percentage: number
  status: string
  steps_completed: number[]
  last_saved_at: string | null
}

export interface OnboardingStartData {
  restaurant_id: number
  message: string
}
