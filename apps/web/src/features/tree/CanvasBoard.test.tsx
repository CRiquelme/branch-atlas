import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree, Task } from '@branchatlas/shared';
import type { ProjectViewContentProps } from '../../types/index.js';
import { CanvasBoard } from './CanvasBoard.js';

afterEach(cleanup);

const project: Project = { id: 'project-id', name: 'Atlas', createdAt: '2026-01-01T00:00:00.000Z' };
const rootId = 'root-branch-id';
const childId = 'child-branch-id';
const baseTask: Task = {
  id: 'task-blocked-id',
  branchId: rootId,
  title: 'Validar migración',
  description: 'Esperar la revisión del esquema.',
  status: 'blocked',
  roadmapTaskKey: 'ROADMAP-1',
  dependencies: ['ROADMAP-2'],
  profile: 'impl',
  provider: 'auto',
  createdAt: project.createdAt,
  updatedAt: project.createdAt,
};
const dependencyTask: Task = {
  ...baseTask,
  id: 'task-working-id',
  branchId: childId,
  title: 'Preparar esquema',
  status: 'working',
  roadmapTaskKey: 'ROADMAP-2',
  dependencies: [],
};
const tree: ProjectTree = {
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
      tasks: [baseTask],
    },
    {
      id: childId,
      projectId: project.id,
      parentId: rootId,
      branchKind: 'secondary',
      name: 'Materiales',
      description: '',
      createdAt: project.createdAt,
      tasks: [dependencyTask],
    },
  ],
};

function props(onOpenBranch: ProjectViewContentProps['onOpenBranch']): ProjectViewContentProps {
  return {
    tree,
    busy: false,
    collapsedBranchIds: new Set(),
    selectedNode: null,
    onSelectNode: vi.fn(),
    onToggleBranch: vi.fn(),
    onCreateChildBranch: vi.fn(),
    onCreateTask: vi.fn(),
    onOpenBranch,
    onOpenTask: vi.fn(),
    onUpdateTaskStatus: vi.fn(),
  };
}

describe('canvas board', () => {
  it('groups branch and task cards into lanes and status columns', () => {
    render(<CanvasBoard {...props(vi.fn())} />);
    const board = screen.getByRole('region', {
      name: 'Tablero de tareas por estado y tipo de rama',
    });
    expect(within(board).getByRole('heading', { name: 'Principal' })).toBeInTheDocument();
    expect(within(board).getByRole('heading', { name: 'Secundaria' })).toBeInTheDocument();
    expect(
      within(board).getByRole('button', { name: 'Tarea: Validar migración. Bloqueada' }),
    ).toHaveAttribute('data-blocked', 'true');
    expect(
      within(board).getByRole('button', { name: 'Tarea: Preparar esquema. En curso' }),
    ).toBeInTheDocument();
  });

  it('draws blocked dependencies with a dashed connector and opens the existing branch inspector', async () => {
    const user = userEvent.setup();
    const onOpenBranch = vi.fn();
    render(<CanvasBoard {...props(onOpenBranch)} />);
    const board = screen.getByRole('region', {
      name: 'Tablero de tareas por estado y tipo de rama',
    });
    const blockedCard = within(board).getByRole('button', {
      name: 'Tarea: Validar migración. Bloqueada',
    });
    const blockedLink = board.querySelector('.canvas-board-link-blocked');
    expect(blockedLink).toBeInTheDocument();
    expect(blockedLink).toHaveAttribute('d', expect.stringContaining(' C '));
    await user.click(blockedCard);
    expect(onOpenBranch).toHaveBeenCalledWith(rootId);
    expect(blockedCard).toHaveAttribute('aria-pressed', 'true');

    const branchCard = within(board).getByRole('button', { name: 'Rama: Lanzamiento. Bloqueada' });
    await user.click(branchCard);
    expect(onOpenBranch).toHaveBeenLastCalledWith(rootId);
    expect(branchCard).toHaveAttribute('aria-pressed', 'true');
  });
});
