import { stateMessages } from './state-messages.js';

export const treeMessages = {
  selectBranch: (name: string) => `Seleccionar rama ${name}`,
  selectTask: (name: string) => `Seleccionar tarea ${name}`,
  inspector: 'Inspector',
  inspectorEmpty: 'Selecciona una rama o tarea para ver su detalle.',
  inspectorBranch: 'Rama seleccionada',
  inspectorTask: 'Tarea seleccionada',
  dependsOn: 'Depende de',
  noDependencies: 'Sin dependencias',
  openDetails: 'Abrir detalle',
  branchTypeRoot: 'Principal',
  branchTypeChild: 'Secundaria',
  branchType: 'Tipo de rama',
  branchHierarchy: 'Jerarquía',
  ...stateMessages,
} as const;
