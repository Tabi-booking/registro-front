import apiClient from './client'
import type { ApiEnvelope, DocumentType, OnboardingStartData, OnboardingStatus } from './types'

export interface StepSaveData {
  step: number
  restaurant_id: number
  completion_percentage: number
  steps_completed: number[]
}

export interface PresignedData {
  upload_url: string
  storage_key: string
  expires_in: number
  fields?: Record<string, string>
}

export interface ConfirmUploadData {
  document_id: number
  storage_key: string
  file_url: string
  document_type: DocumentType
}

export async function startOnboarding(): Promise<ApiEnvelope<OnboardingStartData>> {
  const { data } = await apiClient.post<ApiEnvelope<OnboardingStartData>>('/api/v1/onboarding/start')
  return data
}

export async function saveStep(
  step: number,
  stepData: Record<string, unknown>
): Promise<ApiEnvelope<StepSaveData>> {
  const { data } = await apiClient.post<ApiEnvelope<StepSaveData>>(`/api/v1/onboarding/step/${step}`, stepData)
  return data
}

export async function patchStep(
  step: number,
  stepData: Record<string, unknown>
): Promise<ApiEnvelope<StepSaveData>> {
  const { data } = await apiClient.patch<ApiEnvelope<StepSaveData>>(`/api/v1/onboarding/step/${step}`, stepData)
  return data
}

export async function getStatus(): Promise<ApiEnvelope<OnboardingStatus>> {
  const { data } = await apiClient.get<ApiEnvelope<OnboardingStatus>>('/api/v1/onboarding/status')
  return data
}

export async function submitOnboarding(): Promise<ApiEnvelope<{ restaurant_id: number; status: string; message: string }>> {
  const { data } = await apiClient.post<ApiEnvelope<{ restaurant_id: number; status: string; message: string }>>(
    '/api/v1/onboarding/submit'
  )
  return data
}

export async function getPresignedUrl(params: {
  file_name: string
  content_type: string
  document_type: DocumentType
}): Promise<ApiEnvelope<PresignedData>> {
  const { data } = await apiClient.post<ApiEnvelope<PresignedData>>('/api/v1/uploads/presigned', params)
  return data
}

export async function confirmUpload(params: {
  storage_key: string
  file_name: string
  file_size: number
  mime_type: string
  document_type: DocumentType
}): Promise<ApiEnvelope<ConfirmUploadData>> {
  const { data } = await apiClient.post<ApiEnvelope<ConfirmUploadData>>('/api/v1/uploads/confirm', params)
  return data
}
