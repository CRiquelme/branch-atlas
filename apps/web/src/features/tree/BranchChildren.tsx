import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { BranchChildrenProps } from '../../types/index.js';
import { BranchNode } from './BranchNode.js';
import { TaskRow } from './TaskRow.js';

export function BranchChildren(props: BranchChildrenProps) {
  const { branch, childBranches } = props;
  return (
    <div className="branch-children">
      {branch.tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          selected={props.selectedNode?.kind === 'task' && props.selectedNode.id === task.id}
          onSelect={() => props.onSelectNode({ kind: 'task', id: task.id })}
          onStatusChange={props.onUpdateTaskStatus}
          onOpenTask={props.onOpenTask}
          disabled={props.disabled}
        />
      ))}
      {childBranches.map((child) => (
        <BranchNode key={child.id} {...props} branch={child} />
      ))}
      {!branch.tasks.length && !childBranches.length ? (
        <div className="branch-empty">
          {messages.noTasksOrChildren}
          <Button disabled={props.disabled} onClick={props.createTask}>
            {messages.addTaskAction}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
