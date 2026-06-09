import { useAuthStore } from '../store/authStore'

export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    login,
    registerOwner,
    logout,
  } = useAuthStore()

  return { user, isAuthenticated, isLoading, login, registerOwner, logout }
}
