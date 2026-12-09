import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import { buildCanvasDependencies } from './canvasBoardModel.js';

export function useCanvasBoardPaths(
  surfaceRef: RefObject<HTMLDivElement | null>,
  dependencies: ReturnType<typeof buildCanvasDependencies>,
) {
  const [paths, setPaths] = useState<{ key: string; d: string; blocked: boolean }[]>([]);
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const updatePaths = () => setPaths(measureCanvasPaths(surface, dependencies));
    updatePaths();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePaths);
    observer?.observe(surface);
    window.addEventListener('resize', updatePaths);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  }, [dependencies, surfaceRef]);
  return paths;
}

function measureCanvasPaths(
  surface: HTMLElement,
  dependencies: ReturnType<typeof buildCanvasDependencies>,
): { key: string; d: string; blocked: boolean }[] {
  const surfaceRect = surface.getBoundingClientRect();
  return dependencies.map((dependency) => {
    const from = surface.querySelector<HTMLElement>(`[data-board-card="${dependency.fromId}"]`);
    const to = surface.querySelector<HTMLElement>(`[data-board-card="${dependency.toId}"]`);
    const fromRect = from?.getBoundingClientRect();
    const toRect = to?.getBoundingClientRect();
    const startX = fromRect ? fromRect.right - surfaceRect.left : 0;
    const startY = fromRect ? fromRect.top + fromRect.height / 2 - surfaceRect.top : 0;
    const endX = toRect ? toRect.left - surfaceRect.left : 0;
    const endY = toRect ? toRect.top + toRect.height / 2 - surfaceRect.top : 0;
    const curve = Math.max(24, Math.abs(endX - startX) / 2);
    return {
      key: dependency.key,
      blocked: dependency.blocked,
      d: `M ${startX} ${startY} C ${startX + curve} ${startY}, ${endX - curve} ${endY}, ${endX} ${endY}`,
    };
  });
}
