import { CreationDialog } from '../creation/CreationDialog.js';
import { DetailInspector } from '../tree/DetailInspector.js';
import type { CreationTarget, WorkspaceState } from '../../types/index.js';

export function WorkspaceDialogs({
  workspace,
  selection,
  onOpenBranch,
  onOpenTask,
  onClose,
}: {
  workspace: WorkspaceState;
  selection: { kind: 'branch' | 'task'; id: string } | null;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
  onClose: () => void;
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
      {workspace.tree && selection ? (
        <DetailInspector
          tree={workspace.tree}
          selection={selection}
          onClose={onClose}
          onOpenBranch={onOpenBranch}
          onOpenTask={onOpenTask}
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
