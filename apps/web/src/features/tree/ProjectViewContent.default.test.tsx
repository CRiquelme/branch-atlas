import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';
import { props } from './projectViewContentTestSupport.js';

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

it('defaults to the status view when no view is selected in the URL', () => {
  render(
    <>
      <ProjectViewSelector branchCount={2} />
      <ProjectViewContent {...props()} />
    </>,
  );
  expect(screen.getByRole('button', { name: 'Por estado' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.getByRole('button', { name: /Pendientes/ })).toBeInTheDocument();
});
