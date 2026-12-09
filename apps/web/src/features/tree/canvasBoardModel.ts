import { TaskStatusSchema } from '@branchatlas/shared';
import type {
  CanvasBoardBranch,
  CanvasBoardDependency,
  CanvasBoardItem,
  ProjectTree,
  TaskStatus,
} from '../../types/index.js';

const statusOrder: Record<TaskStatus, number> = {
  blocked: 0,
  working: 1,
  pending: 2,
  in_review: 3,
  completed: 4,
  discarded: 5,
};
export const canvasStatuses = [...TaskStatusSchema.options].sort(
  (left, right) => statusOrder[left] - statusOrder[right],
);

export function buildCanvasBoardItems(branches: ProjectTree['branches']): CanvasBoardItem[] {
  return branches.flatMap((branch) => {
    const branchItem: CanvasBoardItem = {
      kind: 'branch',
      id: `branch:${branch.id}`,
      branch,
      status: getCanvasBranchStatus(branches, branch),
    };
    const taskItems: CanvasBoardItem[] = branch.tasks.map((task) => ({
      kind: 'task',
      id: `task:${task.id}`,
      branch,
      task,
      status: task.status,
    }));
    return [branchItem, ...taskItems];
  });
}

export function getCanvasLane(branch: CanvasBoardBranch) {
  return branch.parentId ? 'secondary' : 'primary';
}

export function buildCanvasDependencies(items: CanvasBoardItem[]): CanvasBoardDependency[] {
  const tasks = items.filter(
    (item): item is Extract<CanvasBoardItem, { kind: 'task' }> => item.kind === 'task',
  );
  const byKey = new Map(
    tasks.flatMap(({ task, id }) =>
      task.roadmapTaskKey ? [[task.roadmapTaskKey, { id, task }]] : [],
    ),
  );
  return tasks.flatMap(({ task, id }) =>
    (task.dependencies ?? []).flatMap((dependency) => {
      const source = byKey.get(dependency);
      return source
        ? [
            {
              key: `${source.id}:${id}`,
              fromId: source.id,
              toId: id,
              blocked: task.status === 'blocked' || source.task.status === 'blocked',
            },
          ]
        : [];
    }),
  );
}

function getCanvasBranchStatus(
  branches: CanvasBoardBranch[],
  branch: CanvasBoardBranch,
): TaskStatus {
  const tasks = branches.flatMap((candidate) =>
    candidate.id === branch.id || hasAncestor(branches, candidate, branch.id)
      ? candidate.tasks
      : [],
  );
  const statuses = tasks.map((task) => task.status);
  if (statuses.includes('blocked')) return 'blocked';
  if (statuses.includes('working')) return 'working';
  if (statuses.includes('in_review')) return 'in_review';
  if (statuses.length > 0 && statuses.every((status) => status === 'completed')) return 'completed';
  if (statuses.length > 0 && statuses.every((status) => status === 'discarded')) return 'discarded';
  return 'pending';
}

function hasAncestor(branches: CanvasBoardBranch[], branch: CanvasBoardBranch, ancestorId: string) {
  let parentId = branch.parentId;
  while (parentId) {
    if (parentId === ancestorId) return true;
    parentId = branches.find((candidate) => candidate.id === parentId)?.parentId ?? null;
  }
  return false;
}
