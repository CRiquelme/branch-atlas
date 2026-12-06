import { useRef, useState } from "react";
import type { TaskStatus } from "@branchatlas/shared";
import {
  CreationDialog,
  type CreationFormValues,
  type CreationTarget,
} from "./features/creation/CreationDialog.js";
import { ProjectSidebar } from "./features/projects/ProjectSidebar.js";
import { useProjectWorkspace } from "./features/projects/useProjectWorkspace.js";
import { ProjectTreeView } from "./features/tree/ProjectTreeView.js";
import { WorkspaceHeader } from "./features/workspace/WorkspaceHeader.js";

export function App() {
  const workspace = useProjectWorkspace();
  const [creationTarget, setCreationTarget] = useState<CreationTarget | null>(
    null,
  );
  const [collapsedBranchIds, setCollapsedBranchIds] = useState<Set<string>>(
    new Set(),
  );
  const dialogOpener = useRef<HTMLElement | null>(null);

  const openCreation = (target: CreationTarget, trigger: HTMLElement) => {
    dialogOpener.current = trigger;
    setCreationTarget(target);
  };

  const toggleBranch = (branchId: string) => {
    setCollapsedBranchIds((current) => {
      const next = new Set(current);
      if (next.has(branchId)) next.delete(branchId);
      else next.add(branchId);
      return next;
    });
  };

  const submitCreation = async (values: CreationFormValues) => {
    if (values.kind === "project") {
      const created = await workspace.createProject({
        name: values.name,
        ...(values.description ? { description: values.description } : {}),
      });
      if (created) setCreationTarget(null);
      return;
    }

    if (values.kind === "branch") {
      const created = await workspace.createBranch(
        values.name,
        values.parentBranchId,
      );
      if (created && values.parentBranchId) {
        const parentBranchId = values.parentBranchId;
        setCollapsedBranchIds((current) => {
          const next = new Set(current);
          next.delete(parentBranchId);
          return next;
        });
      }
      if (created) setCreationTarget(null);
      return;
    }

    const created = await workspace.createTask({
      branchId: values.branchId,
      title: values.title,
      ...(values.description ? { description: values.description } : {}),
    });
    if (created) setCreationTarget(null);
  };

  const createProject = (trigger: HTMLElement) =>
    openCreation({ kind: "project" }, trigger);
  const createRootBranch = (trigger: HTMLElement) =>
    openCreation({ kind: "root-branch" }, trigger);
  const createChildBranch = (branchId: string, trigger: HTMLElement) =>
    openCreation({ kind: "child-branch", parentBranchId: branchId }, trigger);
  const createTask = (branchId: string, trigger: HTMLElement) =>
    openCreation({ kind: "task", branchId }, trigger);

  return (
    <div className="app-shell">
      <WorkspaceHeader busy={workspace.busy} onCreateProject={createProject} />
      <div className="workspace">
        <ProjectSidebar
          projects={workspace.projects}
          selectedProjectId={workspace.selectedProjectId}
          loading={workspace.loading}
          busy={workspace.busy}
          onSelectProject={(projectId) => {
            void workspace.selectProject(projectId);
          }}
          onCreateProject={createProject}
        />
        <main className="main-panel">
          <ProjectTreeView
            tree={workspace.tree}
            loading={workspace.loading}
            initialLoadError={workspace.initialLoadError}
            error={creationTarget ? "" : workspace.error}
            busy={workspace.busy}
            collapsedBranchIds={collapsedBranchIds}
            onToggleBranch={toggleBranch}
            onCreateProject={createProject}
            onCreateRootBranch={createRootBranch}
            onCreateChildBranch={createChildBranch}
            onCreateTask={createTask}
            onUpdateTaskStatus={(taskId: string, status: TaskStatus) => {
              void workspace.updateTaskStatus(taskId, status);
            }}
            onRetry={() => {
              void workspace.retryInitialLoad();
            }}
            onDismissError={workspace.clearError}
          />
        </main>
      </div>
      {creationTarget && (
        <CreationDialog
          target={creationTarget}
          busy={workspace.busy}
          error={workspace.error}
          parentBranchName={
            creationTarget.kind === "child-branch"
              ? (workspace.tree?.branches.find(
                  (branch) => branch.id === creationTarget.parentBranchId,
                )?.name ?? null)
              : null
          }
          restoreFocusTarget={() => dialogOpener.current}
          onClose={() => setCreationTarget(null)}
          onDismissError={workspace.clearError}
          onSubmit={(values) => {
            void submitCreation(values);
          }}
        />
      )}
    </div>
  );
}
