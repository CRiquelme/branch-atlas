import { CreationDialog } from '../creation/CreationDialog.js';
import { BranchDetailSheet } from '../tree/BranchDetailSheet.js';
import type { CreationTarget, WorkspaceState } from '../../types/index.js';

export function WorkspaceDialogs({
  workspace,
  openBranchId,
  onOpenBranch,
}: {
  workspace: WorkspaceState;
  openBranchId: string | null;
  onOpenBranch: (branchId: string | null) => void;
}) {
  const target = workspace.creation.target;
  return (
    <>
      {target ? (
        <CreationDialog
          target={target}
          busy={workspace.busy}
          error={workspace.creation.error}
          parentBranchName={getParentBranchName(workspace, target)}
          restoreFocusTarget={workspace.creation.restoreFocusTarget}
          onClose={workspace.creation.close}
          onDismissError={workspace.dismissError}
          onSubmit={workspace.creation.submit}
        />
      ) : null}
      {workspace.tree && openBranchId ? (
        <BranchDetailSheet
          tree={workspace.tree}
          branchId={openBranchId}
          onClose={() => onOpenBranch(null)}
          onOpenBranch={onOpenBranch}
        />
      ) : null}
    </>
  );
}

function getParentBranchName(workspace: WorkspaceState, target: CreationTarget | null) {
  return target?.kind === 'child-branch'
    ? (workspace.tree?.branches.find((branch) => branch.id === target.parentBranchId)?.name ?? null)
    : null;
}
