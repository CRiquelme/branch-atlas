export function calculateObjectiveProgress(tasks: readonly { completed: boolean }[]) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}
