import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { BranchSectionStatus, ProjectStatusSectionsProps } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { BranchNode } from './BranchNode.js';
import { getBranchSectionStatus } from './branchSectionStatus.js';

const sectionOrder: BranchSectionStatus[] = ['active', 'pending', 'completed'];

export function ProjectStatusSections(props: ProjectStatusSectionsProps) {
  const [collapsed, setCollapsed] = useState<Set<BranchSectionStatus>>(
    () => new Set(['completed']),
  );
  const roots = props.tree.branches.filter((branch) => !branch.parentId);
  const treeProps = {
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

  return (
    <div className="status-sections">
      {sectionOrder.map((status) => {
        const branches = roots.filter(
          (branch) => getBranchSectionStatus(branch.id, props.tree.branches) === status,
        );
        return (
          <section className={`project-section project-section-${status}`} key={status}>
            <button
              className="project-section-heading"
              type="button"
              aria-expanded={!collapsed.has(status)}
              onClick={() => toggleSection(status, setCollapsed)}
            >
              {collapsed.has(status) ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
              <span>{messages.sectionNames[status]}</span>
              <span className="project-section-count">{branches.length}</span>
            </button>
            <p className="project-section-help">{messages.sectionHelp[status]}</p>
            {!collapsed.has(status) ? (
              <>
                {branches.length ? (
                  <div className="tree-list">
                    {branches.map((branch) => (
                      <BranchNode key={branch.id} branch={branch} {...treeProps} />
                    ))}
                  </div>
                ) : (
                  <p className="project-section-empty">{messages.sectionEmpty[status]}</p>
                )}
              </>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

function toggleSection(
  status: BranchSectionStatus,
  setCollapsed: React.Dispatch<React.SetStateAction<Set<BranchSectionStatus>>>,
) {
  setCollapsed((current) => {
    const next = new Set(current);
    if (current.has(status)) next.delete(status);
    else next.add(status);
    return next;
  });
}
