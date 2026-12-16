import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Project } from '@branchatlas/shared';
import type { RoadmapEstadoState } from '@/types/index.js';
import { WorkspaceHeader } from './WorkspaceHeader.js';

const project: Project = {
  id: 'project-alpha',
  name: 'Atlas',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const readyEstado: RoadmapEstadoState = {
  status: 'ready',
  data: {
    activas: [],
    siguiente: null,
    bloqueadas: [],
    esperandoMerge: [],
    pendientes: [],
    hechas: 0,
    merges: [],
    integridad: { ok: true, errors: [] },
  },
  error: null,
};

afterEach(() => {
  cleanup();
  window.history.replaceState({}, '', '/');
});

describe('WorkspaceHeader estado', () => {
  it('shows real active count from roadmap estado', () => {
    const roadmapEstado: RoadmapEstadoState = {
      status: 'ready',
      data: {
        ...readyEstado.data,
        activas: [
          {
            id: '057',
            rama: 'tarea/057-ba-readonly-state-api',
            prompt: '057-ba-tablero-estado-readonly.md',
            hilo: 'ses_123',
          },
        ],
      },
      error: null,
    };
    render(
      <WorkspaceHeader
        busy={false}
        projects={[project]}
        selectedProjectId={project.id}
        tree={null}
        roadmapEstado={roadmapEstado}
        onSelectProject={vi.fn()}
        onCreateProject={vi.fn()}
      />,
    );
    expect(screen.getByText('1 agente activo')).toBeInTheDocument();
  });

  it('shows a clear error when roadmap estado is unavailable', () => {
    render(
      <WorkspaceHeader
        busy={false}
        projects={[project]}
        selectedProjectId={project.id}
        tree={null}
        roadmapEstado={{ status: 'error', data: null, error: 'No se pudo leer la fuente.' }}
        onSelectProject={vi.fn()}
        onCreateProject={vi.fn()}
      />,
    );
    expect(screen.getByText('Estado no disponible')).toBeInTheDocument();
    expect(screen.queryByText('0 agentes activos')).not.toBeInTheDocument();
  });
});
