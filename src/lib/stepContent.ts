export interface StepContent {
  phase: string
  tip: string
}

export const STEP_CONTENT: Record<number, StepContent> = {
  1: {
    phase: 'Identidad',
    tip: 'Usa el nombre comercial que tus clientes reconocen, no solo la razón social.',
  },
  2: {
    phase: 'Ubicación',
    tip: 'Pega el enlace de Google Maps de tu restaurante para que los comensales te encuentren fácil.',
  },
  3: {
    phase: 'Contacto',
    tip: 'Tras el contacto crearás tu contraseña. Los pasos 4–7 son opcionales.',
  },
  4: {
    phase: 'Operaciones',
    tip: 'Los horarios ayudan a gestionar reservas y reducir mesas vacías.',
  },
  5: {
    phase: 'Propuesta',
    tip: 'Describe bien tu cocina y servicios para atraer al comensal ideal.',
  },
  6: {
    phase: 'Marca',
    tip: 'Un logo y buenas fotos aumentan la confianza al reservar.',
  },
  7: {
    phase: 'Plan',
    tip: 'Puedes empezar gratis y cambiar de plan cuando lo necesites.',
  },
  8: {
    phase: 'Acceso',
    tip: 'Crea una contraseña segura. Después continuarás con horarios, fotos y plan.',
  },
  9: {
    phase: 'Revisión',
    tip: 'Revisa cada sección antes de enviar. Podrás editar cualquier dato.',
  },
}
