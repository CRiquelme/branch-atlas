import type { ProjectTreeReadyProps, ProjectTreeItemsProps } from '../../types/index.js';
import { ProjectInspector } from './ProjectInspector.js';
import { ProjectTreeItems } from './ProjectTreeItems.js';

export function ProjectInstrumentLayout(
  props: ProjectTreeReadyProps & {
    query: string;
    branchFilter: ProjectTreeItemsProps['branchFilter'];
    focusBranchId: string;
    compact: boolean;
  },
) {
  return (
    <div className="instrument-layout">
      <ProjectTreeItems
        tree={props.tree}
        busy={props.busy}
        collapsedBranchIds={props.collapsedBranchIds}
        selectedNode={props.selectedNode}
        onSelectNode={props.onSelectNode}
        onToggleBranch={props.onToggleBranch}
        onCreateChildBranch={props.onCreateChildBranch}
        onCreateTask={props.onCreateTask}
        onOpenBranch={props.onOpenBranch}
        onOpenTask={props.onOpenTask}
        onUpdateTaskStatus={props.onUpdateTaskStatus}
        query={props.query}
        branchFilter={props.branchFilter}
        focusBranchId={props.focusBranchId}
        compact={props.compact}
      />
      <ProjectInspector
        tree={props.tree}
        selectedNode={props.selectedNode}
        onOpenBranch={props.onOpenBranch}
        onOpenTask={props.onOpenTask}
        onSelectNode={props.onSelectNode}
      />
    </div>
  );
}
