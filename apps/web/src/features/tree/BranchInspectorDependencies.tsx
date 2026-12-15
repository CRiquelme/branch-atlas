import { messages } from '../../i18n/es.js';
import type { InspectorProps } from '../../types/index.js';
import { getSubtreeTasks, renderSection } from './BranchInspectorHelpers.js';

export function renderDependencies(
  branch: InspectorProps['tree']['branches'][number],
  branches: InspectorProps['tree']['branches'],
  onOpenTask: InspectorProps['onOpenTask'],
) {
  const subtreeTasks = getSubtreeTasks(branch.id, branches);
  const internalKeys = new Set(
    subtreeTasks.map((task) => task.roadmapTaskKey).filter((key): key is string => Boolean(key)),
  );
  const allTasks = branches.flatMap((item) => item.tasks);
  const requiredKeys = [...new Set(subtreeTasks.flatMap((task) => task.dependencies ?? []))].filter(
    (key) => !internalKeys.has(key),
  );
  const requires = requiredKeys.map((key) => {
    const task = allTasks.find((item) => item.roadmapTaskKey === key);
    return task ? { task } : { label: messages.dependencyUnknown };
  });
  const requiredIds = new Set(requires.map((item) => item.task?.id).filter(Boolean));
  const unlocks = allTasks
    .filter(
      (task) =>
        !internalKeys.has(task.roadmapTaskKey ?? '') &&
        !requiredIds.has(task.id) &&
        (task.dependencies ?? []).some((key) => internalKeys.has(key)),
    )
    .map((task) => ({ task }));

  if (!requires.length && !unlocks.length)
    return <p className="inspector-empty">{messages.noExternalDependencies}</p>;
  return (
    <>
      {renderSection(
        messages.requires,
        renderDependencyItems(requires, onOpenTask, messages.noRequiredDependencies),
      )}
      {renderSection(
        messages.unlocks,
        renderDependencyItems(unlocks, onOpenTask, messages.noUnlockedDependencies),
      )}
    </>
  );
}

function renderDependencyItems(
  items: Array<{
    task?: InspectorProps['tree']['branches'][number]['tasks'][number];
    label?: string;
  }>,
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
