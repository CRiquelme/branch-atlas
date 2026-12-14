import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree } from '@branchatlas/shared';
import type { ProjectTreeViewProps, ProjectViewContentProps } from '../../types/index.js';
import { ProjectTreeView } from './ProjectTreeView.js';
import { ProjectViewContent } from './ProjectViewContent.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/?vista=arbol');
});

const project: Project = { id: 'project-id', name: 'Atlas', createdAt: '2026-01-01T00:00:00.000Z' };
const branches: ProjectTree['branches'] = [
  {
    id: 'root',
    projectId: project.id,
    parentId: null,
    branchKind: 'main',
    name: 'Producto',
    description: '',
    createdAt: project.createdAt,
    tasks: [],
  },
  {
    id: 'child',
    projectId: project.id,
    parentId: 'root',
    branchKind: 'secondary',
    name: 'Diseño',
    description: '',
    createdAt: project.createdAt,
    tasks: [],
  },
  {
    id: 'grandchild',
    projectId: project.id,
    parentId: 'child',
    branchKind: 'secondary',
    name: 'Diseño visual',
    description: '',
    createdAt: project.createdAt,
    tasks: [],
  },
  {
    id: 'other',
    projectId: project.id,
    parentId: null,
    branchKind: 'main',
    name: 'Operaciones',
    description: '',
    createdAt: project.createdAt,
    tasks: [],
  },
];
const tree: ProjectTree = { project, branches };

function contentProps(overrides: Partial<ProjectViewContentProps> = {}): ProjectViewContentProps {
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

function viewProps(overrides: Partial<ProjectTreeViewProps> = {}): ProjectTreeViewProps {
  return {
    tree: null,
    loading: false,
    initialLoadError: false,
    error: '',
    busy: false,
    collapsedBranchIds: new Set(),
    selectedNode: null,
    onSelectNode: vi.fn(),
    onToggleBranch: vi.fn(),
    onCreateRootBranch: vi.fn(),
    onCreateProject: vi.fn(),
    onCreateChildBranch: vi.fn(),
    onCreateTask: vi.fn(),
    onOpenBranch: vi.fn(),
    onOpenTask: vi.fn(),
    onUpdateTaskStatus: vi.fn(),
    onRetry: vi.fn(),
    onDismissError: vi.fn(),
    ...overrides,
  };
}

describe('roadmap exploration controls', () => {
  it('filters descendants while keeping their ancestors visible', () => {
    render(<ProjectViewContent {...contentProps({ query: 'visual', branchFilter: 'child' })} />);
    expect(screen.getByRole('button', { name: 'Colapsar Producto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Colapsar Diseño' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Colapsar Diseño visual' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Operaciones' })).not.toBeInTheDocument();
  });

  it('filters by title and shows an empty state when nothing matches', () => {
    render(<ProjectViewContent {...contentProps({ query: 'descripcion' })} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'No hay ramas que coincidan con la búsqueda.',
    );
  });

  it('attenuates branches outside the selected lineage', () => {
    render(<ProjectViewContent {...contentProps({ focusBranchId: 'child' })} />);
    expect(
      screen.getByRole('button', { name: 'Colapsar Producto' }).closest('.branch-node'),
    ).not.toHaveClass('branch-node-dimmed');
    expect(screen.getByRole('button', { name: 'Operaciones' }).closest('.branch-node')).toHaveClass(
      'branch-node-dimmed',
    );
  });

  it('focuses search by shortcut and toggles density and all branches', async () => {
    const user = userEvent.setup();
    const onToggleBranch = vi.fn();
    render(<ProjectTreeView {...viewProps({ tree, onToggleBranch })} />);
    const search = screen.getByRole('searchbox', { name: 'Buscar ramas' });
    await user.keyboard('{Control>}f{/Control}');
    expect(search).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Densidad compacta' }));
    expect(screen.getByRole('button', { name: 'Densidad cómoda' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Colapsar / expandir todo' }));
    expect(onToggleBranch).toHaveBeenCalledWith('root');
  });
});
