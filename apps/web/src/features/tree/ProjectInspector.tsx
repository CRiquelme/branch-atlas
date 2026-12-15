import { useState } from 'react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { ProjectInspectorProps } from '../../types/index.js';
import { BranchInspectorPanel } from './BranchInspectorPanel.js';
import { InspectorTabList } from './InspectorTabList.js';
import { TaskInspectorPanel } from './TaskInspectorPanel.js';

export function ProjectInspector(props: ProjectInspectorProps) {
  const selected = getSelected(props);
  const [selectedTab, setSelectedTab] = useState<{ kind: 'branch' | 'task'; label: string }>({
    kind: selected?.kind ?? 'branch',
    label: messages.summary,
  });
  const active =
    selected && selectedTab.kind === selected.kind ? selectedTab.label : messages.summary;
  const setActive = (label: string) => {
    if (selected) setSelectedTab({ kind: selected.kind, label });
  };

  return (
    <aside
      className="inspector-panel instrument-inspector-panel"
      aria-label={messages.inspector}
      tabIndex={0}
    >
      <div className="eyebrow">{messages.inspector}</div>
      {!selected ? <p className="inspector-empty">{messages.inspectorEmpty}</p> : null}
      {selected?.kind === 'branch'
        ? renderBranch({ ...props, branchId: selected.id, active, setActive })
        : null}
      {selected?.kind === 'task'
        ? renderTask({ ...props, taskId: selected.id, active, setActive })
        : null}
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
  onOpenTask,
  active,
  setActive,
}: ProjectInspectorProps & {
  branchId: string;
  active: string;
  setActive: (label: string) => void;
}) {
  const branch = tree.branches.find((item) => item.id === branchId);
  if (!branch) return null;
  const tabs = [messages.summary, messages.externalDependencies, messages.activity];
  return (
    <div className="inspector-body">
      <p className="inspector-kind">{messages.inspectorBranch}</p>
      <h2 className="inspector-title">{branch.name}</h2>
      <InspectorTabList
        labels={tabs}
        active={active}
        setActive={setActive}
        label={messages.branchTabs}
      />
      <div role="tabpanel" className="inspector-tab-panel">
        <BranchInspectorPanel
          branch={branch}
          tab={active}
          branches={tree.branches}
          projectDescription={tree.project.description ?? ''}
          onOpenBranch={onOpenBranch}
          onOpenTask={onOpenTask}
        />
      </div>
      <div className="inspector-actions">
        <Button onClick={() => onOpenBranch(branch.id)}>{messages.openDetails}</Button>
      </div>
    </div>
  );
}

function renderTask({
  tree,
  taskId,
  onOpenTask,
  onSelectNode,
  active,
  setActive,
}: ProjectInspectorProps & {
  taskId: string;
  active: string;
  setActive: (label: string) => void;
}) {
  const task = tree.branches.flatMap((branch) => branch.tasks).find((item) => item.id === taskId);
  if (!task) return null;
  const tabs = [
    messages.summary,
    messages.criteria,
    messages.dependencies,
    messages.decisions,
    messages.evidence,
    messages.activity,
  ];
  return (
    <div className="inspector-body">
      <p className="inspector-kind">{messages.inspectorTask}</p>
      <h2 className="inspector-title">{task.title}</h2>
      <InspectorTabList
        labels={tabs}
        active={active}
        setActive={setActive}
        label={messages.taskTabs}
      />
      <div role="tabpanel" className="inspector-tab-panel">
        <TaskInspectorPanel
          task={task}
          tab={active}
          branches={tree.branches}
          onOpenTask={onOpenTask}
        />
      </div>
      <div className="inspector-actions">
        <Button onClick={() => onSelectNode({ kind: 'branch', id: task.branchId })}>
          {messages.inspectorBranch}
        </Button>
      </div>
    </div>
  );
}
