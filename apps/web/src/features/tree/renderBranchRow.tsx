import { ChevronDown, ChevronRight, CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { BranchNodeProps } from '../../types/index.js';
import { getBranchTaskStatus } from './branchSectionStatus.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function BranchRow({
  branch,
  branches,
  childBranches,
  isCollapsed,
  toggle,
  createChild,
  createTask,
  onOpenBranch,
  disabled,
}: Pick<BranchNodeProps, 'branch' | 'disabled'> & {
  branches: BranchNodeProps['branches'];
  childBranches: BranchNodeProps['branches'];
  isCollapsed: boolean;
  toggle: () => void;
  createChild: (event: React.MouseEvent<HTMLButtonElement>) => void;
  createTask: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenBranch: () => void;
}) {
  return (
    <div className="branch-row">
      <Button
        className="collapse-button"
        aria-label={isCollapsed ? messages.expand(branch.name) : messages.collapse(branch.name)}
        onClick={toggle}
      >
        {childBranches.length || branch.tasks.length ? (
          isCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronDown size={16} />
          )
        ) : (
          <span className="collapse-placeholder" />
        )}
      </Button>
      <span className="branch-icon">
        <GitBranch size={15} />
      </span>
      <button type="button" className="branch-name branch-open-button" onClick={onOpenBranch}>
        {branch.name}
      </button>
      <BranchKindIndicator kind={branch.parentId ? 'secondary' : 'main'} />
      <TaskStatusIndicator status={getBranchTaskStatus(branch.id, branches)} kind="labelled" />
      <span className="branch-meta">
        {messages.branchTaskCount(childBranches.length, branch.tasks.length)}
      </span>
      <div className="row-actions">
        <Button disabled={disabled} onClick={createChild} title={messages.addChildBranch}>
          <GitBranch size={15} />
          <span>{messages.childBranch}</span>
        </Button>
        <Button disabled={disabled} onClick={createTask} title={messages.addTask}>
          <CirclePlus size={15} />
          <span>{messages.task}</span>
        </Button>
      </div>
    </div>
  );
}
