import type { AxiosError } from 'axios'

interface ApiErrorBody {
  success?: false
  error?: string
  message?: string
  code?: string
  detail?: Array<{ msg?: string; loc?: (string | number)[] }>
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ApiErrorBody>
  const body = axiosError.response?.data

  if (!body) {
    return axiosError.message || fallback
  }

  if (axiosError.response?.status === 429) {
    return body.error ?? 'Demasiadas peticiones. Espera un momento e intenta de nuevo.'
  }

  if (typeof body.error === 'string' && body.error.length > 0) {
    return body.error
  }

  if (typeof body.message === 'string' && body.message.length > 0) {
    return body.message
  }

  if (Array.isArray(body.detail) && body.detail.length > 0) {
    const messages = body.detail
      .map(item => item.msg?.replace(/^Value error,\s*/i, '') ?? '')
      .filter(Boolean)

    if (messages.length > 0) {
      return messages.join('. ')
    }
  }

  return fallback
}
