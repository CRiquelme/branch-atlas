import type { ExplorationControlState } from '../../types/index.js';
import { ExplorationControls } from './ExplorationControls.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';

export function ProjectTreeToolbar(props: ExplorationControlState & { branchCount: number }) {
  return (
    <>
      <ProjectViewSelector branchCount={props.branchCount} />
      {props.branchCount ? <ExplorationControls {...props} /> : null}
    </>
  );
}
