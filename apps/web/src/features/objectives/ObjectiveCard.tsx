import { ExternalLink } from 'lucide-react';
import { messages } from '../../i18n/es.js';
import type { Objective } from '../../lib/api.js';
import { ObjectiveCardSummary } from './ObjectiveCardSummary.js';

export function ObjectiveCard({
  objective,
  busy,
  onToggle,
}: {
  objective: Objective;
  busy: boolean;
  onToggle: (taskId: string, completed: boolean) => void;
}) {
  return (
    <article className="objective-card">
      <ObjectiveCardSummary objective={objective} />
      <ul className="objective-checklist">
        {objective.tasks.map((task) => (
          <li key={task.id}>
            <label>
              <input
                type="checkbox"
                checked={task.completed}
                disabled={busy}
                onChange={(event) => onToggle(task.id, event.currentTarget.checked)}
              />
              <span>{task.title}</span>
            </label>
            <span className="objective-task-type">{messages.objectiveTaskTypes[task.type]}</span>
            {task.branch ? (
              <a
                href={`https://github.com/CRiquelme/branch-atlas/tree/${task.branch}`}
                target="_blank"
                rel="noreferrer"
              >
                {task.branch}
                <ExternalLink size={13} />
              </a>
            ) : null}
            {task.validation ? (
              <small>{messages.objectiveTaskValidation(task.validation)}</small>
            ) : null}
          </li>
        ))}
      </ul>
      {!objective.tasks.length ? (
        <p className="objective-empty-checklist">{messages.objectiveNoTasks}</p>
      ) : null}
    </article>
  );
}
