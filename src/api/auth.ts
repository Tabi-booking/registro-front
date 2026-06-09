import apiClient from './client'
import type { ApiEnvelope, TokenData, User } from './types'

export async function register(
  restaurant_id: number,
  email: string,
  password: string,
  full_name: string
): Promise<ApiEnvelope<User>> {
  const { data } = await apiClient.post<ApiEnvelope<User>>('/api/v1/auth/register', {
    restaurant_id,
    email,
    password,
    full_name,
  })
  return data
}

export async function login(email: string, password: string): Promise<ApiEnvelope<TokenData>> {
  const { data } = await apiClient.post<ApiEnvelope<TokenData>>('/api/v1/auth/login', {
    email,
    password,
  })
  return data
}

export async function getMe(accessToken?: string): Promise<ApiEnvelope<User>> {
  const { data } = await apiClient.get<ApiEnvelope<User>>('/api/v1/auth/me', accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : undefined)
  return data
}

export async function refreshToken(refresh_token: string): Promise<ApiEnvelope<TokenData>> {
  const { data } = await apiClient.post<ApiEnvelope<TokenData>>('/api/v1/auth/refresh', {
    refresh_token,
  })
  return data
}

export async function logout(refresh_token: string): Promise<void> {
  await apiClient.post('/api/v1/auth/logout', { refresh_token })
}
