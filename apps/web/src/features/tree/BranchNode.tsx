import { BranchRow } from './renderBranchRow.js';
import { BranchChildren } from './BranchChildren.js';
import type { BranchNodeProps } from '../../types/index.js';

export function BranchNode(props: BranchNodeProps) {
  const { branch, branches, collapsedBranchIds } = props;
  const childBranches = branches.filter((candidate) => candidate.parentId === branch.id);
  const isCollapsed = collapsedBranchIds.has(branch.id);
  const createChild = (event: React.MouseEvent<HTMLButtonElement>) =>
    props.onCreateChildBranch(branch.id, event.currentTarget);
  const createTask = (event: React.MouseEvent<HTMLButtonElement>) =>
    props.onCreateTask(branch.id, event.currentTarget);

  return (
    <section
      className={`branch-node${props.focusContextIds && !props.focusContextIds.has(branch.id) ? ' branch-node-dimmed' : ''}`}
    >
      <BranchRow
        branch={branch}
        branches={branches}
        childBranches={childBranches}
        isCollapsed={isCollapsed}
        isSelected={props.selectedNode?.kind === 'branch' && props.selectedNode.id === branch.id}
        toggle={() => props.onToggleBranch(branch.id)}
        onSelect={() => props.onSelectNode({ kind: 'branch', id: branch.id })}
        createChild={createChild}
        createTask={createTask}
        onOpenBranch={() => props.onOpenBranch(branch.id)}
        disabled={props.disabled}
      />
      {!isCollapsed ? (
        <BranchChildren {...props} childBranches={childBranches} createTask={createTask} />
      ) : null}
    </section>
  );
}
