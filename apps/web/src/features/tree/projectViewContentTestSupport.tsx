import { vi } from 'vitest';
import type { Project, ProjectTree } from '@branchatlas/shared';
import type { ProjectViewContentProps } from '../../types/index.js';

export const project: Project = {
  id: 'project-id',
  name: 'Atlas',
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const rootId = 'root-branch-id';

export const tree: ProjectTree = {
  project,
  branches: [
    {
      id: rootId,
      projectId: project.id,
      parentId: null,
      branchKind: 'main',
      name: 'Lanzamiento',
      description: 'Preparar salida',
      createdAt: project.createdAt,
      tasks: [],
    },
    {
      id: 'child-branch-id',
      projectId: project.id,
      parentId: rootId,
      branchKind: 'secondary',
      name: 'Materiales',
      description: '',
      createdAt: project.createdAt,
      tasks: [],
    },
  ],
};

export function treeWithTask(): ProjectTree {
  return {
    ...tree,
    branches: [
      {
        ...tree.branches[0]!,
        tasks: [
          {
            id: 'task-1',
            branchId: rootId,
            title: 'Definir alcance',
            status: 'pending',
            dependencies: ['001'],
            profile: 'impl',
            provider: 'auto',
            createdAt: project.createdAt,
            updatedAt: project.createdAt,
          },
        ],
      },
    ],
  };
}

export function props(overrides: Partial<ProjectViewContentProps> = {}): ProjectViewContentProps {
  return {
    tree,
    busy: false,
    collapsedBranchIds: new Set(),
    selectedNode: null,
    onSelectNode: vi.fn(),
    onToggleBranch: vi.fn(),
    onCreateChildBranch: vi.fn(),
    onCreateTask: vi.fn(),
    onOpenBranch: vi.fn(),
    onOpenTask: vi.fn(),
    onUpdateTaskStatus: vi.fn(),
    ...overrides,
  };
}
