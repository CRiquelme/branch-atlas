import type { ProjectViewContentProps } from '../../types/index.js';
import { ProjectAlternateViews } from './ProjectAlternateViews.js';
import { ProjectStatusSections } from './ProjectStatusSections.js';
import { useSelectedProjectView } from './useSelectedProjectView.js';
import { useMemo } from 'react';
import { filterExplorationBranches, getFocusContextIds } from './exploration.js';

export function ProjectViewContent(props: ProjectViewContentProps) {
  const view = useSelectedProjectView();
  const branches = useMemo(
    () =>
      filterExplorationBranches(props.tree, {
        query: props.query,
        branchFilter: props.branchFilter,
      }),
    [props.tree, props.query, props.branchFilter],
  );
  const focusContextIds = useMemo(
    () => getFocusContextIds(props.tree, props.focusBranchId),
    [props.tree, props.focusBranchId],
  );
  const collapsedBranchIds = useMemo(() => {
    const active = Boolean(
      props.query?.trim() ||
      (props.branchFilter && props.branchFilter !== 'all') ||
      props.focusBranchId,
    );
    if (!active) return props.collapsedBranchIds;
    const expanded = new Set(props.collapsedBranchIds);
    const expandIds = props.focusBranchId
      ? focusContextIds
      : new Set(branches.map((branch) => branch.id));
    for (const id of expandIds ?? []) expanded.delete(id);
    for (const branch of branches)
      if (expandIds?.has(branch.id) && branch.parentId) expanded.delete(branch.parentId);
    return expanded;
  }, [
    branches,
    focusContextIds,
    props.branchFilter,
    props.collapsedBranchIds,
    props.focusBranchId,
    props.query,
  ]);
  const tree = useMemo(() => ({ ...props.tree, branches }), [props.tree, branches]);
  const contentProps = { ...props, tree, focusContextIds, collapsedBranchIds };
  return (
    <div className={props.compact ? 'exploration-content is-compact' : 'exploration-content'}>
      {view === 'status' ? (
        <ProjectStatusSections {...contentProps} />
      ) : (
        <ProjectAlternateViews {...contentProps} view={view} />
      )}
    </div>
  );
}
