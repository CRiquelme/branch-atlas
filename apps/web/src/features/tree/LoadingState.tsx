import { Skeleton } from '../../components/ui/skeleton.js';
import { messages } from '../../i18n/es.js';

export function LoadingState() {
  return (
    <div className="center-state" role="status" aria-label={messages.loadingProjects}>
      <Skeleton className="loading-skeleton" />
      <p>{messages.loadingProjects}</p>
    </div>
  );
}
