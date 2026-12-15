import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ProjectTree } from '@/types/index.js';
import { DetailInspector } from './DetailInspector.js';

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

describe('DetailInspector', () => {
  it('navigates branch and task tabs and opens related entities', { timeout: 15000 }, () => {
    const onClose = vi.fn();
    const onOpenBranch = vi.fn();
    render(
      <DetailInspector
        tree={tree}
        selection={{ kind: 'branch', id: 'branch-id' }}
        onClose={onClose}
        onOpenBranch={onOpenBranch}
        onOpenTask={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Platform' })).toBeInTheDocument();
    expect(screen.getByText('Experimental')).toBeInTheDocument();
    expect(screen.getByText('En curso')).toBeInTheDocument();
    expect(screen.getByText('Build the platform foundations.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Actividad' }));
    expect(screen.getByRole('button', { name: 'Prepare storage' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Resumen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Storage' }));
    expect(onOpenBranch).toHaveBeenCalledWith('child-id');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('shows task tabs and jumps from a dependency to its task', () => {
    const onOpenTask = vi.fn();
    render(
      <DetailInspector
        tree={tree}
        selection={{ kind: 'task', id: 'task-id' }}
        onClose={vi.fn()}
        onOpenBranch={vi.fn()}
        onOpenTask={onOpenTask}
      />,
    );
    expect(screen.getAllByRole('tab')).toHaveLength(6);
    fireEvent.click(screen.getByRole('tab', { name: 'Criterios' }));
    expect(screen.getByText('No hay criterios registrados para esta tarea.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Dependencias' }));
    fireEvent.click(screen.getByRole('button', { name: 'Prepare storage' }));
    expect(onOpenTask).toHaveBeenCalledWith('related-task-id');
  });
});

describe('DetailInspector entity navigation', () => {
  it('resets to the task summary when a branch dependency opens another entity type', () => {
    const onOpenTask = vi.fn();
    const { rerender } = render(
      <DetailInspector
        tree={tree}
        selection={{ kind: 'branch', id: 'child-id' }}
        onClose={vi.fn()}
        onOpenBranch={vi.fn()}
        onOpenTask={onOpenTask}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Dependencias externas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add persistence' }));
    expect(onOpenTask).toHaveBeenCalledWith('task-id');
    rerender(
      <DetailInspector
        tree={tree}
        selection={{ kind: 'task', id: 'task-id' }}
        onClose={vi.fn()}
        onOpenBranch={vi.fn()}
        onOpenTask={onOpenTask}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Sin descripción registrada.')).toBeInTheDocument();
  });
});
