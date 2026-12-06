import {
  ChevronDown,
  ChevronRight,
  CirclePlus,
  GitBranch,
  LoaderCircle,
  PanelsTopLeft,
} from "lucide-react";
import {
  TaskStatusSchema,
  type ProjectTree as ProjectTreeData,
  type Task,
  type TaskStatus,
} from "@branchatlas/shared";
import { Button } from "../../ui/button.js";

const statusLabels: Record<TaskStatus, string> = {
  pending: "Pendiente",
  working: "En curso",
  blocked: "Bloqueada",
  in_review: "En revisión",
  completed: "Completada",
  discarded: "Descartada",
};

type ProjectTreeViewProps = {
  tree: ProjectTreeData | null;
  loading: boolean;
  initialLoadError: boolean;
  error: string;
  busy: boolean;
  collapsedBranchIds: Set<string>;
  onToggleBranch: (branchId: string) => void;
  onCreateRootBranch: (trigger: HTMLElement) => void;
  onCreateProject: (trigger: HTMLElement) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onRetry: () => void;
  onDismissError: () => void;
};

export function ProjectTreeView({
  tree,
  loading,
  initialLoadError,
  error,
  busy,
  collapsedBranchIds,
  onToggleBranch,
  onCreateRootBranch,
  onCreateProject,
  onCreateChildBranch,
  onCreateTask,
  onUpdateTaskStatus,
  onRetry,
  onDismissError,
}: ProjectTreeViewProps) {
  const roots = tree?.branches.filter((branch) => !branch.parentId) ?? [];

  return (
    <>
      {error && (
        <div className="error-banner" role="alert">
          {error}
          <button onClick={onDismissError} aria-label="Cerrar error">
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
          <Button variant="primary" onClick={onRetry}>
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
              onClick={(event) => onCreateRootBranch(event.currentTarget)}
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
                Divide el proyecto en áreas de trabajo que puedas organizar en
                subramas.
              </p>
              <Button
                variant="primary"
                disabled={busy}
                onClick={(event) => onCreateRootBranch(event.currentTarget)}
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
                  collapsedBranchIds={collapsedBranchIds}
                  onToggleBranch={onToggleBranch}
                  onCreateChildBranch={onCreateChildBranch}
                  onCreateTask={onCreateTask}
                  onUpdateTaskStatus={onUpdateTaskStatus}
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
            Crea tu primer proyecto y organiza las ideas, ramas y tareas en un
            solo lugar.
          </p>
          <Button
            variant="primary"
            onClick={(event) => onCreateProject(event.currentTarget)}
          >
            <CirclePlus size={16} /> Crear proyecto
          </Button>
        </div>
      )}
    </>
  );
}

type BranchNodeProps = {
  branch: ProjectTreeData["branches"][number];
  branches: ProjectTreeData["branches"];
  collapsedBranchIds: Set<string>;
  onToggleBranch: (branchId: string) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
};

function BranchNode({
  branch,
  branches,
  collapsedBranchIds,
  onToggleBranch,
  onCreateChildBranch,
  onCreateTask,
  onUpdateTaskStatus,
  disabled,
}: BranchNodeProps) {
  const childBranches = branches.filter(
    (candidate) => candidate.parentId === branch.id,
  );
  const branchTasks = branch.tasks;
  const isCollapsed = collapsedBranchIds.has(branch.id);

  return (
    <section className="branch-node">
      <div className="branch-row">
        <button
          className="collapse-button"
          aria-label={`${isCollapsed ? "Expandir" : "Colapsar"} ${branch.name}`}
          onClick={() => onToggleBranch(branch.id)}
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
            onClick={(event) =>
              onCreateChildBranch(branch.id, event.currentTarget)
            }
            title="Añadir subrama"
          >
            <GitBranch size={15} />
            <span>Subrama</span>
          </button>
          <button
            disabled={disabled}
            onClick={(event) => onCreateTask(branch.id, event.currentTarget)}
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
              onStatusChange={onUpdateTaskStatus}
              disabled={disabled}
            />
          ))}
          {childBranches.map((child) => (
            <BranchNode
              key={child.id}
              branch={child}
              branches={branches}
              collapsedBranchIds={collapsedBranchIds}
              onToggleBranch={onToggleBranch}
              onCreateChildBranch={onCreateChildBranch}
              onCreateTask={onCreateTask}
              onUpdateTaskStatus={onUpdateTaskStatus}
              disabled={disabled}
            />
          ))}
          {!branchTasks.length && !childBranches.length && (
            <div className="branch-empty">
              Aún no hay tareas ni subramas.
              <button
                disabled={disabled}
                onClick={(event) => onCreateTask(branch.id, event.currentTarget)}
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

type TaskRowProps = {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
};

function TaskRow({ task, onStatusChange, disabled }: TaskRowProps) {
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
          if (parsed.success) onStatusChange(task.id, parsed.data);
        }}
        aria-label={`Estado de ${task.title}`}
      >
        {TaskStatusSchema.options.map((status) => (
          <option key={status} value={status}>
            {statusLabels[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
