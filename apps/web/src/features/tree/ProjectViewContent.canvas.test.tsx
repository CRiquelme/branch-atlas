import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';
import { props } from './projectViewContentTestSupport.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

it('updates the route when canvas and tree are selected', async () => {
  const user = userEvent.setup();
  render(
    <>
      <ProjectViewSelector branchCount={2} />
      <ProjectViewContent {...props()} />
    </>,
  );
  await user.click(screen.getByRole('button', { name: 'Lienzo' }));
  expect(window.location.pathname).toBe('/lienzo');
  expect(window.location.search).toBe('');
  expect(
    screen.getByRole('region', { name: 'Tablero de tareas por estado y tipo de rama' }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Árbol' }));
  expect(window.location.pathname).toBe('/arbol');
  expect(window.location.search).toBe('');
});
