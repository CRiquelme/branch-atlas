import { useMemo, useState } from 'react';
import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { ProjectInspector } from './ProjectInspector.js';
import { ProjectTreeToolbar } from './ProjectTreeToolbar.js';
import { ProjectTreeItems } from './ProjectTreeItems.js';
import type { ProjectTreeReadyProps } from '../../types/index.js';
import type { BranchFilter } from '../../types/index.js';

export function ProjectTreeReady({
  tree,
  busy,
  collapsedBranchIds,
  selectedNode,
  onSelectNode,
  onToggleBranch,
  onCreateRootBranch,
  onCreateChildBranch,
  onCreateTask,
  onOpenBranch,
  onOpenTask,
  onUpdateTaskStatus,
}: ProjectTreeReadyProps) {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('all');
  const [focusBranchId, setFocusBranchId] = useState('');
  const [compact, setCompact] = useState(false);
  const branchIds = useMemo(() => tree.branches.map((branch) => branch.id), [tree.branches]);
  const toggleAll = () => {
    const shouldCollapse = branchIds.some((id) => !collapsedBranchIds.has(id));
    for (const id of branchIds) {
      if (collapsedBranchIds.has(id) !== shouldCollapse) onToggleBranch(id);
    }
  };
  const createRoot = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateRootBranch(event.currentTarget);
  return (
    <>
      {renderProjectHeading({ tree, busy, onCreateRoot: createRoot })}
      <ProjectTreeToolbar
        branchCount={tree.branches.length}
        branches={tree.branches}
        query={[query, setQuery]}
        branchFilter={[branchFilter, setBranchFilter]}
        focusBranchId={[focusBranchId, setFocusBranchId]}
        compact={[compact, setCompact]}
        onToggleAll={toggleAll}
      />
      {tree.branches.length === 0 ? (
        renderEmptyTree({ busy, onCreateRoot: createRoot })
      ) : (
        <div className="instrument-layout">
          <ProjectTreeItems
            tree={tree}
            busy={busy}
            collapsedBranchIds={collapsedBranchIds}
            selectedNode={selectedNode}
            onSelectNode={onSelectNode}
            onToggleBranch={onToggleBranch}
            onCreateChildBranch={onCreateChildBranch}
            onCreateTask={onCreateTask}
            onOpenBranch={onOpenBranch}
            onOpenTask={onOpenTask}
            onUpdateTaskStatus={onUpdateTaskStatus}
            query={query}
            branchFilter={branchFilter}
            focusBranchId={focusBranchId}
            compact={compact}
          />
          <ProjectInspector
            tree={tree}
            selectedNode={selectedNode}
            onOpenBranch={onOpenBranch}
            onSelectNode={onSelectNode}
          />
        </div>
      )}
    </>
  );
}

function renderProjectHeading({
  tree,
  busy,
  onCreateRoot,
}: Pick<ProjectTreeReadyProps, 'tree' | 'busy'> & {
  onCreateRoot: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{messages.projectHeading}</div>
        <h1>{tree.project.name}</h1>
        {tree.project.description ? (
          <p className="project-description">{tree.project.description}</p>
        ) : null}
      </div>
      <Button disabled={busy} onClick={onCreateRoot}>
        <GitBranch size={16} /> {messages.newBranch}
      </Button>
    </div>
  );
}

function renderEmptyTree({
  busy,
  onCreateRoot,
}: Pick<ProjectTreeReadyProps, 'busy'> & {
  onCreateRoot: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="empty-tree">
      <div className="empty-icon">
        <GitBranch />
      </div>
      <h2>{messages.noBranchHeading}</h2>
      <p>{messages.noBranchDescription}</p>
      <Button variant="primary" disabled={busy} onClick={onCreateRoot}>
        <CirclePlus size={16} /> {messages.createFirstBranch}
      </Button>
    </div>
  );
}
