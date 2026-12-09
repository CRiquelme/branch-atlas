import { Skeleton } from '../../components/ui/skeleton.js';
import { messages } from '../../i18n/es.js';
import { DataStateIndicator } from './DataStateIndicator.js';

export function LoadingState() {
  return (
    <div className="center-state" role="status" aria-label={messages.loadingProjects}>
      <DataStateIndicator state="loading" />
      <Skeleton className="loading-skeleton" />
      <p>{messages.loadingProjects}</p>
    </div>
  );
}
