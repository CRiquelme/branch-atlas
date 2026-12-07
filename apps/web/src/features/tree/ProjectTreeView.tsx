import {
  ChevronDown,
  ChevronRight,
  CirclePlus,
  GitBranch,
  LoaderCircle,
  PanelsTopLeft,
  X,
} from 'lucide-react';
import { TaskStatusSchema } from '@branchatlas/shared';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { Label } from '../../components/ui/label.js';
import type { BranchNodeProps, ProjectTreeViewProps, TaskRowProps } from '../../types/index.js';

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
  onOpenBranch,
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
          <Button onClick={onDismissError} aria-label={messages.closeError}>
            <X size={14} aria-hidden="true" />
          </Button>
        </div>
      )}
      {loading ? (
        <div className="center-state">
          <LoaderCircle className="spinner" />
          <p>{messages.loadingProjects}</p>
        </div>
      ) : initialLoadError ? (
        <div className="empty-project">
          <div className="empty-icon">
            <PanelsTopLeft />
          </div>
          <h1>{messages.loadErrorHeading}</h1>
          <p>{messages.loadErrorDescription}</p>
          <Button variant="primary" onClick={onRetry}>
            {messages.retry}
          </Button>
        </div>
      ) : tree ? (
        <>
          <div className="page-heading">
            <div>
              <div className="eyebrow">{messages.projectHeading}</div>
              <h1>{tree.project.name}</h1>
              {tree.project.description && (
                <p className="project-description">{tree.project.description}</p>
              )}
            </div>
            <Button disabled={busy} onClick={(event) => onCreateRootBranch(event.currentTarget)}>
              <GitBranch size={16} /> {messages.newBranch}
            </Button>
          </div>
          <div className="tree-toolbar">
            <span>
              {messages.projectTree} <b>{messages.branchCount(tree.branches.length)}</b>
            </span>
            <span>
              {messages.statusHeading} <b>{messages.updatedOnSave}</b>
            </span>
          </div>
          <p className="tree-help">{messages.branchHelp}</p>
          {roots.length === 0 ? (
            <div className="empty-tree">
              <div className="empty-icon">
                <GitBranch />
              </div>
              <h2>{messages.noBranchHeading}</h2>
              <p>{messages.noBranchDescription}</p>
              <Button
                variant="primary"
                disabled={busy}
                onClick={(event) => onCreateRootBranch(event.currentTarget)}
              >
                <CirclePlus size={16} /> {messages.createFirstBranch}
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
                  onOpenBranch={onOpenBranch}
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
          <div className="eyebrow">{messages.brandName.toUpperCase()}</div>
          <h1>{messages.emptyHeading}</h1>
          <p>{messages.emptyDescription}</p>
          <Button variant="primary" onClick={(event) => onCreateProject(event.currentTarget)}>
            <CirclePlus size={16} /> {messages.createProject}
          </Button>
        </div>
      )}
    </>
  );
}

function BranchNode({
  branch,
  branches,
  collapsedBranchIds,
  onToggleBranch,
  onCreateChildBranch,
  onCreateTask,
  onOpenBranch,
  onUpdateTaskStatus,
  disabled,
}: BranchNodeProps) {
  const childBranches = branches.filter((candidate) => candidate.parentId === branch.id);
  const branchTasks = branch.tasks;
  const isCollapsed = collapsedBranchIds.has(branch.id);

  return (
    <section className="branch-node">
      <div className="branch-row">
        <Button
          className="collapse-button"
          aria-label={isCollapsed ? messages.expand(branch.name) : messages.collapse(branch.name)}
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
        </Button>
        <span className="branch-icon">
          <GitBranch size={15} />
        </span>
        <button className="branch-name branch-open-button" onClick={() => onOpenBranch(branch.id)}>
          {branch.name}
        </button>
        <span className="branch-meta">
          {messages.branchTaskCount(childBranches.length, branchTasks.length)}
        </span>
        <div className="row-actions">
          <Button
            disabled={disabled}
            onClick={(event) => onCreateChildBranch(branch.id, event.currentTarget)}
            title={messages.addChildBranch}
          >
            <GitBranch size={15} />
            <span>{messages.childBranch}</span>
          </Button>
          <Button
            disabled={disabled}
            onClick={(event) => onCreateTask(branch.id, event.currentTarget)}
            title={messages.addTask}
          >
            <CirclePlus size={15} />
            <span>{messages.task}</span>
          </Button>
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
              onOpenBranch={onOpenBranch}
              onUpdateTaskStatus={onUpdateTaskStatus}
              disabled={disabled}
            />
          ))}
          {!branchTasks.length && !childBranches.length && (
            <div className="branch-empty">
              {messages.noTasksOrChildren}
              <Button
                disabled={disabled}
                onClick={(event) => onCreateTask(branch.id, event.currentTarget)}
              >
                {messages.addTaskAction}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TaskRow({ task, onStatusChange, disabled }: TaskRowProps) {
  return (
    <article className="task-row">
      <span className={`task-status-dot status-${task.status}`} />
      <div className="task-copy">
        <strong>{task.title}</strong>
        {task.description && <p>{task.description}</p>}
      </div>
      <Label className="sr-only" htmlFor={`status-${task.id}`}>
        {messages.taskStatus(task.title)}
      </Label>
      <select
        id={`status-${task.id}`}
        value={task.status}
        disabled={disabled}
        onChange={(event) => {
          const parsed = TaskStatusSchema.safeParse(event.target.value);
          if (parsed.success) onStatusChange(task.id, parsed.data);
        }}
        aria-label={messages.taskStatus(task.title)}
      >
        {TaskStatusSchema.options.map((status) => (
          <option key={status} value={status}>
            {messages.taskStatuses[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
