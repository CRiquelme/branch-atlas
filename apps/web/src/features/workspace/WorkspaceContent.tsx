import { ProjectSidebar } from '../projects/ProjectSidebar.js';
import { ProjectTreeView } from '../tree/ProjectTreeView.js';
import type { WorkspaceState } from '../../types/index.js';
import { ObjectivePanel } from '../objectives/ObjectivePanel.js';

export function WorkspaceContent({
  workspace,
  onOpenBranch,
  onOpenTask,
}: {
  workspace: WorkspaceState;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
}) {
  return (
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
        {workspace.projectId ? <ObjectivePanel projectId={workspace.projectId} /> : null}
        <ProjectTreeView
          tree={workspace.tree}
          loading={workspace.loading}
          initialLoadError={workspace.initialLoadError}
          error={workspace.treeError}
          busy={workspace.busy}
          collapsedBranchIds={workspace.collapsedBranchIds}
          selectedNode={workspace.selectedNode}
          onSelectNode={workspace.setSelectedNode}
          onToggleBranch={workspace.toggleBranch}
          onCreateProject={workspace.createProject}
          onCreateRootBranch={workspace.createRootBranch}
          onCreateChildBranch={workspace.createChildBranch}
          onCreateTask={workspace.createTask}
          onOpenBranch={onOpenBranch}
          onOpenTask={onOpenTask}
          onUpdateTaskStatus={workspace.updateTaskStatus}
          onRetry={workspace.retry}
          onDismissError={workspace.dismissError}
        />
      </main>
    </div>
  );
}
