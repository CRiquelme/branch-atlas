import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronRight,
  CirclePlus,
  GitBranch,
  LoaderCircle,
  PanelsTopLeft,
} from "lucide-react";
import { Dialog } from "radix-ui";
import {
  TaskStatusSchema,
  type Branch,
  type Project,
  type ProjectTree,
  type Task,
  type TaskStatus,
} from "@branchatlas/shared";
import { api } from "./lib/api.js";
import { Button } from "./ui/button.js";

const labels: Record<TaskStatus, string> = {
  pending: "Pendiente",
  working: "En curso",
  blocked: "Bloqueada",
  in_review: "En revisión",
  completed: "Completada",
  discarded: "Descartada",
};

function Modal({
  title,
  onClose,
  restoreFocus,
  children,
}: {
  title: string;
  onClose: () => void;
  restoreFocus: { current: HTMLElement | null };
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
            restoreFocus.current?.focus();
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

export function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tree, setTree] = useState<ProjectTree | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [initialLoadError, setInitialLoadError] = useState(false);
  const [modal, setModal] = useState<"project" | "branch" | "task" | null>(
    null,
  );
  const [parentBranch, setParentBranch] = useState<string | undefined>();
  const [taskBranch, setTaskBranch] = useState<string | undefined>();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const selectionSequence = useRef(0);
  const dialogOpener = useRef<HTMLElement | null>(null);

  const refresh = async (nextId = selectedId) => {
    setError("");
    const rows = await api.listProjects();
    setProjects(rows);
    const chosen = rows.some((project) => project.id === nextId)
      ? nextId
      : (rows[0]?.id ?? "");
    setSelectedId(chosen);
    setTree(chosen ? await api.getProject(chosen) : null);
    setInitialLoadError(false);
  };

  const retryInitialLoad = async () => {
    setLoading(true);
    try {
      await refresh("");
    } catch (cause) {
      setInitialLoadError(true);
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudieron cargar los proyectos.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const rows = await api.listProjects();
        if (!active) return;
        setProjects(rows);
        const first = rows[0];
        if (first) {
          setSelectedId(first.id);
          setTree(await api.getProject(first.id));
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudieron cargar los proyectos.",
          );
          setInitialLoadError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const branchMap = new Map(
    (tree?.branches ?? []).map((branch) => [branch.id, branch]),
  );
  const roots = tree?.branches.filter((branch) => !branch.parentId) ?? [];
  const withBusy = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el cambio.",
      );
    } finally {
      setBusy(false);
    }
  };
  const selectProject = async (projectId: string) => {
    const sequence = ++selectionSequence.current;
    await withBusy(async () => {
      const nextTree = await api.getProject(projectId);
      if (sequence !== selectionSequence.current) return;
      setTree(nextTree);
      setSelectedId(projectId);
    });
  };

  const submitProject = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    await withBusy(async () => {
      const created = await api.createProject({
        name: String(data.get("name")),
        description: String(data.get("description") || "") || undefined,
      });
      await refresh(created.id);
      setModal(null);
    });
  };
  const submitBranch = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    if (!tree) return;
    await withBusy(async () => {
      const branch = await api.createBranch(tree.project.id, {
        name: String(data.get("name")),
        ...(parentBranch ? { parentId: parentBranch } : {}),
      });
      await refresh(tree.project.id);
      setCollapsed((current) => {
        const next = new Set(current);
        if (parentBranch) next.delete(parentBranch);
        return next;
      });
      setModal(null);
      setParentBranch(undefined);
      if (!branch.id) throw new Error("La API no devolvió la rama creada.");
    });
  };
  const submitTask = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    if (!taskBranch) return;
    const description = String(data.get("description") || "");
    await withBusy(async () => {
      await api.createTask(taskBranch, {
        title: String(data.get("title")),
        ...(description ? { description } : {}),
      });
      await refresh();
      setModal(null);
    });
  };
  const updateStatus = async (taskId: string, status: TaskStatus) =>
    withBusy(async () => {
      await api.updateTaskStatus(taskId, status);
      await refresh();
    });

  const openModal = (
    kind: "project" | "branch" | "task",
    trigger: HTMLElement,
  ) => {
    dialogOpener.current = trigger;
    setModal(kind);
  };
  const openBranch = (parent: string | undefined, trigger: HTMLElement) => {
    setParentBranch(parent);
    openModal("branch", trigger);
  };
  const openTask = (branchId: string, trigger: HTMLElement) => {
    setTaskBranch(branchId);
    openModal("task", trigger);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="BranchAtlas inicio">
          <span className="brand-mark">
            <PanelsTopLeft size={18} />
          </span>
          BranchAtlas
        </a>
        <span className="topbar-note">
          Un mapa claro para el trabajo en curso
        </span>
        <Button
          variant="primary"
          disabled={busy}
          onClick={(event) => openModal("project", event.currentTarget)}
        >
          <CirclePlus size={16} /> Nuevo proyecto
        </Button>
      </header>
      <div className="workspace">
        <aside className="sidebar">
          <div className="side-label">ESPACIOS</div>
          <div className="project-list">
            {projects.map((project) => (
              <button
                key={project.id}
                className={`project-link ${project.id === selectedId ? "selected" : ""}`}
                disabled={busy}
                onClick={() => void selectProject(project.id)}
              >
                <span className="project-dot" />
                {project.name}
              </button>
            ))}
            {projects.length === 0 && !loading && (
              <p className="sidebar-empty">Tus proyectos aparecerán aquí.</p>
            )}
          </div>
          <button
            className="side-create"
            disabled={busy}
            onClick={(event) => openModal("project", event.currentTarget)}
          >
            <CirclePlus size={15} /> Crear proyecto
          </button>
          <div className="sidebar-footer">
            <span className="status-light" /> Datos guardados en este espacio
          </div>
        </aside>
        <main className="main-panel">
          {error && !modal && (
            <div className="error-banner" role="alert">
              {error}
              <button onClick={() => setError("")} aria-label="Cerrar error">
                ×
              </button>
            </div>
          )}
          {loading ? (
            <div className="center-state">
              <LoaderCircle className="spinner" />
              <p>Cargando proyectos…</p>
            </div>
          ) : initialLoadError ? (
            <div className="empty-project">
              <div className="empty-icon">
                <PanelsTopLeft />
              </div>
              <h1>No se pudieron cargar los proyectos.</h1>
              <p>Comprueba la conexión con el servidor e inténtalo de nuevo.</p>
              <Button variant="primary" onClick={() => void retryInitialLoad()}>
                Reintentar
              </Button>
            </div>
          ) : tree ? (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">PROYECTO</div>
                  <h1>{tree.project.name}</h1>
                  {tree.project.description && (
                    <p className="project-description">
                      {tree.project.description}
                    </p>
                  )}
                </div>
                <Button
                  disabled={busy}
                  onClick={(event) =>
                    openBranch(undefined, event.currentTarget)
                  }
                >
                  <GitBranch size={16} /> Nueva rama
                </Button>
              </div>
              <div className="tree-toolbar">
                <span>
                  ÁRBOL DEL PROYECTO <b>{tree.branches.length} ramas</b>
                </span>
                <span>
                  ESTADO <b>Actualizado al guardar</b>
                </span>
              </div>
              {roots.length === 0 ? (
                <div className="empty-tree">
                  <div className="empty-icon">
                    <GitBranch />
                  </div>
                  <h2>Empieza por una rama</h2>
                  <p>
                    Divide el proyecto en áreas de trabajo que puedas organizar
                    en subramas.
                  </p>
                  <Button
                    variant="primary"
                    disabled={busy}
                    onClick={(event) =>
                      openBranch(undefined, event.currentTarget)
                    }
                  >
                    <CirclePlus size={16} /> Crear primera rama
                  </Button>
                </div>
              ) : (
                <div className="tree-list">
                  {roots.map((branch) => (
                    <BranchNode
                      key={branch.id}
                      branch={branch}
                      branches={tree.branches}
                      collapsed={collapsed}
                      toggle={(id) =>
                        setCollapsed((current) => {
                          const next = new Set(current);
                          if (next.has(id)) next.delete(id);
                          else next.add(id);
                          return next;
                        })
                      }
                      addChildAt={openBranch}
                      addTaskAt={openTask}
                      updateStatus={(task, status) =>
                        void updateStatus(task, status)
                      }
                      disabled={busy}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="empty-project">
              <div className="empty-icon">
                <PanelsTopLeft />
              </div>
              <div className="eyebrow">BRANCHATLAS</div>
              <h1>El trabajo merece un mapa.</h1>
              <p>
                Crea tu primer proyecto y organiza las ideas, ramas y tareas en
                un solo lugar.
              </p>
              <Button
                variant="primary"
                onClick={(event) => openModal("project", event.currentTarget)}
              >
                <CirclePlus size={16} /> Crear proyecto
              </Button>
            </div>
          )}
        </main>
      </div>
      {modal && (
        <Modal
          title={
            modal === "project"
              ? "Crear proyecto"
              : modal === "branch"
                ? parentBranch
                  ? "Crear subrama"
                  : "Crear rama"
                : "Crear tarea"
          }
          onClose={() => setModal(null)}
          restoreFocus={dialogOpener}
        >
          {error && (
            <div className="error-banner" role="alert">
              {error}
              <button onClick={() => setError("")} aria-label="Cerrar error">
                ×
              </button>
            </div>
          )}
          <form
            className="form-stack"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              if (modal === "project") void submitProject(form);
              if (modal === "branch") void submitBranch(form);
              if (modal === "task") void submitTask(form);
            }}
          >
            {modal === "project" && (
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
            {modal === "branch" && (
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
                {parentBranch && (
                  <p className="parent-hint">
                    Subrama de{" "}
                    <strong>{branchMap.get(parentBranch)?.name}</strong>
                  </p>
                )}
              </>
            )}
            {modal === "task" && (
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
              <Button type="button" onClick={() => setModal(null)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit" disabled={busy}>
                {busy && <LoaderCircle size={15} className="spinner" />}
                {modal === "project"
                  ? "Crear proyecto"
                  : modal === "branch"
                    ? "Crear rama"
                    : "Crear tarea"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function BranchNode({
  branch,
  branches,
  collapsed,
  toggle,
  addChildAt,
  addTaskAt,
  updateStatus,
  disabled,
}: {
  branch: Branch & { tasks: Task[] };
  branches: (Branch & { tasks: Task[] })[];
  collapsed: Set<string>;
  toggle: (id: string) => void;
  addChildAt: (parent: string | undefined, trigger: HTMLElement) => void;
  addTaskAt: (id: string, trigger: HTMLElement) => void;
  updateStatus: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
}) {
  const childBranches = branches.filter(
    (candidate) => candidate.parentId === branch.id,
  );
  const branchTasks = branch.tasks;
  const isCollapsed = collapsed.has(branch.id);
  return (
    <section className="branch-node">
      <div className="branch-row">
        <button
          className="collapse-button"
          aria-label={`${isCollapsed ? "Expandir" : "Colapsar"} ${branch.name}`}
          onClick={() => toggle(branch.id)}
        >
          {childBranches.length || branchTasks.length ? (
            isCollapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronDown size={16} />
            )
          ) : (
            <span className="collapse-placeholder" />
          )}
        </button>
        <span className="branch-icon">
          <GitBranch size={15} />
        </span>
        <span className="branch-name">{branch.name}</span>
        <span className="branch-meta">
          {childBranches.length} subramas · {branchTasks.length} tareas
        </span>
        <div className="row-actions">
          <button
            disabled={disabled}
            onClick={(event) => addChildAt(branch.id, event.currentTarget)}
            title="Añadir subrama"
          >
            <GitBranch size={15} />
            <span>Subrama</span>
          </button>
          <button
            disabled={disabled}
            onClick={(event) => addTaskAt(branch.id, event.currentTarget)}
            title="Añadir tarea"
          >
            <CirclePlus size={15} />
            <span>Tarea</span>
          </button>
        </div>
      </div>
      {!isCollapsed && (
        <div className="branch-children">
          {branchTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onStatus={updateStatus}
              disabled={disabled}
            />
          ))}
          {childBranches.map((child) => (
            <BranchNode
              key={child.id}
              branch={child}
              branches={branches}
              collapsed={collapsed}
              toggle={toggle}
              addChildAt={addChildAt}
              addTaskAt={addTaskAt}
              updateStatus={updateStatus}
              disabled={disabled}
            />
          ))}
          {!branchTasks.length && !childBranches.length && (
            <div className="branch-empty">
              Aún no hay tareas ni subramas.
              <button
                disabled={disabled}
                onClick={(event) => addTaskAt(branch.id, event.currentTarget)}
              >
                Añadir una tarea
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TaskRow({
  task,
  onStatus,
  disabled,
}: {
  task: Task;
  onStatus: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
}) {
  return (
    <article className="task-row">
      <span className={`task-status-dot status-${task.status}`} />
      <div className="task-copy">
        <strong>{task.title}</strong>
        {task.description && <p>{task.description}</p>}
      </div>
      <label className="sr-only" htmlFor={`status-${task.id}`}>
        Estado de {task.title}
      </label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        disabled={disabled}
        onChange={(event) => {
          const parsed = TaskStatusSchema.safeParse(event.target.value);
          if (parsed.success) onStatus(task.id, parsed.data);
        }}
        aria-label={`Estado de ${task.title}`}
      >
        {TaskStatusSchema.options.map((status) => (
          <option key={status} value={status}>
            {labels[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
