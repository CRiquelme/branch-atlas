import { TaskStatusSchema } from '@branchatlas/shared';
import { Label } from '../../components/ui/label.js';
import { messages } from '../../i18n/es.js';
import type { TaskRowProps } from '../../types/index.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function TaskRow({
  task,
  selected,
  onSelect,
  onStatusChange,
  onOpenTask,
  disabled,
}: TaskRowProps) {
  const changeStatus = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const parsed = TaskStatusSchema.safeParse(event.target.value);
    if (parsed.success) onStatusChange(task.id, parsed.data);
  };

  return (
    <article
      className={`task-row${selected ? ' selected' : ''}${task.status === 'discarded' ? ' is-discarded' : ''}`}
      data-task-id={task.id}
    >
      <button
        type="button"
        className="task-select"
        aria-pressed={selected}
        aria-label={messages.selectTask(task.title)}
        onClick={onSelect}
      >
        <TaskStatusIndicator status={task.status} kind="icon" />
      </button>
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
        className={`state-${task.status}`}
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
      {task.dependencies && task.dependencies.length > 0 ? (
        <span className="task-dependency-badge" title={messages.dependsOn}>
          {task.dependencies.length}
        </span>
      ) : null}
    </article>
  );
}
