import { CircleDashed, Diamond, FlaskConical, Square } from 'lucide-react';
import type { BranchKind } from '@branchatlas/shared';
import { messages } from '../../i18n/es.js';

export function BranchKindIndicator({ kind }: { kind: BranchKind }) {
  const Icon = branchKindIcons[kind];
  return (
    <span className={`state-indicator branch-kind branch-kind-${kind}`}>
      <Icon className="branch-kind-icon" aria-hidden="true" />
      <span>{messages.branchKinds[kind]}</span>
    </span>
  );
}

const branchKindIcons = {
  main: Square,
  secondary: Diamond,
  experimental: FlaskConical,
  discarded: CircleDashed,
} as const;
