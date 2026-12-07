export const countMessages = {
  branchCount: (count: number) => `${count} ${count === 1 ? 'rama' : 'ramas'}`,
  branchTaskCount: (branches: number, tasks: number) =>
    `${branches} ${branches === 1 ? 'subrama' : 'subramas'} · ${tasks} ${tasks === 1 ? 'tarea' : 'tareas'}`,
} as const;
