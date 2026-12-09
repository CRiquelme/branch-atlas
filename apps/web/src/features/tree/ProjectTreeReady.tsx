import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { ProjectInspector } from './ProjectInspector.js';
import { ProjectViewContent } from './ProjectViewContent.js';
import { ProjectViewSelector } from './ProjectViewSelector.js';
import type { ProjectTreeReadyProps } from '../../types/index.js';
import {
  ScrollArea,
  ScrollAreaViewport,
  ScrollBar,
  ScrollThumb,
} from '../../components/ui/scroll-area.js';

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
  onUpdateTaskStatus,
}: ProjectTreeReadyProps) {
  const createRoot = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateRootBranch(event.currentTarget);
  return (
    <>
      {renderProjectHeading({ tree, busy, onCreateRoot: createRoot })}
      <ProjectViewSelector branchCount={tree.branches.length} />
      {tree.branches.length === 0 ? (
        renderEmptyTree({ busy, onCreateRoot: createRoot })
      ) : (
        <div className="instrument-layout">
          <ScrollArea className="branch-scroll-area">
            <ScrollAreaViewport
              className="branch-scroll-viewport"
              aria-label={messages.projectTree}
            >
              <ProjectViewContent
                tree={tree}
                busy={busy}
                collapsedBranchIds={collapsedBranchIds}
                selectedNode={selectedNode}
                onSelectNode={onSelectNode}
                onToggleBranch={onToggleBranch}
                onCreateChildBranch={onCreateChildBranch}
                onCreateTask={onCreateTask}
                onOpenBranch={onOpenBranch}
                onUpdateTaskStatus={onUpdateTaskStatus}
              />
            </ScrollAreaViewport>
            <ScrollBar orientation="vertical" className="branch-scrollbar">
              <ScrollThumb className="branch-scroll-thumb" />
            </ScrollBar>
          </ScrollArea>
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
