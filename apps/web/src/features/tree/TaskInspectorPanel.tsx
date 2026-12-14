import type { Task } from '@branchatlas/shared';
import { messages } from '../../i18n/es.js';
import type { InspectorProps } from '../../types/index.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function TaskInspectorPanel({
  task,
  tab,
  branches,
  onOpenTask,
}: {
  task: Task;
  tab: string;
  branches: InspectorProps['tree']['branches'];
  onOpenTask: InspectorProps['onOpenTask'];
}) {
  if (tab === messages.summary)
    return (
      <>
        {renderSection(messages.description, <p>{task.description || messages.noDescription}</p>)}
        {renderSection(
          messages.statusHeading,
          <TaskStatusIndicator status={task.status} kind="labelled" />,
        )}
        {renderSection(messages.updated, <p>{formatDate(task.updatedAt)}</p>)}
      </>
    );
  if (tab === messages.dependencies)
    return renderDependencyList(
      task.dependencies ?? [],
      branches,
      onOpenTask,
      messages.noDependencies,
    );
  if (tab === messages.activity)
    return renderSection(
      messages.activity,
      <p>{messages.taskLastUpdated(formatDate(task.updatedAt))}</p>,
    );
  return (
    <p className="inspector-empty">
      {tab === messages.criteria
        ? messages.noCriteria
        : tab === messages.decisions
          ? messages.noDecisions
          : messages.noEvidence}
    </p>
  );
}

function renderDependencyList(
  keys: string[],
  branches: InspectorProps['tree']['branches'],
  onOpenTask: InspectorProps['onOpenTask'],
  empty: string,
) {
  if (!keys.length) return <p className="inspector-empty">{empty}</p>;
  return (
    <ul className="inspector-dependencies">
      {keys.map((key) => {
        const task = branches
          .flatMap((branch) => branch.tasks)
          .find((item) => item.roadmapTaskKey === key);
        return (
          <li key={key}>
            {task ? (
              <button type="button" onClick={() => onOpenTask(task.id)}>
                {task.title}
              </button>
            ) : (
              <span>{key}</span>
            )}
            <small>{messages.dependencyKey(key)}</small>
          </li>
        );
      })}
    </ul>
  );
}
function renderSection(title: string, children: React.ReactNode) {
  return (
    <section className="inspector-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
function formatDate(date: string) {
  return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(date),
  );
}
