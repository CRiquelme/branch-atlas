import { messages } from '../../i18n/es.js';
import type { InspectorProps } from '../../types/index.js';
import { renderDependencies } from './BranchInspectorDependencies.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';
import {
  getSubtreeTasks,
  renderActivity,
  renderBranchStatus,
  renderBranchTasks,
  renderChildren,
  renderSection,
} from './BranchInspectorHelpers.js';

export function BranchInspectorPanel({
  branch,
  tab,
  branches,
  onOpenBranch,
  onOpenTask,
  projectDescription,
}: {
  branch: InspectorProps['tree']['branches'][number];
  tab: string;
  branches: InspectorProps['tree']['branches'];
  onOpenBranch: InspectorProps['onOpenBranch'];
  onOpenTask: InspectorProps['onOpenTask'];
  projectDescription?: string;
}) {
  if (tab === messages.summary)
    return (
      <>
        <BranchKindIndicator kind={branch.branchKind} />
        {renderSection(messages.description, <p>{branch.description || messages.noDescription}</p>)}
        {renderSection(messages.branchGoal, <p>{projectDescription || messages.noProjectGoal}</p>)}
        {renderBranchStatus()}
        {renderSection(messages.branchTasks, renderBranchTasks(branch.tasks, onOpenTask))}
        {renderSection(messages.branchChildren, renderChildren(branch.id, branches, onOpenBranch))}
      </>
    );
  if (tab === messages.activity)
    return renderActivity(getSubtreeTasks(branch.id, branches), onOpenTask);
  return renderDependencies(branch, branches, onOpenTask);
}
