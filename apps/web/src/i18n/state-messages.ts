export const stateMessages = {
  taskStatuses: {
    pending: 'Pendiente',
    working: 'En curso',
    blocked: 'Bloqueada',
    in_review: 'En revisión',
    completed: 'Completada',
    discarded: 'Descartada',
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
