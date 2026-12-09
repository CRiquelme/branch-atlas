import { PanelsTopLeft } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { LoadErrorStateProps } from '../../types/index.js';
import { DataStateIndicator } from './DataStateIndicator.js';

export function LoadErrorState({ onRetry }: LoadErrorStateProps) {
  return (
    <div className="empty-project">
      <DataStateIndicator state="error" />
      <div className="empty-icon">
        <PanelsTopLeft />
      </div>
      <h1>{messages.loadErrorHeading}</h1>
      <p>{messages.loadErrorDescription}</p>
      <Button variant="primary" onClick={onRetry}>
        {messages.retry}
      </Button>
    </div>
  );
}
