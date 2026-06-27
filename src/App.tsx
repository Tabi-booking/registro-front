import { Navigate, Route, Routes } from 'react-router-dom'
import { RestaurantDashboardRedirect } from './pages/auth/RestaurantDashboardRedirect'
import { OnboardingPage } from './pages/onboarding/OnboardingPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/registro" replace />} />
      <Route path="/registro" element={<OnboardingPage />} />
      <Route path="/login" element={<RestaurantDashboardRedirect />} />
      <Route path="/onboarding" element={<Navigate to="/registro" replace />} />
      <Route path="/register" element={<Navigate to="/registro" replace />} />
      <Route path="/vendedor/registro" element={<Navigate to="/registro" replace />} />
      <Route path="*" element={<Navigate to="/registro" replace />} />
    </Routes>
  )
}
