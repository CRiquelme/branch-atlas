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
  if (tab === messages.dependencies) return renderDependencies(task, branches, onOpenTask);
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

function renderDependencies(
  task: Task,
  branches: InspectorProps['tree']['branches'],
  onOpenTask: InspectorProps['onOpenTask'],
) {
  const allTasks = branches.flatMap((branch) => branch.tasks);
  const requires = resolveTasks(task.dependencies ?? [], allTasks);
  const requiredIds = new Set(requires.map((item) => item.task?.id).filter(Boolean));
  const unlocks = task.roadmapTaskKey
    ? allTasks.filter(
        (item) =>
          item.id !== task.id &&
          !requiredIds.has(item.id) &&
          (item.dependencies ?? []).includes(task.roadmapTaskKey!),
      )
    : [];
  return (
    <>
      {renderSection(
        messages.requires,
        renderDependencyList(requires, onOpenTask, messages.noRequiredDependencies),
      )}
      {renderSection(
        messages.unlocks,
        renderDependencyList(
          unlocks.map((item) => ({ task: item })),
          onOpenTask,
          messages.noUnlockedDependencies,
        ),
      )}
    </>
  );
}

function resolveTasks(keys: string[], allTasks: Task[]): Array<{ task?: Task; label?: string }> {
  return keys.map((key) => {
    const task = allTasks.find((item) => item.roadmapTaskKey === key);
    return task ? { task } : { label: messages.dependencyUnknown };
  });
}

function renderDependencyList(
  items: Array<{ task?: Task; label?: string }>,
  onOpenTask: InspectorProps['onOpenTask'],
  empty: string,
) {
  if (!items.length) return <p className="inspector-empty">{empty}</p>;
  return (
    <ul className="inspector-dependencies">
      {items.map((item, index) => (
        <li key={item.task?.id ?? `${item.label ?? 'dep'}-${index}`}>
          {item.task ? (
            <button type="button" onClick={() => onOpenTask(item.task!.id)}>
              {item.task.title}
            </button>
          ) : (
            <span>{item.label ?? messages.dependencyUnknown}</span>
          )}
        </li>
      ))}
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
