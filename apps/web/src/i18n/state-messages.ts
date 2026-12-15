export const stateMessages = {
  taskStatuses: {
    pending: 'Pendiente',
    working: 'Trabajando',
    blocked: 'Bloqueado',
    in_review: 'En revisión',
    completed: 'Completado',
    discarded: 'Descartado',
  },
  branchKinds: {
    main: 'Principal',
    secondary: 'Secundaria',
    experimental: 'Experimental',
    discarded: 'Descartada',
  },
  branchKind: 'Tipo de rama',
  dataStates: { loading: 'Cargando', empty: 'Vacío', error: 'Error', ready: 'Listo' },
} as const;
