import { TaskStatusSchema } from '@branchatlas/shared';
import { Label } from '../../components/ui/label.js';
import { messages } from '../../i18n/es.js';
import type { TaskRowProps } from '../../types/index.js';

export function TaskRow({ task, onStatusChange, onOpenTask, disabled }: TaskRowProps) {
  const changeStatus = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const parsed = TaskStatusSchema.safeParse(event.target.value);
    if (parsed.success) onStatusChange(task.id, parsed.data);
  };

  return (
    <article className="task-row">
      <span className={`task-status-dot status-${task.status}`} />
      <div className="task-copy">
        <button type="button" className="task-open-button" onClick={() => onOpenTask(task.id)}>
          {task.title}
        </button>
        {task.description ? <p>{task.description}</p> : null}
      </div>
      <Label className="sr-only" htmlFor={`status-${task.id}`}>
        {messages.taskStatus(task.title)}
      </Label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        disabled={disabled}
        onChange={changeStatus}
        aria-label={messages.taskStatus(task.title)}
      >
        {TaskStatusSchema.options.map((status) => (
          <option key={status} value={status}>
            {messages.taskStatuses[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
