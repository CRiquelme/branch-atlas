import { useEffect, useState } from 'react';
import type { ProjectView } from '../../types/index.js';

export function useSelectedProjectView() {
  const [view, setView] = useState(readProjectView);
  useEffect(() => {
    const syncView = () => setView(readProjectView());
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);
  return view;
}

function readProjectView(): ProjectView {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('vista');
  const proposal = params.get('propuesta');
  return proposal === 'lienzo' || (proposal === null && view === 'lienzo')
    ? 'canvas'
    : view === 'arbol'
      ? 'tree'
      : view === 'objetivo'
        ? 'goal'
        : 'status';
}
