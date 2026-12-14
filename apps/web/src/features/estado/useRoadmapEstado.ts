import { useEffect, useState } from 'react';
import type { RoadmapEstado } from '@branchatlas/shared';
import { api } from '../../lib/api.js';
import type { RoadmapEstadoState } from '../../types/roadmap-estado.types.js';

const initialState: RoadmapEstadoState = { status: 'loading', data: null, error: null };

export function useRoadmapEstado() {
  const [state, setState] = useState<RoadmapEstadoState>(initialState);

  useEffect(() => {
    let cancelled = false;
    let source: EventSource | null = null;

    const setReady = (data: RoadmapEstado) => {
      if (!cancelled) setState({ status: 'ready', data, error: null });
    };
    const setError = (error: string) => {
      if (!cancelled) setState({ status: 'error', data: null, error });
    };

    void api
      .getRoadmapEstado()
      .then((data) => {
        setReady(data);
        if (cancelled) return;
        source = new EventSource('/api/estado/events');
        source.addEventListener('estado', (event) => {
          try {
            setReady(JSON.parse((event as MessageEvent<string>).data) as RoadmapEstado);
          } catch {
            setError('No se pudo leer la actualización del estado.');
          }
        });
        source.addEventListener('estado-error', (event) => {
          try {
            const payload = JSON.parse((event as MessageEvent<string>).data) as {
              error?: { message?: string };
            };
            setError(payload.error?.message ?? 'No se pudo leer el estado de la cola.');
          } catch {
            setError('No se pudo leer el estado de la cola.');
          }
        });
        source.onerror = () => {
          // Keep last known good state on transient disconnect; EventSource will retry.
          // If we never got data, show error.
          setState((current) => (current.status === 'ready' ? current : current));
        };
      })
      .catch((error: unknown) => {
        setError(error instanceof Error ? error.message : 'No se pudo leer el estado de la cola.');
      });

    return () => {
      cancelled = true;
      source?.close();
    };
  }, []);

  return state;
}
