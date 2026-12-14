import { useState } from 'react';
import { useRoadmapEstado } from './features/estado/useRoadmapEstado.js';
import { useWorkspace } from './features/workspace/useWorkspace.js';
import { WorkspaceContent } from './features/workspace/WorkspaceContent.js';
import { WorkspaceDialogs } from './features/workspace/WorkspaceDialogs.js';
import { WorkspaceHeader } from './features/workspace/WorkspaceHeader.js';

export function App() {
  const workspace = useWorkspace();
  const roadmapEstado = useRoadmapEstado();
  const [selection, setSelection] = useState<{ kind: 'branch' | 'task'; id: string } | null>(null);
  return (
    <div className="app-shell">
      <WorkspaceHeader
        busy={workspace.busy}
        projects={workspace.projects}
        selectedProjectId={workspace.projectId}
        tree={workspace.tree}
        roadmapEstado={roadmapEstado}
        onSelectProject={workspace.selectProject}
        onCreateProject={workspace.createProject}
      />
      <WorkspaceContent
        workspace={workspace}
        roadmapEstado={roadmapEstado}
        onOpenBranch={(id) => setSelection({ kind: 'branch', id })}
        onOpenTask={(id) => setSelection({ kind: 'task', id })}
      />
      <WorkspaceDialogs
        workspace={workspace}
        selection={selection}
        onOpenBranch={(id) => setSelection({ kind: 'branch', id })}
        onOpenTask={(id) => setSelection({ kind: 'task', id })}
        onClose={() => setSelection(null)}
      />
    </div>
  );
}
