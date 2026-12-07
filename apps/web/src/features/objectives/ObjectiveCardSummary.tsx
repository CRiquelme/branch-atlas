import { messages } from '../../i18n/es.js';
import type { Objective } from '../../lib/api.js';

export function ObjectiveCardSummary({ objective }: { objective: Objective }) {
  return (
    <>
      <div className="objective-card-heading">
        <div>
          <h3>{objective.title}</h3>
          <span className={`objective-status status-${objective.status}`}>
            {messages.objectiveStatuses[objective.status]}
          </span>
        </div>
        <strong>{messages.objectivePercent(objective.progress.percent)}</strong>
      </div>
      {objective.description ? <p>{objective.description}</p> : null}
      <p className="objective-done-when">
        <b>{messages.doneWhen}:</b> {objective.doneWhen}
      </p>
      <progress
        max={100}
        value={objective.progress.percent}
        aria-label={messages.objectiveProgress(objective.progress.percent)}
      />
    </>
  );
}
