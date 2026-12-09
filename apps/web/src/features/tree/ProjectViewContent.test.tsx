import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree } from '@branchatlas/shared';
import type { ProjectViewContentProps } from '../../types/index.js';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

const project: Project = {
  id: 'project-id',
  name: 'Atlas',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const rootId = 'root-branch-id';
const tree: ProjectTree = {
  project,
  branches: [
    {
      id: rootId,
      projectId: project.id,
      parentId: null,
      name: 'Lanzamiento',
      description: 'Preparar salida',
      createdAt: project.createdAt,
      tasks: [],
    },
    {
      id: 'child-branch-id',
      projectId: project.id,
      parentId: rootId,
      name: 'Materiales',
      description: '',
      createdAt: project.createdAt,
      tasks: [],
    },
  ],
};

function props(overrides: Partial<ProjectViewContentProps> = {}): ProjectViewContentProps {
  return {
    tree,
    busy: false,
    collapsedBranchIds: new Set(),
    onToggleBranch: vi.fn(),
    onCreateChildBranch: vi.fn(),
    onCreateTask: vi.fn(),
    onOpenBranch: vi.fn(),
    onUpdateTaskStatus: vi.fn(),
    ...overrides,
  };
}

describe('project view selection', () => {
  it('highlights a focused branch with its ancestors and descendants', () => {
    window.history.replaceState({}, '', '/?vista=arbol');
    const child = tree.branches[1]!;
    const descendant = {
      ...child,
      id: 'grandchild-branch-id',
      parentId: child.id,
      name: 'Lanzamiento web',
    };
    const unrelated = { ...tree.branches[0]!, id: 'unrelated-branch-id', name: 'Operaciones' };
    render(
      <ProjectViewContent
        {...props({
          tree: { ...tree, branches: [...tree.branches, descendant, unrelated] },
          focusBranchId: child.id,
        })}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Colapsar Materiales' }).closest('.branch-node'),
    ).not.toHaveClass('branch-node-dimmed');
    expect(
      screen.getByRole('button', { name: 'Colapsar Lanzamiento web' }).closest('.branch-node'),
    ).not.toHaveClass('branch-node-dimmed');
    expect(screen.getByRole('button', { name: 'Operaciones' }).closest('.branch-node')).toHaveClass(
      'branch-node-dimmed',
    );
  });

  it('filters branches by title and branch kind while keeping matching descendants reachable', async () => {
    window.history.replaceState({}, '', '/?vista=arbol');
    render(<ProjectViewContent {...props({ query: 'material', branchFilter: 'child' })} />);
    expect(screen.getByRole('button', { name: 'Colapsar Lanzamiento' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Colapsar Materiales' })).toBeInTheDocument();
    expect(screen.queryByText('Preparar salida')).not.toBeInTheDocument();
  });

  it('switches between hierarchy, objective groups, and status while updating the URL', async () => {
    window.history.replaceState({}, '', '/?vista=arbol');
    const user = userEvent.setup();
    render(
      <>
        <ProjectViewSelector branchCount={2} />
        <ProjectViewContent {...props()} />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Árbol' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Colapsar Lanzamiento' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Por objetivo' }));
    expect(window.location.search).toBe('?vista=objetivo');
    expect(screen.getByRole('heading', { name: /Con objetivo/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Sin objetivo/ })).toBeInTheDocument();
    expect(screen.getByText('Preparar salida')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Por estado' }));
    expect(window.location.search).toBe('?vista=estado');
    expect(screen.getByRole('button', { name: /Pendientes/ })).toBeInTheDocument();
  });

  it('shows a useful action for an empty branch in the objective view', async () => {
    window.history.replaceState({}, '', '/?vista=objetivo');
    const user = userEvent.setup();
    const onCreateTask = vi.fn();
    render(
      <>
        <ProjectViewSelector branchCount={1} />
        <ProjectViewContent
          {...props({
            tree: { ...tree, branches: [tree.branches[0]!] },
            onCreateTask,
          })}
        />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Añadir una tarea' }));
    expect(onCreateTask).toHaveBeenCalledWith(rootId, expect.any(HTMLElement));
  });
});
