import type { ExplorationControlState } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function FocusSelect({
  branches,
  value,
  onChange,
}: {
  branches: ExplorationControlState['branches'];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{messages.focusLineage}</span>
      <select
        aria-label={messages.focusLineage}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <option value="">{messages.noFocus}</option>
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {`${branch.name} · ${messages.branchOption}`}
          </option>
        ))}
      </select>
    </label>
  );
}
