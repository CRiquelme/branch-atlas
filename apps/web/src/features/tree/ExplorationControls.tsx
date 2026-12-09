import { useEffect, useRef } from 'react';
import type { ExplorationControlState } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { BranchTypeSelect } from './BranchTypeSelect.js';
import { FocusSelect } from './FocusSelect.js';

export function ExplorationControls(props: ExplorationControlState) {
  const [query, setQuery] = props.query;
  const [branchFilter, setBranchFilter] = props.branchFilter;
  const [focusBranchId, setFocusBranchId] = props.focusBranchId;
  const [compact, setCompact] = props.compact;
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="exploration-controls" aria-label={messages.explorationControls}>
      <label>
        <span>{messages.searchBranches}</span>
        <input
          ref={searchRef}
          aria-label={messages.searchBranches}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </label>
      <BranchTypeSelect value={branchFilter} onChange={setBranchFilter} />
      <FocusSelect branches={props.branches} value={focusBranchId} onChange={setFocusBranchId} />
      <button type="button" aria-pressed={compact} onClick={() => setCompact(!compact)}>
        {compact ? messages.comfortableDensity : messages.compactDensity}
      </button>
      <button type="button" onClick={props.onToggleAll}>
        {messages.collapseExpandAll}
      </button>
    </div>
  );
}
