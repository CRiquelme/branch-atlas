import { GitBranch, X } from 'lucide-react';
import { Dialog } from '../../components/ui/dialog.js';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { BranchDetailSheetProps } from '../../types/index.js';
import { getBranchTaskStatus } from './branchSectionStatus.js';
import { BranchKindIndicator } from './BranchKindIndicator.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function BranchDetailSheet({
  tree,
  branchId,
  onClose,
  onOpenBranch,
}: BranchDetailSheetProps) {
  const branch = tree.branches.find((item) => item.id === branchId);
  if (!branch) return null;
  const children = tree.branches.filter((item) => item.parentId === branch.id);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop sheet-backdrop" />
        <Dialog.Content className="branch-sheet" aria-describedby="branch-sheet-help">
          {renderBranchHeader(branch.name)}
          <div className="branch-indicators">
            <BranchKindIndicator kind={branch.parentId ? 'secondary' : 'main'} />
            <TaskStatusIndicator
              status={getBranchTaskStatus(branch.id, tree.branches)}
              kind="labelled"
            />
          </div>
          <p id="branch-sheet-help" className="sheet-help">
            {messages.branchSectionHelp}
          </p>
          {renderBranchDescription(branch.description)}
          {renderBranchGoal(tree.project.description)}
          {renderBranchStatus()}
          {renderBranchTasks(branch.tasks)}
          {renderBranchChildren(children, onOpenBranch)}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function renderBranchHeader(name: string) {
  return (
    <div className="modal-heading">
      <div>
        <div className="eyebrow">{messages.branchDetails}</div>
        <Dialog.Title asChild>
          <h2>{name}</h2>
        </Dialog.Title>
      </div>
      <Dialog.Close asChild>
        <Button type="button" className="icon-button" aria-label={messages.closeDialog}>
          <X size={16} aria-hidden="true" />
        </Button>
      </Dialog.Close>
    </div>
  );
}

function renderBranchDescription(description?: string) {
  return (
    <section className="sheet-section">
      <h3>{messages.description}</h3>
      <p className="section-help">{messages.branchDescriptionHelp}</p>
      <p>{description || messages.noBranchDescriptionValue}</p>
    </section>
  );
}

function renderBranchGoal(description?: string) {
  return (
    <section className="sheet-section">
      <h3>{messages.branchGoal}</h3>
      <p className="section-help">{messages.branchGoalHelp}</p>
      <p>{description || messages.noProjectGoal}</p>
    </section>
  );
}

function renderBranchStatus() {
  return (
    <section className="sheet-section">
      <h3>
        {messages.pullRequest} · {messages.localCi}
      </h3>
      <p className="section-help">{messages.branchStatusHelp}</p>
      <p className="status-summary">
        <span>
          {messages.pullRequest}: <b>{messages.statusUnavailable}</b>
        </span>
        <span>
          {messages.localCi}: <b>{messages.statusUnavailable}</b>
        </span>
      </p>
    </section>
  );
}

function renderBranchTasks(tasks: BranchDetailSheetProps['tree']['branches'][number]['tasks']) {
  return (
    <section className="sheet-section">
      <h3>{messages.branchTasks}</h3>
      <p className="section-help">{messages.branchTasksHelp}</p>
      {tasks.length ? (
        <ul className="sheet-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <span>{task.title}</span>
              <TaskStatusIndicator status={task.status} kind="labelled" />
            </li>
          ))}
        </ul>
      ) : (
        <p>{messages.noTasksForBranch}</p>
      )}
    </section>
  );
}

function renderBranchChildren(
  children: BranchDetailSheetProps['tree']['branches'],
  onOpenBranch: BranchDetailSheetProps['onOpenBranch'],
) {
  return (
    <section className="sheet-section">
      <h3>{messages.branchChildren}</h3>
      <p className="section-help">{messages.branchChildrenHelp}</p>
      {children.length ? (
        <ul className="sheet-list">
          {children.map((child) => (
            <li key={child.id}>
              <button className="sheet-branch-link" onClick={() => onOpenBranch(child.id)}>
                <GitBranch size={14} />
                {child.name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>{messages.noChildrenForBranch}</p>
      )}
    </section>
  );
}
