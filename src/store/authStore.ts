import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as authApi from '../api/auth'
import type { User } from '../api/types'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  registerOwner: (restaurantId: number, email: string, password: string, full_name: string) => Promise<void>
  logout: () => Promise<void>
  refreshAccessToken: () => Promise<void>
  setTokens: (accessToken: string, refreshToken: string) => void
}

function persistTokens(accessToken: string, refreshToken: string) {
  const raw = localStorage.getItem('auth-storage')
  const parsed = raw ? JSON.parse(raw) : { state: {}, version: 0 }
  parsed.state = {
    ...parsed.state,
    accessToken,
    refreshToken,
  }
  localStorage.setItem('auth-storage', JSON.stringify(parsed))
}

async function establishSession(email: string, password: string) {
  const tokenRes = await authApi.login(email, password)
  const { access_token, refresh_token } = tokenRes.data
  persistTokens(access_token, refresh_token)
  const meRes = await authApi.getMe(access_token)
  return {
    user: meRes.data,
    accessToken: access_token,
    refreshToken: refresh_token,
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const session = await establishSession(email, password)
          set({
            ...session,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      registerOwner: async (restaurantId, email, password, full_name) => {
        set({ isLoading: true })
        try {
          await authApi.register(restaurantId, email, password, full_name)
          const session = await establishSession(email, password)
          set({
            ...session,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logout: async () => {
        const { refreshToken } = get()
        try {
          if (refreshToken) {
            await authApi.logout(refreshToken)
          }
        } catch {
          // ignore logout errors
        } finally {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
          })
        }
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) return
        try {
          const res = await authApi.refreshToken(refreshToken)
          set({
            accessToken: res.data.access_token,
            refreshToken: res.data.refresh_token,
          })
        } catch {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
          })
        }
      },

      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
