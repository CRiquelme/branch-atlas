import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { RoadmapEstadoState } from '@/types/index.js';
import { TableroEstado } from './TableroEstado.js';

const readyEstado: RoadmapEstadoState = {
  status: 'ready',
  data: {
    activas: [
      {
        id: '057',
        rama: 'tarea/057-ejemplo-activa',
        titulo: 'Preparar tablero',
        prompt: '057.md',
        hilo: 'ses_123',
      },
    ],
    siguiente: null,
    bloqueadas: [
      {
        id: '058',
        rama: 'tarea/058-ejemplo-bloqueada',
        titulo: 'Revisar acceso',
        causa: 'Depende de: 057',
      },
    ],
    esperandoMerge: [],
    pendientes: [
      {
        id: '059',
        rama: 'tarea/059-ejemplo-pendiente',
        titulo: 'Publicar cambios',
        deps: [],
      },
    ],
    hechas: 3,
    merges: [],
    integridad: { ok: true, errors: [] },
  },
  error: null,
};

afterEach(() => {
  cleanup();
});

describe('TableroEstado', () => {
  it('muestra el resumen y una lista sin IDs ni ramas', () => {
    render(<TableroEstado state={readyEstado} />);

    expect(screen.getByText('1 activa')).toBeInTheDocument();
    expect(screen.getByText('1 pendiente')).toBeInTheDocument();
    expect(screen.getByText('3 hechas')).toBeInTheDocument();
    expect(screen.getByText('1 bloqueada')).toBeInTheDocument();

    expect(screen.getByText('Preparar tablero')).toBeInTheDocument();
    expect(screen.getByText('Revisar acceso')).toBeInTheDocument();
    expect(screen.getByText('Publicar cambios')).toBeInTheDocument();
    expect(screen.getAllByText('Activa').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pendiente').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Bloqueada').length).toBeGreaterThan(0);

    expect(screen.queryByText('057')).not.toBeInTheDocument();
    expect(screen.queryByText('058')).not.toBeInTheDocument();
    expect(screen.queryByText('059')).not.toBeInTheDocument();
    expect(screen.queryByText(/tarea\//)).not.toBeInTheDocument();
    expect(screen.queryByText(/ses_123/)).not.toBeInTheDocument();
  });
});
