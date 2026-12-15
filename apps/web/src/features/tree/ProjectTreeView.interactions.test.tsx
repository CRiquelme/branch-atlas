import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree, Task } from '@branchatlas/shared';
import type { ProjectTreeViewProps } from '../../types/index.js';
import { ProjectTreeView } from './ProjectTreeView.js';

afterEach(cleanup);
const projectId = crypto.randomUUID();
const branchId = crypto.randomUUID();
const taskId = crypto.randomUUID();
const project: Project = { id: projectId, name: 'Atlas', createdAt: '2026-01-01T00:00:00.000Z' };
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
      branchKind: 'main',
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

describe('loaded tree interactions', () => {
  it('renders a loaded branch and lets the user update a task status', async () => {
    const user = userEvent.setup();
    const onUpdateTaskStatus = vi.fn();
    render(
      <ProjectTreeView
        {...props({
          tree: { ...tree, branches: [{ ...tree.branches[0]!, tasks: [task] }] },
          onUpdateTaskStatus,
        })}
      />,
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Estado de Revisar alcance' }),
      'working',
    );
    expect(onUpdateTaskStatus).toHaveBeenCalledWith(taskId, 'working');
  });
  it('opens and selects a branch from its name', async () => {
    const user = userEvent.setup();
    const onOpenBranch = vi.fn();
    const onSelectNode = vi.fn();
    render(<ProjectTreeView {...props({ tree, onOpenBranch, onSelectNode })} />);
    await user.click(screen.getByRole('button', { name: 'Diseño' }));
    expect(onSelectNode).toHaveBeenCalledWith({ kind: 'branch', id: branchId });
    expect(onOpenBranch).toHaveBeenCalledWith(branchId);
  });
  it('shows selected task dependencies in the inspector', () => {
    const loadedTree: ProjectTree = {
      ...tree,
      branches: [
        {
          ...tree.branches[0]!,
          tasks: [
            { ...task, roadmapTaskKey: '002', dependencies: ['001'], title: 'Implementar vista' },
            {
              ...task,
              id: 'dep-task-id',
              roadmapTaskKey: '001',
              dependencies: [],
              title: 'Definir base',
            },
          ],
        },
      ],
    };
    render(
      <ProjectTreeView
        {...props({ tree: loadedTree, selectedNode: { kind: 'task', id: taskId } })}
      />,
    );
    const inspector = screen.getByRole('complementary', { name: 'Inspector' });
    fireEvent.click(within(inspector).getByRole('tab', { name: 'Dependencias' }));
    expect(within(inspector).getByText('Requiere')).toBeInTheDocument();
    expect(within(inspector).getByRole('button', { name: 'Definir base' })).toBeInTheDocument();
  });
});
