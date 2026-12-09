import { GitBranch } from 'lucide-react';
import { messages } from '../../i18n/es.js';
import type { InspectorProps } from '../../types/index.js';

export function renderBranchStatus() {
  return renderSection(
    `${messages.pullRequest} · ${messages.localCi}`,
    <>
      <p>{messages.branchStatusHelp}</p>
      <p className="status-summary">
        <span>
          {messages.pullRequest}: <b>{messages.statusUnavailable}</b>
        </span>
        <span>
          {messages.localCi}: <b>{messages.statusUnavailable}</b>
        </span>
      </p>
    </>,
  );
}
export function renderBranchTasks(
  tasks: InspectorProps['tree']['branches'][number]['tasks'],
  onOpenTask: InspectorProps['onOpenTask'],
) {
  return (
    <ul className="inspector-dependencies">
      {tasks.length ? (
        tasks.map((task) => (
          <li key={task.id}>
            <button type="button" onClick={() => onOpenTask(task.id)}>
              {task.title}
            </button>
            <small>{messages.taskStatuses[task.status]}</small>
          </li>
        ))
      ) : (
        <li>{messages.noTasksForBranch}</li>
      )}
    </ul>
  );
}
export function renderChildren(
  branchId: string,
  branches: InspectorProps['tree']['branches'],
  onOpenBranch: InspectorProps['onOpenBranch'],
) {
  return (
    <ul className="inspector-dependencies">
      {branches
        .filter((item) => item.parentId === branchId)
        .map((child) => (
          <li key={child.id}>
            <button type="button" onClick={() => onOpenBranch(child.id)}>
              <GitBranch size={14} />
              {child.name}
            </button>
          </li>
        ))}
    </ul>
  );
}
export function renderActivity(
  tasks: InspectorProps['tree']['branches'][number]['tasks'],
  onOpenTask: InspectorProps['onOpenTask'],
) {
  const ordered = [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return ordered.length ? (
    <ul className="inspector-dependencies">
      {ordered.map((task) => (
        <li key={task.id}>
          <button type="button" onClick={() => onOpenTask(task.id)}>
            {task.title}
          </button>
          <small>{messages.taskLastUpdated(formatDate(task.updatedAt))}</small>
        </li>
      ))}
    </ul>
  ) : (
    <p className="inspector-empty">{messages.noBranchActivity}</p>
  );
}
export function renderDependencies(
  branch: InspectorProps['tree']['branches'][number],
  branches: InspectorProps['tree']['branches'],
  onOpenTask: InspectorProps['onOpenTask'],
) {
  const subtreeTasks = getSubtreeTasks(branch.id, branches);
  const internalKeys = new Set(
    subtreeTasks.map((task) => task.roadmapTaskKey).filter((key): key is string => Boolean(key)),
  );
  const keys = [...new Set(subtreeTasks.flatMap((task) => task.dependencies ?? []))].filter(
    (key) => !internalKeys.has(key),
  );
  if (!keys.length) return <p className="inspector-empty">{messages.noExternalDependencies}</p>;
  return (
    <ul className="inspector-dependencies">
      {keys.map((key) => {
        const task = branches
          .flatMap((item) => item.tasks)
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
export function renderSection(title: string, children: React.ReactNode) {
  return (
    <section className="inspector-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('es');
}

export function getSubtreeTasks(branchId: string, branches: InspectorProps['tree']['branches']) {
  const collected: InspectorProps['tree']['branches'][number]['tasks'][number][] = [];
  const pending = [branchId];
  const seen = new Set<string>();
  while (pending.length) {
    const currentId = pending.pop();
    if (!currentId || seen.has(currentId)) continue;
    seen.add(currentId);
    const branch = branches.find((item) => item.id === currentId);
    if (branch) collected.push(...branch.tasks);
    pending.push(...branches.filter((item) => item.parentId === currentId).map((item) => item.id));
  }
  return collected;
}
