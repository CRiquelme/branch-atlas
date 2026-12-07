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
  const view = new URLSearchParams(window.location.search).get('vista');
  return view === 'arbol' ? 'tree' : view === 'objetivo' ? 'goal' : 'status';
}
