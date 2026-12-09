import type { CanvasBoardPathsProps } from '../../types/index.js';

export function CanvasBoardPaths({ paths }: CanvasBoardPathsProps) {
  return (
    <svg className="canvas-board-links" aria-hidden="true">
      <defs>
        <marker
          id="canvas-board-arrow"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M 0 0 L 8 4 L 0 8 z" />
        </marker>
      </defs>
      {paths.map((path) => (
        <path
          key={path.key}
          d={path.d}
          className={
            path.blocked ? 'canvas-board-link canvas-board-link-blocked' : 'canvas-board-link'
          }
          data-dependency={path.key}
        />
      ))}
    </svg>
  );
}
