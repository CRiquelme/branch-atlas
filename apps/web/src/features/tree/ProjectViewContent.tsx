import type { ProjectViewContentProps } from '../../types/index.js';
import { CanvasBoard } from './CanvasBoard.js';
import { ProjectAlternateViews } from './ProjectAlternateViews.js';
import { ProjectStatusSections } from './ProjectStatusSections.js';
import { useSelectedProjectView } from './useSelectedProjectView.js';

export function ProjectViewContent(props: ProjectViewContentProps) {
  const [view] = useSelectedProjectView();
  return view === 'canvas' ? (
    <CanvasBoard {...props} />
  ) : view === 'status' ? (
    <ProjectStatusSections {...props} />
  ) : (
    <ProjectAlternateViews {...props} view={view} />
  );
}
