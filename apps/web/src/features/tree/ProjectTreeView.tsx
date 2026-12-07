import { LoadErrorState } from './LoadErrorState.js';
import { LoadingState } from './LoadingState.js';
import { EmptyProjectState } from './EmptyProjectState.js';
import { ProjectTreeReady } from './ProjectTreeReady.js';
import { ErrorBanner } from './ErrorBanner.js';
import type { ProjectTreeViewProps } from '../../types/index.js';

export function ProjectTreeView(props: ProjectTreeViewProps) {
  const { tree, loading, initialLoadError, error, onDismissError } = props;

  return (
    <>
      {error ? <ErrorBanner error={error} onDismiss={onDismissError} /> : null}
      {loading ? (
        <LoadingState />
      ) : initialLoadError ? (
        <LoadErrorState onRetry={props.onRetry} />
      ) : tree ? (
        <ProjectTreeReady {...props} tree={tree} />
      ) : (
        <EmptyProjectState onCreateProject={props.onCreateProject} />
      )}
    </>
  );
}
