import { GitBranch, GitFork } from 'lucide-react';
import type { BranchKind } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function BranchKindIndicator({ kind }: { kind: BranchKind }) {
  const Icon = kind === 'main' ? GitBranch : GitFork;
  return (
    <span className={`state-indicator branch-kind branch-kind-${kind}`}>
      <Icon className="branch-kind-icon" aria-hidden="true" />
      <span>{messages.branchKinds[kind]}</span>
    </span>
  );
}
