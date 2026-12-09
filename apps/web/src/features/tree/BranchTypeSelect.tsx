import type { BranchFilter } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function BranchTypeSelect({
  value,
  onChange,
}: {
  value: BranchFilter;
  onChange: (value: BranchFilter) => void;
}) {
  return (
    <label>
      <span>{messages.branchType}</span>
      <select
        aria-label={messages.branchType}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value as BranchFilter)}
      >
        <option value="all">{messages.branchTypes.all}</option>
        <option value="root">{messages.branchTypes.root}</option>
        <option value="child">{messages.branchTypes.child}</option>
      </select>
    </label>
  );
}
