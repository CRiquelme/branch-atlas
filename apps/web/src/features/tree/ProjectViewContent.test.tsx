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

function treeWithTask(): ProjectTree {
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
function props(overrides: Partial<ProjectViewContentProps> = {}): ProjectViewContentProps {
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

describe('project view selection', () => {
  it('shows hierarchy and switches to objective view with URL', async () => {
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
    expect(window.location.search).toBe('?vista=objetivo&propuesta=instrumento');
    expect(screen.getByRole('heading', { name: /Con objetivo/ })).toBeInTheDocument();
    expect(screen.getByText('Preparar salida')).toBeInTheDocument();
  });

  it('switches to status view from objective', async () => {
    window.history.replaceState({}, '', '/?vista=objetivo');
    const user = userEvent.setup();
    render(
      <>
        <ProjectViewSelector branchCount={2} />
        <ProjectViewContent {...props()} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Por estado' }));
    expect(window.location.search).toBe('?vista=estado&propuesta=instrumento');
    expect(screen.getByRole('button', { name: /Pendientes/ })).toBeInTheDocument();
  });

  it('updates the proposal query when the canvas tab is selected', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ProjectViewSelector branchCount={2} />
        <ProjectViewContent {...props()} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Lienzo' }));
    expect(window.location.search).toBe('?vista=lienzo&propuesta=lienzo');
    expect(
      screen.getByRole('region', { name: 'Tablero de tareas por estado y tipo de rama' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Árbol' }));
    expect(window.location.search).toBe('?vista=arbol&propuesta=instrumento');
    expect(screen.getByRole('button', { name: 'Árbol' })).toHaveAttribute('aria-pressed', 'true');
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

  it('selects a branch and a task in the tree view', async () => {
    window.history.replaceState({}, '', '/?vista=arbol');
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    render(<ProjectViewContent {...props({ onSelectNode, tree: treeWithTask() })} />);

    await user.click(screen.getByRole('button', { name: 'Lanzamiento' }));
    await user.click(screen.getByRole('button', { name: 'Seleccionar tarea Definir alcance' }));
    expect(onSelectNode).toHaveBeenCalledWith({ kind: 'branch', id: rootId });
    expect(onSelectNode).toHaveBeenCalledWith({ kind: 'task', id: 'task-1' });
  });
});

it('defaults to the status view when no view is selected in the URL', () => {
  render(
    <>
      <ProjectViewSelector branchCount={2} />
      <ProjectViewContent {...props()} />
    </>,
  );

  expect(screen.getByRole('button', { name: 'Por estado' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.getByRole('button', { name: /Pendientes/ })).toBeInTheDocument();
});
