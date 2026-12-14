import type { ProjectTreeReadyProps } from '../../types/index.js';
import { ProjectTreeHeading } from './ProjectTreeHeading.js';
import { ProjectTreeControls } from './ProjectTreeControls.js';

export function ProjectTreeReady(props: ProjectTreeReadyProps) {
  return (
    <>
      <ProjectTreeHeading {...props} />
      <ProjectTreeControls {...props} />
    </>
  );
}
