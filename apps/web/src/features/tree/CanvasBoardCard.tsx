import { messages } from '../../i18n/es.js';
import { buildCanvasBoardItems } from './canvasBoardModel.js';
import type { TaskStatus } from '../../types/index.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function CanvasBoardCard({
  item,
  selected,
  onSelect,
}: {
  item: ReturnType<typeof buildCanvasBoardItems>[number];
  selected: boolean;
  onSelect: () => void;
}) {
  const isTask = item.kind === 'task';
  const label = isTask ? item.task.title : item.branch.name;
  const summary = isTask ? item.task.description : item.branch.description;
  const kindLabel = isTask ? messages.canvasTask : messages.canvasBranch;
  return (
    <button
      type="button"
      className={cardClassName(item.kind, item.status, selected)}
      data-board-card={item.id}
      data-blocked={item.status === 'blocked' || undefined}
      aria-label={`${kindLabel}: ${label}. ${messages.taskStatuses[item.status]}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="canvas-board-card-meta">
        {isTask ? item.branch.name : messages.canvasBranch}
        <span className="canvas-board-card-status">
          <TaskStatusIndicator status={item.status} kind="labelled" />
        </span>
      </span>
      <strong>{label}</strong>
      {summary ? <span className="canvas-board-card-summary">{summary}</span> : null}
    </button>
  );
}

function cardClassName(kind: 'branch' | 'task', status: TaskStatus, selected: boolean) {
  const kindClass = kind === 'task' ? 'canvas-board-card-task' : 'canvas-board-card-branch';
  return `canvas-board-card ${kindClass} status-${status}${selected ? ' is-selected' : ''}`;
}
