import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree, Task } from '@branchatlas/shared';
import type { ProjectTreeViewProps } from '../../types/index.js';
import { ProjectTreeView } from './ProjectTreeView.js';

afterEach(cleanup);

const projectId = crypto.randomUUID();
const branchId = crypto.randomUUID();
const taskId = crypto.randomUUID();

const project: Project = {
  id: projectId,
  name: 'Atlas',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const task: Task = {
  id: taskId,
  branchId,
  title: 'Revisar alcance',
  status: 'pending',
  profile: 'impl',
  provider: 'auto',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const tree: ProjectTree = {
  project,
  branches: [
    {
      id: branchId,
      projectId: project.id,
      parentId: null,
      name: 'Diseño',
      description: 'Diseñar componentes',
      createdAt: '2026-01-01T00:00:00.000Z',
      tasks: [],
    },
  ],
};
function props(overrides: Partial<ProjectTreeViewProps> = {}): ProjectTreeViewProps {
  return {
    tree: null,
    loading: false,
    initialLoadError: false,
    error: '',
    busy: false,
    collapsedBranchIds: new Set(),
    onToggleBranch: vi.fn(),
    onCreateRootBranch: vi.fn(),
    onCreateProject: vi.fn(),
    onCreateChildBranch: vi.fn(),
    onCreateTask: vi.fn(),
    onOpenBranch: vi.fn(),
    onUpdateTaskStatus: vi.fn(),
    onRetry: vi.fn(),
    onDismissError: vi.fn(),
    ...overrides,
  };
}

describe('ProjectTreeView states', () => {
  it('shows the loading state with a status announcement', () => {
    render(<ProjectTreeView {...props({ loading: true })} />);
    expect(screen.getByRole('status', { name: 'Cargando proyectos…' })).toBeInTheDocument();
  });

  it('shows a retry action after an initial load error', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ProjectTreeView {...props({ initialLoadError: true, onRetry })} />);
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('shows project creation when no project is selected', async () => {
    const user = userEvent.setup();
    const onCreateProject = vi.fn();
    render(<ProjectTreeView {...props({ onCreateProject })} />);
    await user.click(screen.getByRole('button', { name: 'Crear proyecto' }));
    expect(onCreateProject).toHaveBeenCalledWith(expect.any(HTMLElement));
  });

  it('renders the selected project and exposes branch creation when its tree is empty', async () => {
    const user = userEvent.setup();
    const onCreateRootBranch = vi.fn();
    render(<ProjectTreeView {...props({ tree: { project, branches: [] }, onCreateRootBranch })} />);
    expect(screen.getByRole('heading', { name: 'Atlas' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Crear primera rama' }));
    expect(onCreateRootBranch).toHaveBeenCalledWith(expect.any(HTMLElement));
  });

  it('supports the search shortcut, density toggle, and collapse-all control', async () => {
    const user = userEvent.setup();
    const onToggleBranch = vi.fn();
    render(<ProjectTreeView {...props({ tree, onToggleBranch })} />);
    const search = screen.getByRole('searchbox', { name: 'Buscar ramas' });
    await user.keyboard('{Control>}f{/Control}');
    expect(search).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Densidad compacta' }));
    expect(screen.getByRole('button', { name: 'Densidad cómoda' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Colapsar / expandir todo' }));
    expect(onToggleBranch).toHaveBeenCalledWith(branchId);
  });

  it('applies branch filtering and focus controls to the visible tree', async () => {
    const user = userEvent.setup();
    const child = { ...tree.branches[0]!, id: 'child', parentId: branchId, name: 'Diseño visual' };
    const unrelated = { ...tree.branches[0]!, id: 'other', name: 'Operaciones' };
    render(
      <ProjectTreeView
        {...props({ tree: { ...tree, branches: [...tree.branches, child, unrelated] } })}
      />,
    );
    await user.selectOptions(screen.getByRole('combobox', { name: 'Tipo de rama' }), 'child');
    expect(screen.getByRole('button', { name: 'Colapsar Diseño visual' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Colapsar Diseño' })).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Tipo de rama' }), 'all');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Enfocar rama y linaje' }),
      'child',
    );
    expect(screen.getByRole('button', { name: 'Operaciones' }).closest('.branch-node')).toHaveClass(
      'branch-node-dimmed',
    );
    expect(
      screen.getByRole('button', { name: 'Colapsar Diseño visual' }).closest('.branch-node'),
    ).not.toHaveClass('branch-node-dimmed');
  });
});

describe('loaded tree interactions', () => {
  it('renders a loaded branch and lets the user update a task status', async () => {
    const user = userEvent.setup();
    const onUpdateTaskStatus = vi.fn();
    const loadedTree: ProjectTree = {
      ...tree,
      branches: [{ ...tree.branches[0]!, tasks: [task] }],
    };
    render(<ProjectTreeView {...props({ tree: loadedTree, onUpdateTaskStatus })} />);
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Estado de Revisar alcance' }),
      'working',
    );
    expect(onUpdateTaskStatus).toHaveBeenCalledWith(taskId, 'working');
  });

  it('opens a branch from its name', async () => {
    const user = userEvent.setup();
    const onOpenBranch = vi.fn();
    render(<ProjectTreeView {...props({ tree, onOpenBranch })} />);
    await user.click(screen.getByRole('button', { name: 'Diseño' }));
    expect(onOpenBranch).toHaveBeenCalledWith(branchId);
  });
});

describe('tree error state', () => {
  it('announces and dismisses an action error while keeping the current state visible', async () => {
    const user = userEvent.setup();
    const onDismissError = vi.fn();
    render(
      <ProjectTreeView
        {...props({
          error: 'No se pudo guardar.',
          onDismissError,
          tree: { project, branches: [] },
        })}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Atlas' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar error' }));
    expect(onDismissError).toHaveBeenCalledOnce();
  });
});
