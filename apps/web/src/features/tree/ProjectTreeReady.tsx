import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { BranchNode } from './BranchNode.js';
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
  onUpdateTaskStatus,
}: ProjectTreeReadyProps) {
  const roots = tree.branches.filter((branch) => !branch.parentId);
  const createRoot = (event: React.MouseEvent<HTMLButtonElement>) =>
    onCreateRootBranch(event.currentTarget);

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{messages.projectHeading}</div>
          <h1>{tree.project.name}</h1>
          {tree.project.description ? (
            <p className="project-description">{tree.project.description}</p>
          ) : null}
        </div>
        <Button disabled={busy} onClick={createRoot}>
          <GitBranch size={16} /> {messages.newBranch}
        </Button>
      </div>
      <div className="tree-toolbar">
        <span>
          {messages.projectTree} <b>{messages.branchCount(tree.branches.length)}</b>
        </span>
        <span className="tree-help">{messages.treeHelp}</span>
      </div>
      {roots.length === 0 ? (
        <div className="empty-tree">
          <div className="empty-icon">
            <GitBranch />
          </div>
          <h2>{messages.noBranchHeading}</h2>
          <p>{messages.noBranchDescription}</p>
          <Button variant="primary" disabled={busy} onClick={createRoot}>
            <CirclePlus size={16} /> {messages.createFirstBranch}
          </Button>
        </div>
      ) : (
        <ScrollArea className="branch-scroll-area">
          <ScrollAreaViewport className="branch-scroll-viewport" aria-label={messages.projectTree}>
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
          </ScrollAreaViewport>
          <ScrollBar orientation="vertical" className="branch-scrollbar">
            <ScrollThumb className="branch-scroll-thumb" />
          </ScrollBar>
        </ScrollArea>
      )}
    </>
  );
}
