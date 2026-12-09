import { useMemo, useRef, useState } from 'react';
import { messages } from '../../i18n/es.js';
import type { ProjectViewContentProps } from '../../types/index.js';
import { buildCanvasBoardItems, buildCanvasDependencies } from './canvasBoardModel.js';
import { CanvasBoardGrid } from './CanvasBoardGrid.js';
import { CanvasBoardPaths } from './CanvasBoardPaths.js';
import { useCanvasBoardPaths } from './useCanvasBoardPaths.js';
import './canvas-board.css';

export function CanvasBoard(props: ProjectViewContentProps) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = useMemo(() => buildCanvasBoardItems(props.tree.branches), [props.tree.branches]);
  const dependencies = useMemo(() => buildCanvasDependencies(items), [items]);
  const paths = useCanvasBoardPaths(surfaceRef, dependencies);
  const selectItem = (item: ReturnType<typeof buildCanvasBoardItems>[number]) => {
    setSelectedId(item.id);
    props.onOpenBranch(item.branch.id);
  };

  return (
    <div className="canvas-board-viewport" role="region" aria-label={messages.canvasBoardLabel}>
      <div className="canvas-board-surface" ref={surfaceRef}>
        <CanvasBoardPaths paths={paths} />
        <CanvasBoardGrid items={items} selectedId={selectedId} onSelect={selectItem} />
      </div>
    </div>
  );
}
