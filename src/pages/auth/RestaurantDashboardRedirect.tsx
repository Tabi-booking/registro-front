import { useEffect } from 'react'
import { RESTAURANT_DASHBOARD_URL } from '../../lib/constants'

export function RestaurantDashboardRedirect() {
  useEffect(() => {
    window.location.replace(RESTAURANT_DASHBOARD_URL)
  }, [])

  return null
}
