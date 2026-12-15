import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';
import { props } from './projectViewContentTestSupport.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('project view selection', () => {
  it('switches tree to objective view and updates the URL', async () => {
    window.history.replaceState({}, '', '/arbol');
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
    expect(window.location.pathname).toBe('/objetivo');
    expect(window.location.search).toBe('');
    expect(screen.getByRole('heading', { name: /Con objetivo/ })).toBeInTheDocument();
    expect(screen.getByText('Preparar salida')).toBeInTheDocument();
  });

  it('switches from objective to status view', async () => {
    window.history.replaceState({}, '', '/objetivo');
    const user = userEvent.setup();
    render(
      <>
        <ProjectViewSelector branchCount={2} />
        <ProjectViewContent {...props()} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Por estado' }));
    expect(window.location.pathname).toBe('/estado');
    expect(window.location.search).toBe('');
    expect(screen.getByRole('button', { name: /Pendientes/ })).toBeInTheDocument();
  });
});
