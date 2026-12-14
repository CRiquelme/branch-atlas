import { useMemo, useState } from 'react';
import type { BranchFilter, ProjectTreeReadyProps } from '../../types/index.js';
import { ProjectTreeToolbar } from './ProjectTreeToolbar.js';
import { EmptyProjectTree } from './EmptyProjectTree.js';
import { ProjectInstrumentLayout } from './ProjectInstrumentLayout.js';

export function ProjectTreeControls(props: ProjectTreeReadyProps) {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('all');
  const [focusBranchId, setFocusBranchId] = useState('');
  const [compact, setCompact] = useState(false);
  const branchIds = useMemo(
    () => props.tree.branches.map((branch) => branch.id),
    [props.tree.branches],
  );
  const toggleAll = () =>
    toggleAllBranches(branchIds, props.collapsedBranchIds, props.onToggleBranch);

  return (
    <>
      <ProjectTreeToolbar
        branchCount={props.tree.branches.length}
        branches={props.tree.branches}
        query={[query, setQuery]}
        branchFilter={[branchFilter, setBranchFilter]}
        focusBranchId={[focusBranchId, setFocusBranchId]}
        compact={[compact, setCompact]}
        onToggleAll={toggleAll}
      />
      {props.tree.branches.length ? (
        <ProjectInstrumentLayout
          {...props}
          query={query}
          branchFilter={branchFilter}
          focusBranchId={focusBranchId}
          compact={compact}
        />
      ) : (
        <EmptyProjectTree {...props} />
      )}
    </>
  );
}

function toggleAllBranches(
  branchIds: string[],
  collapsedBranchIds: Set<string>,
  onToggleBranch: (branchId: string) => void,
) {
  const shouldCollapse = branchIds.some((id) => !collapsedBranchIds.has(id));
  for (const id of branchIds) {
    if (collapsedBranchIds.has(id) !== shouldCollapse) onToggleBranch(id);
  }
}
