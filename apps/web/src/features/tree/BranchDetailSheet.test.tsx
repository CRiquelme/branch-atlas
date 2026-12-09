import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ProjectTree } from '../../types/index.js';
import { BranchDetailSheet } from './BranchDetailSheet.js';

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
          dependencies: [],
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
      tasks: [],
    },
  ],
};

describe('BranchDetailSheet', () => {
  it('shows branch context and opens a subbranch from the sheet', () => {
    const onClose = vi.fn();
    const onOpenBranch = vi.fn();
    render(
      <BranchDetailSheet
        tree={tree}
        branchId="branch-id"
        onClose={onClose}
        onOpenBranch={onOpenBranch}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Platform' })).toBeInTheDocument();
    expect(screen.getByText('Build the platform foundations.')).toBeInTheDocument();
    expect(screen.getByText('Deliver a reliable release.')).toBeInTheDocument();
    expect(screen.getByText('Add persistence')).toBeInTheDocument();
    expect(screen.getAllByText('En curso')).toHaveLength(2);
    expect(screen.getByText('Experimental')).toBeInTheDocument();
    expect(screen.getAllByText('No disponible en esta versión')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Storage' }));
    expect(onOpenBranch).toHaveBeenCalledWith('child-id');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalled();
  });
});
