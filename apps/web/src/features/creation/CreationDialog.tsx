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

function renderDialogHeading({ target }: Pick<CreationDialogProps, 'target'>) {
  const title =
    target.kind === 'project'
      ? messages.createProject
      : target.kind === 'root-branch'
        ? messages.createBranch
        : target.kind === 'child-branch'
          ? messages.createSubbranch
          : messages.createTask;
  return (
    <div className="modal-heading">
      <Dialog.Title asChild>
        <h2>{title}</h2>
      </Dialog.Title>
      <Dialog.Close asChild>
        <Button type="button" className="icon-button" aria-label={messages.closeDialog}>
          <X size={14} aria-hidden="true" />
        </Button>
      </Dialog.Close>
    </div>
  );
}

function renderDialogErrors({
  error,
  validationError,
  onDismissError: onDismiss,
}: Pick<CreationDialogProps, 'error' | 'onDismissError'> & { validationError: string }) {
  return (
    <>
      {error ? (
        <div className="error-banner" role="alert">
          {error}
          <Button type="button" onClick={onDismiss} aria-label={messages.closeError}>
            <X size={14} aria-hidden="true" />
          </Button>
        </div>
      ) : null}
      {validationError ? (
        <div className="error-banner" role="alert">
          {validationError}
        </div>
      ) : null}
    </>
  );
}

function renderDialogActions({
  target,
  busy,
  onClose,
}: Pick<CreationDialogProps, 'target' | 'busy' | 'onClose'>) {
  const label =
    target.kind === 'project'
      ? messages.createProject
      : target.kind === 'root-branch' || target.kind === 'child-branch'
        ? messages.createBranch
        : messages.createTask;
  return (
    <div className="form-actions">
      <Button type="button" onClick={onClose}>
        {messages.cancel}
      </Button>
      <Button variant="primary" type="submit" disabled={busy}>
        {busy ? <LoaderCircle size={15} className="spinner" /> : null}
        {label}
      </Button>
    </div>
  );
}

export default CreationDialog;
