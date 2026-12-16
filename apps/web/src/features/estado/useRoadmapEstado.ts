import { useEffect, useState } from 'react';
import { fetchRoadmapEstado } from '@/lib/api.js';
import type { RoadmapEstadoState } from '@/types/roadmap-estado.types.js';

export const ESTADO_POLL_MIN_MS = 5000;
export const ESTADO_POLL_MAX_MS = 60000;

const initialState: RoadmapEstadoState = { status: 'loading', data: null, error: null };

export function nextPollDelayMs(currentMs: number, changed: boolean): number {
  if (changed) return ESTADO_POLL_MIN_MS;
  return Math.min(currentMs * 2, ESTADO_POLL_MAX_MS);
}

export function isTabVisible(doc: Pick<Document, 'visibilityState'> = document): boolean {
  return doc.visibilityState === 'visible';
}

async function pollOnce(controls: {
  cancelled: () => boolean;
  getEtag: () => string | null;
  setEtag: (value: string | null) => void;
  getDelay: () => number;
  setDelay: (value: number) => void;
  setState: (value: RoadmapEstadoState | ((c: RoadmapEstadoState) => RoadmapEstadoState)) => void;
  schedule: () => void;
}) {
  if (controls.cancelled() || !isTabVisible()) return;
  try {
    const result = await fetchRoadmapEstado(controls.getEtag());
    if (controls.cancelled()) return;
    if (result.kind === 'not-modified') {
      controls.setDelay(nextPollDelayMs(controls.getDelay(), false));
    } else {
      controls.setEtag(result.etag);
      controls.setDelay(nextPollDelayMs(controls.getDelay(), true));
      controls.setState({ status: 'ready', data: result.data, error: null });
    }
  } catch (error) {
    if (controls.cancelled()) return;
    const message =
      error instanceof Error ? error.message : 'No se pudo leer el estado de la cola.';
    controls.setState((current) =>
      current.status === 'ready' ? current : { status: 'error', data: null, error: message },
    );
  }
  controls.schedule();
}

export function useRoadmapEstado() {
  const [state, setState] = useState<RoadmapEstadoState>(initialState);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let etag: string | null = null;
    let delayMs = ESTADO_POLL_MIN_MS;
    const controls = {
      cancelled: () => cancelled,
      getEtag: () => etag,
      setEtag: (value: string | null) => {
        etag = value;
      },
      getDelay: () => delayMs,
      setDelay: (value: number) => {
        delayMs = value;
      },
      setState,
      schedule,
    };

    function clearTimer() {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    }
    function schedule() {
      if (cancelled || !isTabVisible()) return;
      clearTimer();
      timer = setTimeout(() => {
        timer = null;
        void pollOnce(controls);
      }, delayMs);
    }
    function onVisibilityChange() {
      if (cancelled) return;
      if (isTabVisible()) {
        delayMs = ESTADO_POLL_MIN_MS;
        clearTimer();
        void pollOnce(controls);
      } else clearTimer();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    if (isTabVisible()) void pollOnce(controls);
    return () => {
      cancelled = true;
      clearTimer();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return state;
}
