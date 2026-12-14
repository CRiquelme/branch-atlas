import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';
import { props, rootId, tree, treeWithTask } from './projectViewContentTestSupport.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('project view interactions', () => {
  it('selects a branch and task in the tree view', async () => {
    window.history.replaceState({}, '', '/?vista=arbol');
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    render(<ProjectViewContent {...props({ onSelectNode, tree: treeWithTask() })} />);
    await user.click(screen.getByRole('button', { name: 'Lanzamiento' }));
    await user.click(screen.getByRole('button', { name: 'Seleccionar tarea Definir alcance' }));
    expect(onSelectNode).toHaveBeenCalledWith({ kind: 'branch', id: rootId });
    expect(onSelectNode).toHaveBeenCalledWith({ kind: 'task', id: 'task-1' });
  });

  it('creates a task from an empty branch in objective view', async () => {
    window.history.replaceState({}, '', '/?vista=objetivo');
    const user = userEvent.setup();
    const onCreateTask = vi.fn();
    const onlyRoot = { ...tree, branches: [tree.branches[0]!] };
    render(
      <>
        <ProjectViewSelector branchCount={1} />
        <ProjectViewContent {...props({ tree: onlyRoot, onCreateTask })} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Añadir una tarea' }));
    expect(onCreateTask).toHaveBeenCalledWith(rootId, expect.any(HTMLElement));
  });
});
