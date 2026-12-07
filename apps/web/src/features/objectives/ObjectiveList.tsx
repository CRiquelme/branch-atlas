import type { Objective } from '../../lib/api.js';
import { messages } from '../../i18n/es.js';
import { ObjectiveCard } from './ObjectiveCard.js';

export function ObjectiveList({
  objectives,
  busy,
  onToggle,
}: {
  objectives: Objective[];
  busy: boolean;
  onToggle: (objectiveId: string, taskId: string, completed: boolean) => void;
}) {
  return objectives.length ? (
    <div className="objective-list">
      {objectives.map((objective) => (
        <ObjectiveCard
          key={objective.id}
          objective={objective}
          busy={busy}
          onToggle={(taskId, completed) => onToggle(objective.id, taskId, completed)}
        />
      ))}
    </div>
  ) : (
    <p className="objective-empty">{messages.objectivesEmpty}</p>
  );
}
