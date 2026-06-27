export const LANDING_URL = import.meta.env.VITE_LANDING_URL ?? 'https://tabiapp.tech'

export const RESTAURANT_DASHBOARD_URL =
  import.meta.env.VITE_RESTAURANT_DASHBOARD_URL ?? 'https://restaurante.tabiapp.tech/dashboard'

export const RESTAURANT_TYPES = [
  { value: 'casual', label: 'Casual' },
  { value: 'fine_dining', label: 'Fine Dining' },
  { value: 'fast_casual', label: 'Fast Casual' },
  { value: 'cafe', label: 'Café' },
  { value: 'bar', label: 'Bar' },
  { value: 'food_truck', label: 'Food Truck' },
  { value: 'other', label: 'Otro' },
] as const

export const CUISINE_TYPES = [
  'Italiana', 'Colombiana', 'Mexicana', 'Japonesa', 'Mediterránea',
  'Americana', 'Francesa', 'Peruana', 'China', 'Española',
  'Árabe', 'India', 'Fusión', 'Otro',
]

export const SERVICES = [
  { value: 'parking', label: 'Parqueadero', icon: 'ParkingSquare' },
  { value: 'wifi', label: 'WiFi', icon: 'Wifi' },
  { value: 'terrace', label: 'Terraza', icon: 'TreePine' },
  { value: 'private_room', label: 'Salón privado', icon: 'DoorOpen' },
  { value: 'accessibility', label: 'Accesibilidad', icon: 'Accessibility' },
  { value: 'live_music', label: 'Música en vivo', icon: 'Music' },
  { value: 'catering', label: 'Catering', icon: 'UtensilsCrossed' },
  { value: 'delivery', label: 'Domicilio', icon: 'Bike' },
  { value: 'takeaway', label: 'Para llevar', icon: 'ShoppingBag' },
]

export const RESERVATION_TYPES = [
  { value: 'online', label: 'Online' },
  { value: 'phone', label: 'Teléfono' },
  { value: 'walk_in', label: 'Walk-in' },
  { value: 'third_party', label: 'Terceros' },
] as const

export const COUNTRIES = [
  'Colombia', 'México', 'Argentina', 'Chile', 'Perú', 'Ecuador',
  'Venezuela', 'Bolivia', 'Paraguay', 'Uruguay', 'Brasil', 'Otro',
]

export const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 'Gratis',
    priceMonthly: 0,
    priceAnnual: 0,
    badge: null,
    features: [
      'Hasta 50 reservas/mes',
      'Panel básico',
      'Soporte email',
    ],
    cta: 'Comenzar gratis',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$49/mes',
    priceMonthly: 49,
    priceAnnual: 39,
    badge: 'Más popular',
    features: [
      'Reservas ilimitadas',
      'Analytics completos',
      'Widget embebible',
      'Soporte prioritario',
    ],
    cta: 'Elegir Pro',
  },
  {
    id: 'elite',
    name: 'Elite',
    price: '$99/mes',
    priceMonthly: 99,
    priceAnnual: 79,
    badge: null,
    features: [
      'Todo en Pro',
      'Multi-sucursal',
      'API access',
      'Gerente de cuenta',
    ],
    cta: 'Elegir Elite',
  },
] as const

export const STEP_LABELS = [
  'Bienvenido',
  'Tu restaurante',
  'Ubicación',
  'Contacto',
  'Operaciones',
  'Características',
  'Imágenes',
  'Plan',
  'Revisión',
  'Listo',
]

export const TIME_OPTIONS: string[] = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2).toString().padStart(2, '0')
  const m = i % 2 === 0 ? '00' : '30'
  return `${h}:${m}`
})

export const RESERVATION_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  RESERVATION_TYPES.map(item => [item.value, item.label])
)
