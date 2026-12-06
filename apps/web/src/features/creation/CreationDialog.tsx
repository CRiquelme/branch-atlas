import { type FormEvent, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { LoaderCircle } from "lucide-react";
import { Button } from "../../ui/button.js";

export type CreationTarget =
  | { kind: "project" }
  | { kind: "root-branch" }
  | { kind: "child-branch"; parentBranchId: string }
  | { kind: "task"; branchId: string };

export type CreationFormValues =
  | { kind: "project"; name: string; description?: string }
  | { kind: "branch"; name: string; parentBranchId: string | null }
  | {
      kind: "task";
      branchId: string;
      title: string;
      description?: string;
    };

type CreationDialogProps = {
  target: CreationTarget;
  busy: boolean;
  error: string;
  parentBranchName: string | null;
  restoreFocusTarget: () => HTMLElement | null;
  onClose: () => void;
  onDismissError: () => void;
  onSubmit: (values: CreationFormValues) => void;
};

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
              <button className="icon-button" aria-label="Cerrar">
                ×
              </button>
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
      ? "Crear proyecto"
      : target.kind === "root-branch"
        ? "Crear rama"
        : target.kind === "child-branch"
          ? "Crear subrama"
          : "Crear tarea";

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
          <button onClick={onDismissError} aria-label="Cerrar error">
            ×
          </button>
        </div>
      )}
      <form className="form-stack" onSubmit={handleSubmit}>
        {target.kind === "project" && (
          <>
            <label>
              Nombre
              <input
                name="name"
                required
                maxLength={120}
                autoFocus
                placeholder="Por ejemplo, Lanzamiento de producto"
              />
            </label>
            <label>
              Descripción <span className="optional">Opcional</span>
              <textarea
                name="description"
                rows={3}
                maxLength={2000}
                placeholder="¿Qué quieres lograr?"
              />
            </label>
          </>
        )}
        {(target.kind === "root-branch" ||
          target.kind === "child-branch") && (
          <>
            <label>
              Nombre de la rama
              <input
                name="name"
                required
                maxLength={120}
                autoFocus
                placeholder="Por ejemplo, Experiencia de usuario"
              />
            </label>
            {target.kind === "child-branch" && (
              <p className="parent-hint">
                Subrama de <strong>{parentBranchName}</strong>
              </p>
            )}
          </>
        )}
        {target.kind === "task" && (
          <>
            <label>
              Título de la tarea
              <input
                name="title"
                required
                maxLength={180}
                autoFocus
                placeholder="¿Qué hay que hacer?"
              />
            </label>
            <label>
              Descripción <span className="optional">Opcional</span>
              <textarea
                name="description"
                rows={3}
                maxLength={4000}
                placeholder="Añade contexto"
              />
            </label>
          </>
        )}
        <div className="form-actions">
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={busy}>
            {busy && <LoaderCircle size={15} className="spinner" />}
            {target.kind === "project"
              ? "Crear proyecto"
              : target.kind === "root-branch" ||
                  target.kind === "child-branch"
                ? "Crear rama"
                : "Crear tarea"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
