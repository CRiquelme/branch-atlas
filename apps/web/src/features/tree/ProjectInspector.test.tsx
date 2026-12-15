import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ProjectTree } from '@/types/index.js';
import { ProjectInspector } from './ProjectInspector.js';

afterEach(cleanup);

const tree: ProjectTree = {
  project: {
    id: 'project-id',
    name: 'Launch',
    description: 'Deliver a reliable release.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  branches: [
    {
      id: 'branch-id',
      projectId: 'project-id',
      parentId: null,
      branchKind: 'experimental',
      name: 'Platform',
      description: 'Build the platform foundations.',
      createdAt: '2026-01-01T00:00:00.000Z',
      tasks: [
        {
          id: 'task-id',
          branchId: 'branch-id',
          title: 'Add persistence',
          status: 'working',
          dependencies: ['dep-1'],
          roadmapTaskKey: 'task-1',
          profile: 'impl',
          provider: 'auto',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    },
    {
      id: 'child-id',
      projectId: 'project-id',
      parentId: 'branch-id',
      branchKind: 'discarded',
      name: 'Storage',
      description: 'Store project data.',
      createdAt: '2026-01-01T00:00:00.000Z',
      tasks: [
        {
          id: 'related-task-id',
          branchId: 'child-id',
          title: 'Prepare storage',
          status: 'pending',
          roadmapTaskKey: 'dep-1',
          dependencies: ['task-1'],
          profile: 'impl',
          provider: 'auto',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-02T00:00:00.000Z',
        },
      ],
    },
  ],
};

describe('ProjectInspector branch', () => {
  it('shows branch tabs and navigable external dependencies', () => {
    const onOpenTask = vi.fn();
    const onOpenBranch = vi.fn();
    render(
      <ProjectInspector
        tree={tree}
        selectedNode={{ kind: 'branch', id: 'child-id' }}
        onOpenBranch={onOpenBranch}
        onOpenTask={onOpenTask}
        onSelectNode={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Storage' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
      'Resumen',
      'Dependencias externas',
      'Actividad',
    ]);
    fireEvent.click(screen.getByRole('tab', { name: 'Dependencias externas' }));
    expect(screen.getByText('Requiere')).toBeInTheDocument();
    expect(screen.getByText('Desbloquea')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Add persistence' }));
    expect(onOpenTask).toHaveBeenCalledWith('task-id');
    fireEvent.click(screen.getByRole('button', { name: 'Abrir detalle' }));
    expect(onOpenBranch).toHaveBeenCalledWith('child-id');
  });
});

describe('ProjectInspector task', () => {
  it('shows task tabs with requires and unlocks navigation', { timeout: 15000 }, () => {
    const onOpenTask = vi.fn();
    render(
      <ProjectInspector
        tree={tree}
        selectedNode={{ kind: 'task', id: 'task-id' }}
        onOpenBranch={vi.fn()}
        onOpenTask={onOpenTask}
        onSelectNode={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Add persistence' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(6);
    fireEvent.click(screen.getByRole('tab', { name: 'Dependencias' }));
    expect(screen.getByText('Requiere')).toBeInTheDocument();
    expect(screen.getByText('Desbloquea')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Prepare storage' }));
    expect(onOpenTask).toHaveBeenCalledWith('related-task-id');
  });

  it('resets to summary when selection changes entity', () => {
    const { rerender } = render(
      <ProjectInspector
        tree={tree}
        selectedNode={{ kind: 'task', id: 'task-id' }}
        onOpenBranch={vi.fn()}
        onOpenTask={vi.fn()}
        onSelectNode={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Criterios' }));
    expect(screen.getByRole('tab', { name: 'Criterios' })).toHaveAttribute('aria-selected', 'true');
    rerender(
      <ProjectInspector
        tree={tree}
        selectedNode={{ kind: 'branch', id: 'branch-id' }}
        onOpenBranch={vi.fn()}
        onOpenTask={vi.fn()}
        onSelectNode={vi.fn()}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('aria-selected', 'true');
  });
});
