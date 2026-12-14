import { Dialog } from '../../components/ui/dialog.js';
import { messages } from '../../i18n/es.js';
import type { CreationDialogProps } from '../../types/index.js';
import { CreationFields } from './CreationFields.js';
import {
  renderDialogActions,
  renderDialogErrors,
  renderDialogHeading,
} from './CreationDialogSections.js';
import { useCreationDialog } from './useCreationDialog.js';

export function CreationDialog({
  target,
  busy,
  error,
  parentBranchName,
  restoreFocusTarget,
  onClose,
  onDismissError,
  onSubmit,
}: CreationDialogProps) {
  const { validationError, handleSubmit } = useCreationDialog({ target, onSubmit });
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop" />
        <Dialog.Content
          className="modal"
          aria-describedby={undefined}
          onCloseAutoFocus={handleRestoreFocus(restoreFocusTarget)}
        >
          {renderDialogHeading({ target })}
          <p className="dialog-help">{messages.dialogHelp(target.kind)}</p>
          {renderDialogErrors({ error, validationError, onDismissError })}
          <form className="form-stack" onSubmit={handleSubmit}>
            <CreationFields target={target} parentBranchName={parentBranchName} />
            {renderDialogActions({ target, busy, onClose })}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function handleRestoreFocus(restoreFocusTarget: CreationDialogProps['restoreFocusTarget']) {
  return (event: { preventDefault: () => void }) => {
    event.preventDefault();
    restoreFocusTarget()?.focus();
  };
}

export default CreationDialog;
