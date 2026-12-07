import { CreationDialog } from './features/creation/CreationDialog.js';
import { ProjectSidebar } from './features/projects/ProjectSidebar.js';
import { ProjectTreeView } from './features/tree/ProjectTreeView.js';
import { WorkspaceHeader } from './features/workspace/WorkspaceHeader.js';
import { useWorkspace } from './features/workspace/useWorkspace.js';

export function App() {
  const workspace = useWorkspace();
  const creationTarget = workspace.creation.target;

  return (
    <div className="app-shell">
      <WorkspaceHeader busy={workspace.busy} onCreateProject={workspace.createProject} />
      <div className="workspace">
        <ProjectSidebar
          projects={workspace.projects}
          selectedProjectId={workspace.projectId}
          loading={workspace.loading}
          busy={workspace.busy}
          onSelectProject={workspace.selectProject}
          onCreateProject={workspace.createProject}
        />
        <main className="main-panel">
          <ProjectTreeView
            tree={workspace.tree}
            loading={workspace.loading}
            initialLoadError={workspace.initialLoadError}
            error={workspace.treeError}
            busy={workspace.busy}
            collapsedBranchIds={workspace.collapsedBranchIds}
            onToggleBranch={workspace.toggleBranch}
            onCreateProject={workspace.createProject}
            onCreateRootBranch={workspace.createRootBranch}
            onCreateChildBranch={workspace.createChildBranch}
            onCreateTask={workspace.createTask}
            onUpdateTaskStatus={workspace.updateTaskStatus}
            onRetry={workspace.retry}
            onDismissError={workspace.dismissError}
          />
        </main>
      </div>
      {creationTarget ? (
        <CreationDialog
          target={creationTarget}
          busy={workspace.busy}
          error={workspace.creation.error}
          parentBranchName={
            creationTarget.kind === 'child-branch'
              ? (workspace.tree?.branches.find(
                  (branch) => branch.id === creationTarget.parentBranchId,
                )?.name ?? null)
              : null
          }
          restoreFocusTarget={workspace.creation.restoreFocusTarget}
          onClose={workspace.creation.close}
          onDismissError={workspace.dismissError}
          onSubmit={workspace.creation.submit}
        />
      ) : null}
    </div>
  );
}
