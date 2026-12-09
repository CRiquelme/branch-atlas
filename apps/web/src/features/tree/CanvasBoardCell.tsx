import { CanvasBoardCard } from './CanvasBoardCard.js';
import { buildCanvasBoardItems } from './canvasBoardModel.js';

export function CanvasBoardCell({
  items,
  selectedId,
  onSelect,
}: {
  items: ReturnType<typeof buildCanvasBoardItems>[number][];
  selectedId: string | null;
  onSelect: (item: ReturnType<typeof buildCanvasBoardItems>[number]) => void;
}) {
  return (
    <div className="canvas-board-cell">
      {items.map((item) => (
        <CanvasBoardCard
          key={item.id}
          item={item}
          selected={selectedId === item.id}
          onSelect={() => onSelect(item)}
        />
      ))}
    </div>
  );
}
