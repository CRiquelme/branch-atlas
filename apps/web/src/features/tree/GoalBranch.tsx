import { useState } from 'react';
import type { ProjectGoalBranchProps } from '../../types/index.js';
import { BranchRow } from './renderBranchRow.js';
import { TaskRow } from './TaskRow.js';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';

export function GoalBranch({ branch, tree, ...props }: ProjectGoalBranchProps) {
  const [collapsed, setCollapsed] = useState(false);
  const children = tree.branches.filter((candidate) => candidate.parentId === branch.id);
  const createChild = (event: React.MouseEvent<HTMLButtonElement>) =>
    props.onCreateChildBranch(branch.id, event.currentTarget);
  const createTask = (event: React.MouseEvent<HTMLButtonElement>) =>
    props.onCreateTask(branch.id, event.currentTarget);
  return (
    <article
      className={`goal-branch${props.focusContextIds && !props.focusContextIds.has(branch.id) ? ' branch-node-dimmed' : ''}`}
    >
      <BranchRow
        branch={branch}
        branches={tree.branches}
        childBranches={children}
        isCollapsed={collapsed}
        isSelected={props.selectedNode?.kind === 'branch' && props.selectedNode.id === branch.id}
        toggle={() => setCollapsed((value) => !value)}
        onSelect={() => props.onSelectNode({ kind: 'branch', id: branch.id })}
        createChild={createChild}
        createTask={createTask}
        onOpenBranch={() => props.onOpenBranch(branch.id)}
        disabled={props.busy}
      />
      {branch.description ? <p className="goal-branch-description">{branch.description}</p> : null}
      {!collapsed ? (
        branch.tasks.length ? (
          branch.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              selected={props.selectedNode?.kind === 'task' && props.selectedNode.id === task.id}
              onSelect={() => props.onSelectNode({ kind: 'task', id: task.id })}
              onStatusChange={props.onUpdateTaskStatus}
              onOpenTask={props.onOpenTask}
              disabled={props.busy}
            />
          ))
        ) : !children.length ? (
          <div className="branch-empty">
            {messages.noTasksOrChildren}
            <Button disabled={props.busy} onClick={createTask}>
              {messages.addTaskAction}
            </Button>
          </div>
        ) : null
      ) : null}
    </article>
  );
}
