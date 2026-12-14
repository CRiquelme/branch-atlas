import { Ban, Check, Circle, CircleDashed, Clock3, LoaderCircle, Minus } from 'lucide-react';
import type { TaskStatus, TaskStatusIndicatorProps } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function TaskStatusIndicator({ status, kind }: TaskStatusIndicatorProps) {
  const Icon = taskStatusIcons[status];
  return (
    <span className={`state-indicator state-${status}`}>
      <Icon className="state-indicator-icon" aria-hidden="true" />
      {kind === 'labelled' ? <span>{messages.taskStatuses[status]}</span> : null}
    </span>
  );
}

const taskStatusIcons: Record<TaskStatus, typeof Circle> = {
  pending: CircleDashed,
  working: LoaderCircle,
  in_review: Clock3,
  blocked: Ban,
  completed: Check,
  discarded: Minus,
};
