import type { RoadmapEstado } from '@branchatlas/shared';

export type RoadmapEstadoState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'ready'; data: RoadmapEstado; error: null }
  | { status: 'error'; data: null; error: string };
