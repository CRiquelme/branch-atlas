import { useEffect, useState } from 'react';
import type { ProjectView } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function ProjectViewSelector({ branchCount }: { branchCount: number }) {
  const [view, setView] = useViewState();
  const selectView = (nextView: ProjectView) => {
    const url = new URL(window.location.href);
    url.searchParams.set('vista', projectViewParam(nextView));
    url.searchParams.set('propuesta', nextView === 'canvas' ? 'lienzo' : 'instrumento');
    window.history.pushState({}, '', url);
    setView(nextView);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="tree-toolbar">
      <div className="tree-toolbar-heading">
        <span>
          {messages.projectTree} <b>{messages.branchCount(branchCount)}</b>
        </span>
        <div className="view-toggle" role="group" aria-label={messages.viewSelectorLabel}>
          {(Object.keys(messages.projectViews) as ProjectView[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              className={view === option ? 'selected' : ''}
              onClick={() => selectView(option)}
            >
              {messages.projectViews[option]}
            </button>
          ))}
        </div>
      </div>
      <span className="tree-help">{messages.viewHelp[view]}</span>
    </div>
  );
}

function useViewState() {
  const [view, setView] = useState(readProjectView);
  useEffect(() => {
    const syncView = () => setView(readProjectView());
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);
  return [view, setView] as const;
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
