import { LoaderCircle, X } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { Dialog } from '../../components/ui/dialog.js';
import { messages } from '../../i18n/es.js';
import type { CreationDialogProps } from '../../types/index.js';
import { CreationFields } from './CreationFields.js';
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
  const title =
    target.kind === 'project'
      ? messages.createProject
      : target.kind === 'root-branch'
        ? messages.createBranch
        : target.kind === 'child-branch'
          ? messages.createSubbranch
          : messages.createTask;
  const closeDialog = (open: boolean) => {
    if (!open) onClose();
  };
  const restoreFocus = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    restoreFocusTarget()?.focus();
  };

  return (
    <Dialog.Root open onOpenChange={closeDialog}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop" />
        <Dialog.Content
          className="modal"
          aria-describedby={undefined}
          onCloseAutoFocus={restoreFocus}
        >
          <div className="modal-heading">
            <Dialog.Title asChild>
              <h2>{title}</h2>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button type="button" className="icon-button" aria-label={messages.closeDialog}>
                {/* eslint-disable-next-line react/jsx-max-depth -- Pendiente dividir la estructura del diálogo. */}
                <X size={14} aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <p className="dialog-help">{messages.dialogHelp(target.kind)}</p>
          {error ? (
            <div className="error-banner" role="alert">
              {error}
              <Button type="button" onClick={onDismissError} aria-label={messages.closeError}>
                <X size={14} aria-hidden="true" />
              </Button>
            </div>
          ) : null}
          {validationError ? (
            <div className="error-banner" role="alert">
              {validationError}
            </div>
          ) : null}
          <form className="form-stack" onSubmit={handleSubmit}>
            <CreationFields target={target} parentBranchName={parentBranchName} />
            <div className="form-actions">
              <Button type="button" onClick={onClose}>
                {messages.cancel}
              </Button>
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? <LoaderCircle size={15} className="spinner" /> : null}
                {target.kind === 'project'
                  ? messages.createProject
                  : target.kind === 'root-branch' || target.kind === 'child-branch'
                    ? messages.createBranch
                    : messages.createTask}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default CreationDialog;
