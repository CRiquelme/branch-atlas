import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

describe('TaskStatusIndicator', () => {
  it('renders a labeled icon indicator for each task state', () => {
    const statuses = [
      ['pending', 'Pendiente'],
      ['working', 'En curso'],
      ['in_review', 'En revisión'],
      ['blocked', 'Bloqueada'],
      ['completed', 'Completada'],
      ['discarded', 'Descartada'],
    ] as const;

    render(
      <div>
        {statuses.map(([status]) => (
          <TaskStatusIndicator key={status} status={status} kind="labelled" />
        ))}
      </div>,
    );

    for (const [, label] of statuses) expect(screen.getByText(label)).toBeInTheDocument();
    expect(document.querySelectorAll('.state-indicator svg')).toHaveLength(statuses.length);
  });
});
