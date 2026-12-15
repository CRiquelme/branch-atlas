import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';

describe('TaskStatusIndicator', () => {
  it('renders a labeled icon indicator for each task state', () => {
    const statuses = [
      ['pending', 'Pendiente'],
      ['working', 'Trabajando'],
      ['in_review', 'En revisión'],
      ['blocked', 'Bloqueado'],
      ['completed', 'Completado'],
      ['discarded', 'Descartado'],
    ] as const;

    render(
      <div>
        {statuses.map(([status]) => (
          <TaskStatusIndicator key={status} status={status} kind="labelled" />
        ))}
      </div>,
    );

    for (const [status, label] of statuses) {
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(document.querySelector(`.state-${status}`)).not.toBeNull();
    }
    expect(document.querySelectorAll('.state-indicator svg')).toHaveLength(statuses.length);
  });
});

describe('BranchKindIndicator', () => {
  it('renders a geometric mark and label for every persisted branch kind', () => {
    const kinds = ['main', 'secondary', 'experimental', 'discarded'] as const;
    render(
      <div>
        {kinds.map((kind) => (
          <BranchKindIndicator key={kind} kind={kind} />
        ))}
      </div>,
    );

    for (const label of ['Principal', 'Secundaria', 'Experimental', 'Descartada']) {
      expect(screen.getAllByText(label)).toHaveLength(1);
    }
    expect(document.querySelectorAll('.branch-kind svg')).toHaveLength(kinds.length);
  });
});
