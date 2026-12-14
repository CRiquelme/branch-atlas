import { useEffect, useState } from 'react';
import type { ProjectView } from '../../types/index.js';

export function useSelectedProjectView() {
  const [view, setView] = useState(readProjectView);
  useEffect(() => {
    const syncView = () => setView(readProjectView());
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);
  const selectView = (nextView: ProjectView) => {
    const url = new URL(window.location.href);
    url.searchParams.set('vista', projectViewParam(nextView));
    url.searchParams.set('propuesta', nextView === 'canvas' ? 'lienzo' : 'instrumento');
    window.history.pushState({}, '', url);
    setView(nextView);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return [view, selectView] as const;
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

function projectViewParam(view: ProjectView) {
  switch (view) {
    case 'status':
      return 'estado';
    case 'tree':
      return 'arbol';
    case 'goal':
      return 'objetivo';
    case 'canvas':
      return 'lienzo';
  }
}
