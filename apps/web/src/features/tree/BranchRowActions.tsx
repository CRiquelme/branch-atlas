import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';

export function BranchRowActions(props: {
  childCount: number;
  taskCount: number;
  isRoot: boolean;
  disabled: boolean;
  onCreateChild: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onCreateTask: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const typeClass = props.isRoot ? 'branch-type-pill type-root' : 'branch-type-pill type-secondary';
  return (
    <>
      <span className="branch-meta">
        {messages.branchTaskCount(props.childCount, props.taskCount)}
      </span>
      <span className={typeClass}>
        {props.isRoot ? messages.branchTypeRoot : messages.branchTypeChild}
      </span>
      <div className="row-actions">
        <Button
          disabled={props.disabled}
          onClick={props.onCreateChild}
          title={messages.addChildBranch}
        >
          <GitBranch size={15} />
          <span>{messages.childBranch}</span>
        </Button>
        <Button disabled={props.disabled} onClick={props.onCreateTask} title={messages.addTask}>
          <CirclePlus size={15} />
          <span>{messages.task}</span>
        </Button>
      </div>
    </>
  );
}
