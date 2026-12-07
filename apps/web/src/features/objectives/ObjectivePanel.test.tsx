import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Objective } from '@branchatlas/shared';

const apiMock = vi.hoisted(() => ({
  listObjectives: vi.fn(),
  createObjective: vi.fn(),
  updateObjectiveTask: vi.fn(),
}));

vi.mock('../../lib/api.js', () => ({ api: apiMock }));

import { ObjectivePanel } from './ObjectivePanel.js';

const projectId = crypto.randomUUID();
const objectiveId = crypto.randomUUID();
const taskId = crypto.randomUUID();
const objective: Objective = {
  id: objectiveId,
  projectId,
  title: 'Completar tablero',
  doneWhen: 'Checklist listo',
  status: 'pending',
  tasks: [{ id: taskId, title: 'Crear tarjetas', type: 'implementation', completed: false }],
  progress: { completed: 0, total: 1, percent: 0 },
  createdAt: '2026-12-01T00:00:00.000Z',
};

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ObjectivePanel projectId={projectId} />
    </QueryClientProvider>,
  );
}

async function fillObjectiveForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(
    screen.getByRole('textbox', { name: 'Título del objetivo' }),
    'Completar tablero',
  );
  await user.type(screen.getByRole('textbox', { name: 'Criterio de hecho' }), 'Checklist listo');
  await user.type(screen.getByRole('textbox', { name: 'Título de la tarea' }), 'Crear tarjetas');
  await user.click(screen.getByRole('button', { name: 'Añadir tarea' }));
  await user.type(
    screen.getAllByRole('textbox', { name: 'Título de la tarea' })[1]!,
    'Revisar acceso',
  );
}

describe('ObjectivePanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.listObjectives.mockResolvedValue([]);
  });
  afterEach(cleanup);

  it('shows guidance, opens the dialog, and creates a checklist objective', async () => {
    const user = userEvent.setup();
    renderPanel();
    expect(
      await screen.findByText(
        'Crea un objetivo para definir un resultado y organizar su checklist.',
      ),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Nuevo objetivo' }));
    await fillObjectiveForm(user);
    apiMock.createObjective.mockResolvedValue(objective);
    await user.click(screen.getByRole('button', { name: 'Crear objetivo' }));
    await waitFor(() =>
      expect(apiMock.createObjective).toHaveBeenCalledWith(projectId, {
        title: 'Completar tablero',
        description: '',
        doneWhen: 'Checklist listo',
        tasks: [
          { title: 'Crear tarjetas', type: 'implementation' },
          { title: 'Revisar acceso', type: 'implementation' },
        ],
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('renders the checklist and reflects a completed task in its calculated progress', async () => {
    const user = userEvent.setup();
    let saved = objective;
    apiMock.listObjectives.mockImplementation(async () => [saved]);
    apiMock.updateObjectiveTask.mockImplementation(async () => {
      saved = {
        ...objective,
        status: 'completed',
        tasks: [{ ...objective.tasks[0]!, completed: true }],
        progress: { completed: 1, total: 1, percent: 100 },
      };
      return { id: taskId, completed: true };
    });
    renderPanel();
    await user.click(await screen.findByRole('checkbox', { name: 'Crear tarjetas' }));
    await waitFor(() => expect(screen.getByText('Completado')).toBeInTheDocument());
    expect(screen.getByRole('progressbar', { name: 'Avance: 100%' })).toHaveAttribute(
      'value',
      '100',
    );
    expect(apiMock.updateObjectiveTask).toHaveBeenCalledWith(objectiveId, taskId, true);
  });
});
