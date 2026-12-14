import type { ProjectView } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { useSelectedProjectView } from './useSelectedProjectView.js';

export function ProjectViewSelector({ branchCount }: { branchCount: number }) {
  const [view, selectView] = useSelectedProjectView();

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
