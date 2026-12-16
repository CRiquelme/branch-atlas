import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchRoadmapEstado } from '@/lib/api.js';
import {
  ESTADO_POLL_MAX_MS,
  ESTADO_POLL_MIN_MS,
  nextPollDelayMs,
  useRoadmapEstado,
} from './useRoadmapEstado.js';

vi.mock('@/lib/api.js', () => ({ fetchRoadmapEstado: vi.fn() }));
const mockFetch = vi.mocked(fetchRoadmapEstado);
const sampleEstado = {
  activas: [],
  siguiente: null,
  bloqueadas: [],
  esperandoMerge: [],
  pendientes: [],
  hechas: 0,
  merges: [],
  integridad: { ok: true, errors: [] },
};

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  document.dispatchEvent(new Event('visibilitychange'));
}
async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
function setupEstadoMocks() {
  vi.useFakeTimers();
  mockFetch.mockReset();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
}

describe('nextPollDelayMs', () => {
  it('sube al doble sin cambios y vuelve a 5 s al cambiar', () => {
    expect(nextPollDelayMs(ESTADO_POLL_MIN_MS, false)).toBe(10000);
    expect(nextPollDelayMs(10000, false)).toBe(20000);
    expect(nextPollDelayMs(40000, false)).toBe(ESTADO_POLL_MAX_MS);
    expect(nextPollDelayMs(ESTADO_POLL_MAX_MS, false)).toBe(ESTADO_POLL_MAX_MS);
    expect(nextPollDelayMs(ESTADO_POLL_MAX_MS, true)).toBe(ESTADO_POLL_MIN_MS);
  });
});

describe('useRoadmapEstado visibilidad', () => {
  beforeEach(setupEstadoMocks);
  afterEach(() => {
    vi.useRealTimers();
  });

  it('no consulta cuando la pestaña está oculta', async () => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    renderHook(() => useRoadmapEstado());
    await advance(120_000);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('reanuda al volver a visible y se detiene al ocultar', async () => {
    mockFetch.mockResolvedValue({ kind: 'ok', data: sampleEstado, etag: '"cola-1-1"' });
    renderHook(() => useRoadmapEstado());
    await flush();
    await act(async () => {
      setVisibility('hidden');
      await vi.advanceTimersByTimeAsync(120_000);
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    await act(async () => {
      setVisibility('visible');
      await Promise.resolve();
      await Promise.resolve();
    });
    const calls = mockFetch.mock.calls.length;
    expect(calls).toBeGreaterThanOrEqual(2);
    await act(async () => {
      setVisibility('hidden');
      await vi.advanceTimersByTimeAsync(120_000);
    });
    expect(mockFetch).toHaveBeenCalledTimes(calls);
  });
});

describe('useRoadmapEstado backoff', () => {
  beforeEach(setupEstadoMocks);
  afterEach(() => {
    vi.useRealTimers();
  });

  it('hace backoff con 304 cuando no cambia', async () => {
    mockFetch
      .mockResolvedValueOnce({ kind: 'ok', data: sampleEstado, etag: '"cola-1-1"' })
      .mockResolvedValueOnce({ kind: 'not-modified' })
      .mockResolvedValueOnce({ kind: 'not-modified' })
      .mockResolvedValue({ kind: 'not-modified' });
    renderHook(() => useRoadmapEstado());
    await flush();
    await advance(5000);
    expect(mockFetch).toHaveBeenNthCalledWith(2, '"cola-1-1"');
    await advance(10000);
    expect(mockFetch).toHaveBeenCalledTimes(3);
    await advance(19999);
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  it('vuelve a 5 s cuando cambia', async () => {
    const changed = { ...sampleEstado, activas: [{ id: '057', rama: 'tarea/057', hilo: null }] };
    mockFetch
      .mockResolvedValueOnce({ kind: 'ok', data: sampleEstado, etag: '"cola-1-1"' })
      .mockResolvedValueOnce({ kind: 'not-modified' })
      .mockResolvedValueOnce({ kind: 'ok', data: changed, etag: '"cola-2-1"' })
      .mockResolvedValue({ kind: 'not-modified' });
    const { result } = renderHook(() => useRoadmapEstado());
    await flush();
    await advance(5000);
    await advance(10000);
    expect(result.current.status).toBe('ready');
    await advance(5000);
    expect(mockFetch).toHaveBeenCalledTimes(4);
  });
});
