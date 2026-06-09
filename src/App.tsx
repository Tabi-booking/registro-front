import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './pages/auth/LoginPage'
import { OnboardingPage } from './pages/onboarding/OnboardingPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/registro" replace />} />
      <Route path="/registro" element={<OnboardingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/onboarding" element={<Navigate to="/registro" replace />} />
      <Route path="/register" element={<Navigate to="/registro" replace />} />
      <Route path="/vendedor/registro" element={<Navigate to="/registro" replace />} />
      <Route path="*" element={<Navigate to="/registro" replace />} />
    </Routes>
  )
}
