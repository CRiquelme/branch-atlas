import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { ProjectInspectorProps } from '../../types/index.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';

export function ProjectInspector(props: ProjectInspectorProps) {
  const selected = getSelected(props);
  return (
    <aside
      className="inspector-panel instrument-inspector-panel"
      aria-label={messages.inspector}
      tabIndex={0}
    >
      <div className="eyebrow">{messages.inspector}</div>
      {!selected ? <p className="inspector-empty">{messages.inspectorEmpty}</p> : null}
      {selected?.kind === 'branch' ? renderBranch({ ...props, branchId: selected.id }) : null}
      {selected?.kind === 'task' ? renderTask({ ...props, taskId: selected.id }) : null}
    </aside>
  );
}

function getSelected({ selectedNode, tree }: ProjectInspectorProps) {
  if (selectedNode?.kind === 'branch' && tree.branches.some((b) => b.id === selectedNode.id))
    return selectedNode;
  if (
    selectedNode?.kind === 'task' &&
    tree.branches.some((b) => b.tasks.some((t) => t.id === selectedNode.id))
  )
    return selectedNode;
  return null;
}

function renderBranch({
  tree,
  branchId,
  onOpenBranch,
}: ProjectInspectorProps & { branchId: string }) {
  const branch = tree.branches.find((item) => item.id === branchId);
  if (!branch) return null;
  return (
    <div className="inspector-body">
      <p className="inspector-kind">{messages.inspectorBranch}</p>
      <h2 className="inspector-title">{branch.name}</h2>
      <p className="inspector-copy">{branch.description || messages.noBranchDescriptionValue}</p>
      <dl className="inspector-meta">
        <div>
          <dt>{messages.branchHierarchy}</dt>
          <dd>{branch.parentId ? messages.branchTypeChild : messages.branchTypeRoot}</dd>
        </div>
        <div>
          <dt>{messages.branchKind}</dt>
          <dd>
            <BranchKindIndicator kind={branch.branchKind} />
          </dd>
        </div>
        <div>
          <dt>{messages.branchTasks}</dt>
          <dd>{branch.tasks.length}</dd>
        </div>
        <div>
          <dt>{messages.branchChildren}</dt>
          <dd>{tree.branches.filter((item) => item.parentId === branch.id).length}</dd>
        </div>
      </dl>
      <Button onClick={() => onOpenBranch(branch.id)}>{messages.openDetails}</Button>
    </div>
  );
}

function renderTask({ tree, taskId, onSelectNode }: ProjectInspectorProps & { taskId: string }) {
  const task = tree.branches.flatMap((branch) => branch.tasks).find((item) => item.id === taskId);
  if (!task) return null;
  const labels = (task.dependencies ?? []).map((key) => {
    const match = tree.branches
      .flatMap((branch) => branch.tasks)
      .find((item) => item.roadmapTaskKey === key);
    return match ? `${key} · ${match.title}` : key;
  });
  return (
    <div className="inspector-body">
      <p className="inspector-kind">{messages.inspectorTask}</p>
      <h2 className="inspector-title">{task.title}</h2>
      <p className="inspector-copy">{task.description || messages.noTasksForBranch}</p>
      <dl className="inspector-meta">
        <div>
          <dt>{messages.statusHeading}</dt>
          <dd>{messages.taskStatuses[task.status]}</dd>
        </div>
        <div>
          <dt>{messages.dependsOn}</dt>
          <dd>{labels.length ? labels.length : messages.noDependencies}</dd>
        </div>
      </dl>
      {labels.length ? renderDependencies(labels) : null}
      <Button onClick={() => onSelectNode({ kind: 'branch', id: task.branchId })}>
        {messages.inspectorBranch}
      </Button>
    </div>
  );
}

function renderDependencies(labels: string[]) {
  return (
    <div className="dependency-map" aria-label={messages.dependsOn}>
      <svg
        className="dependency-connectors"
        viewBox={`0 0 24 ${labels.length * 24}`}
        aria-hidden="true"
        focusable="false"
      >
        {labels.map((_, index) => {
          const y = index * 24 + 12;
          return <path key={y} d={`M2 2 V ${y} H 20`} />;
        })}
      </svg>
      <ul className="inspector-dependencies">
        {labels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    </div>
  );
}
