import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project, ProjectTree } from '@branchatlas/shared';
import { WorkspaceHeader } from './WorkspaceHeader.js';

const activeProject: Project = {
  id: 'project-alpha',
  name: 'Atlas',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const otherProject: Project = {
  id: 'project-other',
  name: 'Otro proyecto',
  createdAt: '2026-01-02T00:00:00.000Z',
};
const blockedTree: ProjectTree = {
  project: activeProject,
  branches: [
    {
      id: 'branch-api',
      projectId: activeProject.id,
      parentId: null,
      name: 'API',
      description: '',
      createdAt: '2026-01-03T00:00:00.000Z',
      tasks: [
        {
          id: 'task-blocked',
          branchId: 'branch-api',
          title: 'Resolver dependencia',
          status: 'blocked',
          profile: 'impl',
          provider: 'auto',
          createdAt: '2026-01-04T00:00:00.000Z',
          updatedAt: '2026-01-04T00:00:00.000Z',
        },
      ],
    },
  ],
};

describe('WorkspaceHeader', () => {
  afterEach(cleanup);
  it('renders project states and reports no registered agent activity', () => {
    render(
      <WorkspaceHeader
        busy={false}
        projects={[activeProject, otherProject]}
        selectedProjectId={activeProject.id}
        tree={blockedTree}
        onSelectProject={vi.fn()}
        onCreateProject={vi.fn()}
      />,
    );

    expect(screen.getByRole('option', { name: 'Atlas · Con bloqueo' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Otro proyecto · Sin agentes' })).toBeInTheDocument();
    expect(screen.getByText('0 agentes activos')).toBeInTheDocument();
  });

  it('selects a project and switches the locally selected proposal', async () => {
    const user = userEvent.setup();
    const onSelectProject = vi.fn();
    render(
      <WorkspaceHeader
        busy={false}
        projects={[activeProject, otherProject]}
        selectedProjectId={activeProject.id}
        tree={null}
        onSelectProject={onSelectProject}
        onCreateProject={vi.fn()}
      />,
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Seleccionar proyecto' }),
      otherProject.id,
    );
    await user.click(screen.getByRole('button', { name: 'Lienzo' }));

    expect(onSelectProject).toHaveBeenCalledWith(otherProject.id);
    expect(screen.getByRole('button', { name: 'Lienzo' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Instrumento' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('shows a disabled empty selector when there are no projects', () => {
    render(
      <WorkspaceHeader
        busy={false}
        projects={[]}
        selectedProjectId=""
        tree={null}
        onSelectProject={vi.fn()}
        onCreateProject={vi.fn()}
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Seleccionar proyecto' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Sin proyectos' })).toBeInTheDocument();
  });
});
