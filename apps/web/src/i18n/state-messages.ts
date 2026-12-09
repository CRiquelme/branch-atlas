export const stateMessages = {
  taskStatuses: {
    pending: 'Pendiente',
    working: 'En curso',
    blocked: 'Bloqueada',
    in_review: 'En revisión',
    completed: 'Completada',
    discarded: 'Descartada',
  },
  branchKinds: { main: 'Principal', secondary: 'Secundaria' },
  dataStates: { loading: 'Cargando', empty: 'Vacío', error: 'Error', ready: 'Listo' },
} as const;
