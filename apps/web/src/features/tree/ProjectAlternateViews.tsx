import type { ProjectAlternateViewProps } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { BranchNode } from './BranchNode.js';
import { GoalBranch } from './GoalBranch.js';

export function ProjectAlternateViews(props: ProjectAlternateViewProps) {
  if (props.view === 'tree') {
    const roots = props.tree.branches.filter((branch) => !branch.parentId);
    return roots.length ? (
      <div className="tree-list tree-view-list">
        {roots.map((branch) => (
          <BranchNode key={branch.id} branch={branch} {...branchProps(props)} />
        ))}
      </div>
    ) : (
      <p className="alternate-empty">{messages.noBranchDescription}</p>
    );
  }

  const described = props.tree.branches.filter((branch) => branch.description?.trim());
  const undescribed = props.tree.branches.filter((branch) => !branch.description?.trim());
  return (
    <div className="goal-view">
      {[
        {
          title: messages.goalPresent,
          help: messages.goalPresentEmpty,
          sectionHelp: messages.goalSectionHelp.present,
          branches: described,
        },
        {
          title: messages.goalMissing,
          help: messages.goalMissingEmpty,
          sectionHelp: messages.goalSectionHelp.missing,
          branches: undescribed,
        },
      ].map((group) => (
        <section className="goal-section" key={group.title}>
          <h2>
            {group.title}
            <span>{group.branches.length}</span>
          </h2>
          <p className="goal-section-help">{group.sectionHelp}</p>
          {group.branches.length ? (
            group.branches.map((branch) => (
              <GoalBranch key={branch.id} branch={branch} {...props} />
            ))
          ) : (
            <p className="alternate-empty">{group.help}</p>
          )}
        </section>
      ))}
    </div>
  );
}

function branchProps(props: ProjectAlternateViewProps) {
  return {
    branches: props.tree.branches,
    collapsedBranchIds: props.collapsedBranchIds,
    selectedNode: props.selectedNode,
    onSelectNode: props.onSelectNode,
    onToggleBranch: props.onToggleBranch,
    onCreateChildBranch: props.onCreateChildBranch,
    onCreateTask: props.onCreateTask,
    onOpenBranch: props.onOpenBranch,
    onOpenTask: props.onOpenTask,
    onUpdateTaskStatus: props.onUpdateTaskStatus,
    disabled: props.busy,
    focusContextIds: props.focusContextIds,
  };
}
