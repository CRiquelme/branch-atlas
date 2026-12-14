import { ChevronDown, ChevronRight, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { BranchRowProps } from '../../types/index.js';
import { BranchRowActions } from './BranchRowActions.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';
import { getBranchTaskStatus } from './branchSectionStatus.js';

export function BranchRow(props: BranchRowProps) {
  const { branch, branches, childBranches, isCollapsed, isSelected } = props;
  const hasChildren = childBranches.length > 0 || branch.tasks.length > 0;
  const selectAndOpen = () => {
    props.onSelect();
    props.onOpenBranch();
  };
  return (
    <div className={isSelected ? 'branch-row selected' : 'branch-row'} data-branch-id={branch.id}>
      <Button
        className="collapse-button"
        aria-label={isCollapsed ? messages.expand(branch.name) : messages.collapse(branch.name)}
        aria-expanded={!isCollapsed}
        onClick={props.toggle}
      >
        {hasChildren ? (
          isCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronDown size={16} />
          )
        ) : (
          <span className="collapse-placeholder" />
        )}
      </Button>
      <span className="branch-icon" aria-hidden="true">
        <GitBranch size={15} />
      </span>
      <button
        type="button"
        className="branch-name branch-open-button"
        aria-pressed={isSelected}
        onClick={selectAndOpen}
      >
        {branch.name}
      </button>
      <BranchKindIndicator kind={branch.branchKind} />
      <TaskStatusIndicator status={getBranchTaskStatus(branch.id, branches)} kind="labelled" />
      <BranchRowActions
        childCount={childBranches.length}
        taskCount={branch.tasks.length}
        isRoot={!branch.parentId}
        disabled={props.disabled}
        onCreateChild={props.createChild}
        onCreateTask={props.createTask}
      />
    </div>
  );
}
