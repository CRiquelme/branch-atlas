import { messages } from '../../i18n/es.js';
import { buildCanvasBoardItems } from './canvasBoardModel.js';
import type { TaskStatus } from '../../types/index.js';
import { TaskStatusIndicator } from './TaskStatusIndicator.js';

export function CanvasBoardColumnHeading({
  items,
  status,
}: {
  items: ReturnType<typeof buildCanvasBoardItems>[number][];
  status: TaskStatus;
}) {
  const count = items.filter((item) => item.status === status).length;
  return (
    <h3 className="canvas-board-column">
      <TaskStatusIndicator status={status} kind="icon" />
      {messages.taskStatuses[status]}
      <span className="canvas-board-count">{count}</span>
    </h3>
  );
}
