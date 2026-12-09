import { useState } from 'react';
import { messages } from '../../i18n/es.js';
import type { InspectorProps } from '../../types/index.js';
import { BranchInspectorPanel } from './BranchInspectorPanel.js';
import { InspectorDialog } from './InspectorDialog.js';
import { TaskInspectorPanel } from './TaskInspectorPanel.js';

export function DetailInspector(props: InspectorProps) {
  const [selectedTab, setSelectedTab] = useState<{
    kind: InspectorProps['selection']['kind'];
    label: string;
  }>({
    kind: props.selection.kind,
    label: messages.summary,
  });
  const active = resolveActiveTab({
    selectedTab,
    selectedKind: props.selection.kind,
  });
  const setActive = (label: string) => setSelectedTab({ kind: props.selection.kind, label });
  const task = findSelectedTask(props);
  const branch = findSelectedBranch(props);
  if (!task && !branch) return null;
  const isTask = task !== undefined;
  const tabs = getTabs(isTask);
  const content = isTask ? (
    <TaskInspectorPanel
      task={task}
      tab={active}
      branches={props.tree.branches}
      onOpenTask={props.onOpenTask}
    />
  ) : (
    <BranchInspectorPanel
      branch={branch!}
      tab={active}
      branches={props.tree.branches}
      projectDescription={props.tree.project.description ?? ''}
      onOpenBranch={props.onOpenBranch}
      onOpenTask={props.onOpenTask}
    />
  );
  return (
    <InspectorDialog
      title={task?.title ?? branch?.name ?? ''}
      kind={isTask ? messages.task : messages.branchDetails}
      tabs={tabs}
      active={active}
      setActive={setActive}
      onClose={props.onClose}
    >
      {content}
    </InspectorDialog>
  );
}

function findSelectedTask(props: InspectorProps) {
  return props.selection.kind === 'task'
    ? props.tree.branches
        .flatMap((item) => item.tasks)
        .find((item) => item.id === props.selection.id)
    : undefined;
}
function findSelectedBranch(props: InspectorProps) {
  return props.selection.kind === 'branch'
    ? props.tree.branches.find((item) => item.id === props.selection.id)
    : undefined;
}
function getTabs(isTask: boolean) {
  return isTask
    ? [
        messages.summary,
        messages.criteria,
        messages.dependencies,
        messages.decisions,
        messages.evidence,
        messages.activity,
      ]
    : [messages.summary, messages.externalDependencies, messages.activity];
}

function resolveActiveTab({
  selectedTab,
  selectedKind,
}: {
  selectedTab: { kind: InspectorProps['selection']['kind']; label: string };
  selectedKind: InspectorProps['selection']['kind'];
}) {
  return selectedTab.kind === selectedKind ? selectedTab.label : messages.summary;
}
