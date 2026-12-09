import { CirclePlus, PanelsTopLeft } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { EmptyProjectStateProps } from '../../types/index.js';
import { DataStateIndicator } from './DataStateIndicator.js';

export function EmptyProjectState({ onCreateProject }: EmptyProjectStateProps) {
  return (
    <div className="empty-project">
      <DataStateIndicator state="empty" />
      <div className="empty-icon">
        <PanelsTopLeft />
      </div>
      <div className="eyebrow">{messages.brandName.toUpperCase()}</div>
      <h1>{messages.emptyHeading}</h1>
      <p>{messages.emptyDescription}</p>
      <Button variant="primary" onClick={(event) => onCreateProject(event.currentTarget)}>
        <CirclePlus size={16} /> {messages.createProject}
      </Button>
    </div>
  );
}
