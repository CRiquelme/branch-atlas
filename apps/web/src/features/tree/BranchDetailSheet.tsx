import { Dialog } from '../../components/ui/dialog.js';
import { messages } from '../../i18n/es.js';
import type { BranchDetailSheetProps } from '../../types/index.js';
import {
  renderBranchDetailChildren,
  renderBranchDetailDescription,
  renderBranchDetailGoal,
  renderBranchDetailHeader,
  renderBranchDetailStatus,
  renderBranchDetailTasks,
} from './BranchDetailSections.js';

export function BranchDetailSheet({
  tree,
  branchId,
  onClose,
  onOpenBranch,
}: BranchDetailSheetProps) {
  const branch = tree.branches.find((item) => item.id === branchId);
  if (!branch) return null;
  const children = tree.branches.filter((item) => item.parentId === branch.id);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop sheet-backdrop" />
        <Dialog.Content className="branch-sheet" aria-describedby="branch-sheet-help">
          {renderBranchDetailHeader(branch.name)}
          <p id="branch-sheet-help" className="sheet-help">
            {messages.branchSectionHelp}
          </p>
          {renderBranchDetailDescription(branch.description)}
          {renderBranchDetailGoal(tree.project.description)}
          {renderBranchDetailStatus()}
          {renderBranchDetailTasks(branch.tasks)}
          {renderBranchDetailChildren(children, onOpenBranch)}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
