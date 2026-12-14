export const projectViews = {
  status: 'Por estado',
  tree: 'Árbol',
  goal: 'Por objetivo',
  canvas: 'Lienzo',
} as const;

export const viewHelp = {
  status: 'Ramas agrupadas según el estado de sus tareas.',
  tree: 'Sigue las ramas y subramas para explorar cómo se conecta el trabajo.',
  goal: 'Agrupa las ramas según tengan una descripción de su alcance o no.',
  canvas: 'Explora tareas por tipo de rama y estado; las líneas muestran dependencias.',
} as const;

export const canvasMessages = {
  canvasLaneTypes: { primary: 'Principal', secondary: 'Secundaria' },
  canvasBranch: 'Rama',
  canvasTask: 'Tarea',
  canvasBoardLabel: 'Tablero de tareas por estado y tipo de rama',
} as const;
