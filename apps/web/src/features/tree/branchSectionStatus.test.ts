import { describe, expect, it } from 'vitest';
import type { ProjectTree, TaskStatus } from '../../types/index.js';
import { getBranchSectionStatus } from './branchSectionStatus.js';

const treeFor = (statuses: TaskStatus[]): ProjectTree['branches'] => [
  {
    id: 'root',
    projectId: 'project',
    parentId: null,
    branchKind: 'main',
    name: 'Rama',
    description: 'Alcance',
    createdAt: '2026-01-01T00:00:00.000Z',
    tasks: statuses.map((status, index) => ({
      id: `task-${index}`,
      branchId: 'root',
      title: `Tarea ${index}`,
      status,
      profile: 'impl',
      provider: 'auto',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    })),
  },
];

describe('getBranchSectionStatus', () => {
  it('returns active for work in progress', () => {
    expect(getBranchSectionStatus('root', treeFor(['working']))).toBe('active');
  });

  it('returns active while a task is in review or a PR is open', () => {
    expect(getBranchSectionStatus('root', treeFor(['in_review']))).toBe('active');
    expect(getBranchSectionStatus('root', treeFor(['pending']), { openPullRequest: true })).toBe(
      'active',
    );
  });

  it('returns completed when all tasks are completed or the branch is merged', () => {
    expect(getBranchSectionStatus('root', treeFor(['completed', 'completed']))).toBe('completed');
    expect(getBranchSectionStatus('root', treeFor(['working']), { merged: true })).toBe(
      'completed',
    );
  });

  it('returns pending for empty branches and any remaining task state', () => {
    expect(getBranchSectionStatus('root', treeFor([]))).toBe('pending');
    expect(getBranchSectionStatus('root', treeFor(['pending', 'blocked']))).toBe('pending');
  });

  it('includes tasks from child branches in the parent status', () => {
    const branches = treeFor([]);
    branches.push({
      ...branches[0]!,
      id: 'child',
      parentId: 'root',
      branchKind: 'secondary',
      tasks: treeFor(['working'])[0]!.tasks.map((task) => ({ ...task, branchId: 'child' })),
    });
    expect(getBranchSectionStatus('root', branches)).toBe('active');
  });
});
