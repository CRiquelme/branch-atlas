import type { Project, ProjectTree } from '@branchatlas/shared';
import type { RoadmapEstadoState } from './roadmap-estado.types.js';

export type WorkspaceHeaderProps = {
  busy: boolean;
  projects: Project[];
  selectedProjectId: string;
  tree: ProjectTree | null;
  roadmapEstado: RoadmapEstadoState;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (trigger: HTMLElement) => void;
};
