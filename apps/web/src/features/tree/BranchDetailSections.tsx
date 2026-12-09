import { GitBranch, X } from 'lucide-react';
import { Dialog } from '../../components/ui/dialog.js';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { BranchDetailSheetProps } from '../../types/index.js';

export function renderBranchDetailHeader(name: string) {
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

export function renderBranchDetailDescription(description?: string) {
  return (
    <section className="sheet-section">
      <h3>{messages.description}</h3>
      <p className="section-help">{messages.branchDescriptionHelp}</p>
      <p>{description || messages.noBranchDescriptionValue}</p>
    </section>
  );
}

export function renderBranchDetailGoal(description?: string) {
  return (
    <section className="sheet-section">
      <h3>{messages.branchGoal}</h3>
      <p className="section-help">{messages.branchGoalHelp}</p>
      <p>{description || messages.noProjectGoal}</p>
    </section>
  );
}

export function renderBranchDetailStatus() {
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

export function renderBranchDetailTasks(
  tasks: BranchDetailSheetProps['tree']['branches'][number]['tasks'],
) {
  return (
    <section className="sheet-section">
      <h3>{messages.branchTasks}</h3>
      <p className="section-help">{messages.branchTasksHelp}</p>
      {tasks.length ? (
        <ul className="sheet-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <span>{task.title}</span>
              <b>{messages.taskStatuses[task.status]}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p>{messages.noTasksForBranch}</p>
      )}
    </section>
  );
}

export function renderBranchDetailChildren(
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
