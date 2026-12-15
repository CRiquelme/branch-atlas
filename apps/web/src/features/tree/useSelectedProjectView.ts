import { useEffect, useState } from 'react';
import type { ProjectView } from '../../types/index.js';

const PROPOSAL_KEY = 'branch-atlas:proposal';

export function useSelectedProjectView() {
  const [view, setView] = useState(readProjectView);
  useEffect(() => {
    const syncView = () => setView(readProjectView());
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);
  const selectView = (nextView: ProjectView) => {
    const url = new URL(window.location.href);
    url.pathname = projectViewPath(nextView);
    url.search = '';
    window.history.pushState({}, '', url);
    setView(nextView);
    persistProposal(nextView);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return [view, selectView] as const;
}

export function readStoredProposal(): 'instrument' | 'canvas' {
  try {
    return window.localStorage.getItem(PROPOSAL_KEY) === 'lienzo' ? 'canvas' : 'instrument';
  } catch {
    return 'instrument';
  }
}

function persistProposal(view: ProjectView) {
  try {
    window.localStorage.setItem(PROPOSAL_KEY, view === 'canvas' ? 'lienzo' : 'instrumento');
  } catch {
    // localStorage unavailable; keep in-memory navigation.
  }
}

function readProjectView(): ProjectView {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  switch (path) {
    case '/arbol':
      return 'tree';
    case '/objetivo':
      return 'goal';
    case '/lienzo':
      return 'canvas';
    case '/estado':
    case '/':
    default:
      return 'status';
  }
}

function projectViewPath(view: ProjectView) {
  switch (view) {
    case 'status':
      return '/estado';
    case 'tree':
      return '/arbol';
    case 'goal':
      return '/objetivo';
    case 'canvas':
      return '/lienzo';
  }
}
