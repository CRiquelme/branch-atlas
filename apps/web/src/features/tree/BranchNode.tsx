import { ChevronDown, ChevronRight, CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { TaskRow } from './TaskRow.js';
import type { BranchNodeProps } from '../../types/index.js';

export function BranchNode({
  branch,
  branches,
  collapsedBranchIds,
  onToggleBranch,
  onCreateChildBranch,
  onCreateTask,
  onUpdateTaskStatus,
  disabled,
}: BranchNodeProps) {
  const childBranches = branches.filter((candidate) => candidate.parentId === branch.id);
  const isCollapsed = collapsedBranchIds.has(branch.id);
  const toggle = () => onToggleBranch(branch.id);
  const createChild = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateChildBranch(branch.id, event.currentTarget);
  const createTask = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateTask(branch.id, event.currentTarget);

  return (
    <section className="branch-node">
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
        <span className="branch-name">{branch.name}</span>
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
      {isCollapsed ? null : (
        <div className="branch-children">
          {branch.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onStatusChange={onUpdateTaskStatus}
              disabled={disabled}
            />
          ))}
          {childBranches.map((child) => (
            <BranchNode
              key={child.id}
              branch={child}
              branches={branches}
              collapsedBranchIds={collapsedBranchIds}
              onToggleBranch={onToggleBranch}
              onCreateChildBranch={onCreateChildBranch}
              onCreateTask={onCreateTask}
              onUpdateTaskStatus={onUpdateTaskStatus}
              disabled={disabled}
            />
          ))}
          {!branch.tasks.length && !childBranches.length ? (
            <div className="branch-empty">
              {messages.noTasksOrChildren}
              <Button disabled={disabled} onClick={createTask}>
                {messages.addTaskAction}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
