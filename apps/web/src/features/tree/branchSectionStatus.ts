import type {
  BranchSectionStatus,
  BranchStatusSignals,
  ProjectTree,
  TaskStatus,
} from '../../types/index.js';

export function getBranchSectionStatus(
  branchId: string,
  branches: ProjectTree['branches'],
  signals: BranchStatusSignals = {},
): BranchSectionStatus {
  const branch = branches.find((candidate) => candidate.id === branchId);
  if (!branch) return 'pending';
  if (signals.merged) return 'completed';

  const descendants = branches.filter((candidate) => candidate.parentId === branchId);
  const statuses: TaskStatus[] = [
    ...branch.tasks.map((task) => task.status),
    ...descendants.flatMap((child) => getBranchTaskStatuses(child.id, branches)),
  ];

  if (signals.openPullRequest || statuses.some(isActive)) return 'active';
  if (statuses.length && statuses.every((status) => status === 'completed')) return 'completed';
  return 'pending';
}

function getBranchTaskStatuses(branchId: string, branches: ProjectTree['branches']): TaskStatus[] {
  const branch = branches.find((candidate) => candidate.id === branchId);
  if (!branch) return [];
  return [
    ...branch.tasks.map((task) => task.status),
    ...branches
      .filter((candidate) => candidate.parentId === branchId)
      .flatMap((child) => getBranchTaskStatuses(child.id, branches)),
  ];
}

function isActive(status: TaskStatus) {
  return status === 'working' || status === 'in_review';
}
