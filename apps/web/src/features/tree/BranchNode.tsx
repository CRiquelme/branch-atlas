import { BranchRow } from './renderBranchRow.js';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { TaskRow } from './TaskRow.js';
import type { BranchNodeProps } from '../../types/index.js';

export function BranchNode({
  branch,
  branches,
  collapsedBranchIds,
  selectedNode,
  onSelectNode,
  onToggleBranch,
  onCreateChildBranch,
  onCreateTask,
  onOpenBranch,
  onOpenTask,
  onUpdateTaskStatus,
  disabled,
  focusContextIds,
}: BranchNodeProps) {
  const childBranches = branches.filter((candidate) => candidate.parentId === branch.id);
  const isCollapsed = collapsedBranchIds.has(branch.id);
  const toggle = () => onToggleBranch(branch.id);
  const createChild = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateChildBranch(branch.id, event.currentTarget);
  const createTask = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateTask(branch.id, event.currentTarget);

  return (
    <section
      className={`branch-node${focusContextIds && !focusContextIds.has(branch.id) ? ' branch-node-dimmed' : ''}`}
    >
      <BranchRow
        branch={branch}
        childBranches={childBranches}
        isCollapsed={isCollapsed}
        isSelected={selectedNode?.kind === 'branch' && selectedNode.id === branch.id}
        toggle={toggle}
        onSelect={() => onSelectNode({ kind: 'branch', id: branch.id })}
        createChild={createChild}
        createTask={createTask}
        onOpenBranch={() => onOpenBranch(branch.id)}
        disabled={disabled}
      />
      {isCollapsed
        ? null
        : renderBranchContents({
            branch,
            childBranches,
            branches,
            collapsedBranchIds,
            selectedNode,
            onSelectNode,
            onToggleBranch,
            onCreateChildBranch,
            onCreateTask,
            onOpenBranch,
            onOpenTask,
            onUpdateTaskStatus,
            disabled,
            createTask,
            focusContextIds,
          })}
    </section>
  );
}

function renderBranchContents({
  branch,
  childBranches,
  branches,
  collapsedBranchIds,
  selectedNode,
  onSelectNode,
  onToggleBranch,
  onCreateChildBranch,
  onCreateTask,
  onOpenBranch,
  onOpenTask,
  onUpdateTaskStatus,
  disabled,
  createTask,
  focusContextIds,
}: BranchNodeProps & {
  childBranches: BranchNodeProps['branches'];
  createTask: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="branch-children">
      {branch.tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          selected={selectedNode?.kind === 'task' && selectedNode.id === task.id}
          onSelect={() => onSelectNode({ kind: 'task', id: task.id })}
          onStatusChange={onUpdateTaskStatus}
          onOpenTask={onOpenTask}
          disabled={disabled}
        />
      ))}
      {childBranches.map((child) => (
        <BranchNode
          key={child.id}
          branch={child}
          branches={branches}
          collapsedBranchIds={collapsedBranchIds}
          selectedNode={selectedNode}
          onSelectNode={onSelectNode}
          onToggleBranch={onToggleBranch}
          onCreateChildBranch={onCreateChildBranch}
          onCreateTask={onCreateTask}
          onOpenBranch={onOpenBranch}
          onOpenTask={onOpenTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
          disabled={disabled}
          focusContextIds={focusContextIds}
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
  );
}
