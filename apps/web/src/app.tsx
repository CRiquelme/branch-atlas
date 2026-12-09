import { useState } from 'react';
import { useWorkspace } from './features/workspace/useWorkspace.js';
import { WorkspaceContent } from './features/workspace/WorkspaceContent.js';
import { WorkspaceDialogs } from './features/workspace/WorkspaceDialogs.js';
import { WorkspaceHeader } from './features/workspace/WorkspaceHeader.js';

export function App() {
  const workspace = useWorkspace();
  const [openBranchId, setOpenBranchId] = useState<string | null>(null);
  return (
    <div className="app-shell">
      <WorkspaceHeader
        busy={workspace.busy}
        projects={workspace.projects}
        selectedProjectId={workspace.projectId}
        tree={workspace.tree}
        onSelectProject={workspace.selectProject}
        onCreateProject={workspace.createProject}
      />
      <WorkspaceContent workspace={workspace} onOpenBranch={setOpenBranchId} />
      <WorkspaceDialogs
        workspace={workspace}
        openBranchId={openBranchId}
        onOpenBranch={setOpenBranchId}
      />
    </div>
  );
}
