import type { CanvasBoardCellProps } from '../../types/index.js';
import { CanvasBoardCard } from './CanvasBoardCard.js';

export function CanvasBoardCell({ items, selectedId, onSelect }: CanvasBoardCellProps) {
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
