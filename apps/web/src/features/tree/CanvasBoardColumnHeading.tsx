import { messages } from '../../i18n/es.js';
import type { CanvasBoardColumnHeadingProps } from '../../types/index.js';

export function CanvasBoardColumnHeading({ items, status }: CanvasBoardColumnHeadingProps) {
  const count = items.filter((item) => item.status === status).length;
  return (
    <h3 className={`canvas-board-column status-${status}`}>
      <span className={`task-status-dot status-${status}`} aria-hidden="true" />
      {messages.taskStatuses[status]}
      <span className="canvas-board-count">{count}</span>
    </h3>
  );
}
