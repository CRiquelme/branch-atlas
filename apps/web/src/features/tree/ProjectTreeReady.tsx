import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { ProjectStatusSections } from './ProjectStatusSections.js';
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
      {renderTreeToolbar({ branchCount: tree.branches.length })}
      {tree.branches.length === 0 ? (
        renderEmptyTree({ busy, onCreateRoot: createRoot })
      ) : (
        <ScrollArea className="branch-scroll-area">
          <ScrollAreaViewport className="branch-scroll-viewport" aria-label={messages.projectTree}>
            <ProjectStatusSections
              tree={tree}
              busy={busy}
              collapsedBranchIds={collapsedBranchIds}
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

function renderTreeToolbar({ branchCount }: { branchCount: number }) {
  return (
    <div className="tree-toolbar">
      <span>
        {messages.projectTree} <b>{messages.branchCount(branchCount)}</b>
      </span>
      <span className="tree-help">{messages.treeHelp}</span>
    </div>
  );
}
