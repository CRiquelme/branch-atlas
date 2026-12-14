import { messages } from '../../i18n/es.js';
import { buildCanvasBoardItems } from './canvasBoardModel.js';
import { getCanvasLane, canvasStatuses } from './canvasBoardModel.js';
import { CanvasBoardColumnHeading } from './CanvasBoardColumnHeading.js';
import { CanvasBoardCell } from './CanvasBoardCell.js';

const lanes = [
  { id: 'primary', label: messages.canvasLaneTypes.primary },
  { id: 'secondary', label: messages.canvasLaneTypes.secondary },
];

export function CanvasBoardGrid({
  items,
  selectedId,
  onSelect,
}: {
  items: ReturnType<typeof buildCanvasBoardItems>[number][];
  selectedId: string | null;
  onSelect: (item: ReturnType<typeof buildCanvasBoardItems>[number]) => void;
}) {
  return (
    <div className="canvas-board-grid">
      <div className="canvas-board-corner" aria-hidden="true" />
      {canvasStatuses.map((status) => (
        <CanvasBoardColumnHeading key={status} items={items} status={status} />
      ))}
      {lanes.map((lane) => (
        <section className="canvas-board-lane" key={lane.id} aria-label={lane.label}>
          <h3>{lane.label}</h3>
          {canvasStatuses.map((status) => (
            <CanvasBoardCell
              key={`${lane.id}-${status}`}
              items={items.filter(
                (item) => getCanvasLane(item.branch) === lane.id && item.status === status,
              )}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
