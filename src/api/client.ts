import axios from 'axios'
import { RESTAURANT_DASHBOARD_URL } from '../lib/constants'

const PROD_API_URL = 'https://api.registro.tabiapp.tech'

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? '' : PROD_API_URL)

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

function getRestaurantIdFromStorage(): number | null {
  const raw = localStorage.getItem('onboarding-storage')
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    const id = parsed?.state?.restaurantId
    return typeof id === 'number' ? id : null
  } catch {
    return null
  }
}

apiClient.interceptors.request.use((config) => {
  let hasAuth = false
  const raw = localStorage.getItem('auth-storage')
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      const token = parsed?.state?.accessToken
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        hasAuth = true
      }
    } catch {
      // ignore
    }
  }

  if (!hasAuth) {
    const restaurantId = getRestaurantIdFromStorage()
    if (restaurantId) {
      config.headers['X-Restaurant-Id'] = String(restaurantId)
    }
  }

  return config
})

let isRefreshing = false
let failedQueue: Array<{ resolve: (value: string) => void; reject: (reason?: unknown) => void }> = []

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token!)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  res => res,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      const raw = localStorage.getItem('auth-storage')
      const parsed = raw ? JSON.parse(raw) : null
      const refreshToken = parsed?.state?.refreshToken

      if (!refreshToken) {
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return apiClient(originalRequest)
        })
      }
      originalRequest._retry = true
      isRefreshing = true

      try {
        const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
          refresh_token: refreshToken,
        })
        const newAccessToken = data.data?.access_token
        const newRefreshToken = data.data?.refresh_token
        if (!newAccessToken) throw new Error('No new token')

        if (parsed?.state) {
          parsed.state.accessToken = newAccessToken
          if (newRefreshToken) {
            parsed.state.refreshToken = newRefreshToken
          }
          localStorage.setItem('auth-storage', JSON.stringify(parsed))
        }

        processQueue(null, newAccessToken)
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return apiClient(originalRequest)
      } catch (err) {
        processQueue(err, null)
        localStorage.removeItem('auth-storage')
        window.location.href = RESTAURANT_DASHBOARD_URL
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient
