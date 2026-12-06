import { type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog } from "../../components/ui/dialog.js";
import { Input } from "../../components/ui/input.js";
import { Label } from "../../components/ui/label.js";
import { messages } from "../../i18n/es.js";
import type { CreationDialogProps } from "../../types/index.js";
import { LoaderCircle } from "lucide-react";
import { Button } from "../../components/ui/button.js";

function Modal({
  title,
  onClose,
  restoreFocusTarget,
  children,
}: {
  title: string;
  onClose: () => void;
  restoreFocusTarget: () => HTMLElement | null;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop" />
        <Dialog.Content
          className="modal"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocusTarget()?.focus();
          }}
        >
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
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function readTextField(formData: FormData, fieldName: string) {
  const value = formData.get(fieldName);
  return typeof value === "string" ? value : "";
}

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
  const title =
    target.kind === "project"
      ? messages.createProject
      : target.kind === "root-branch"
        ? messages.createBranch
        : target.kind === "child-branch"
          ? messages.createSubbranch
          : messages.createTask;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    if (target.kind === "project") {
      const description = readTextField(data, "description");
      onSubmit({
        kind: "project",
        name: readTextField(data, "name"),
        ...(description ? { description } : {}),
      });
      return;
    }

    if (target.kind === "root-branch" || target.kind === "child-branch") {
      onSubmit({
        kind: "branch",
        name: readTextField(data, "name"),
        parentBranchId:
          target.kind === "child-branch" ? target.parentBranchId : null,
      });
      return;
    }

    const description = readTextField(data, "description");
    onSubmit({
      kind: "task",
      branchId: target.branchId,
      title: readTextField(data, "title"),
      ...(description ? { description } : {}),
    });
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      restoreFocusTarget={restoreFocusTarget}
    >
      {error && (
        <div className="error-banner" role="alert">
          {error}
          <Button type="button" onClick={onDismissError} aria-label={messages.closeError}><X size={14} aria-hidden="true" /></Button>
        </div>
      )}
      <form className="form-stack" onSubmit={handleSubmit}>
        {target.kind === "project" && (
          <>
            <Label>
              {messages.name}
              <Input
                name="name"
                required
                maxLength={120}
                autoFocus
                placeholder={messages.projectPlaceholder}
              />
            </Label>
            <Label>
              {messages.description} <span className="optional">{messages.optional}</span>
              <textarea
                name="description"
                rows={3}
                maxLength={2000}
                placeholder={messages.goalPlaceholder}
              />
            </Label>
          </>
        )}
        {(target.kind === "root-branch" ||
          target.kind === "child-branch") && (
          <>
            <Label>
              {messages.branchName}
              <Input
                name="name"
                required
                maxLength={120}
                autoFocus
                placeholder={messages.branchPlaceholder}
              />
            </Label>
            {target.kind === "child-branch" && (
              <p className="parent-hint">
                {messages.parentBranch(parentBranchName)}
              </p>
            )}
          </>
        )}
        {target.kind === "task" && (
          <>
            <Label>
              {messages.taskTitle}
              <Input
                name="title"
                required
                maxLength={180}
                autoFocus
                placeholder={messages.taskPlaceholder}
              />
            </Label>
            <Label>
              {messages.description} <span className="optional">{messages.optional}</span>
              <textarea
                name="description"
                rows={3}
                maxLength={4000}
                placeholder={messages.contextPlaceholder}
              />
            </Label>
          </>
        )}
        <div className="form-actions">
          <Button type="button" onClick={onClose}>
            {messages.cancel}
          </Button>
          <Button variant="primary" type="submit" disabled={busy}>
            {busy && <LoaderCircle size={15} className="spinner" />}
            {target.kind === "project"
              ? messages.createProject
              : target.kind === "root-branch" ||
                  target.kind === "child-branch"
                ? messages.createBranch
                : messages.createTask}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
