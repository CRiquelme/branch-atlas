import { useState } from 'react';
import type { TaskStatus, WorkspaceAction } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { useProjectMutations } from '../projects/hooks/useProjectMutations.js';
import { useProjectsQuery } from '../projects/hooks/useProjectsQuery.js';
import { useProjectTreeQuery } from '../projects/hooks/useProjectTreeQuery.js';
import { useWorkspaceSelection } from './useWorkspaceSelection.js';
import { useWorkspaceCreation } from './useWorkspaceCreation.js';

export function useWorkspace() {
  const projectsQuery = useProjectsQuery();
  const projects = projectsQuery.data ?? [];
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState('');
  const selection = useWorkspaceSelection(projects, setError);
  const treeQuery = useProjectTreeQuery(selection.projectId);
  const mutations = useProjectMutations(selection.projectId);
  const tree = treeQuery.data ?? null;
  const viewState = getWorkspaceViewState({
    projectsPending: projectsQuery.isPending,
    treePending: treeQuery.isPending,
    projectId: selection.projectId,
    projectsError: projectsQuery.isError,
    treeError: treeQuery.isError,
    selectionBusy: selection.busy,
  });
  const busy =
    actionBusy || selection.busy || Object.values(mutations).some((mutation) => mutation.isPending);

  const runAction = createRunAction(setActionBusy, setError);
  const creation = useWorkspaceCreation({
    mutations,
    runAction,
    error,
    setSelectedProjectId: selection.setSelectedProjectId,
    setError,
    setCollapsedBranchIds: selection.setCollapsedBranchIds,
  });

  return {
    ...selection,
    ...creation.actions,
    creation: creation.dialog,
    projects,
    tree,
    ...viewState,
    busy,
    treeError: getTreeError(
      Boolean(creation.dialog.target),
      error,
      projectsQuery.error?.message,
      treeQuery.error?.message,
    ),
    updateTaskStatus: (taskId: string, status: TaskStatus) => {
      void runAction(() => mutations.updateTaskStatus.mutateAsync({ taskId, status }));
    },
    retry: createRetryHandler(
      setError,
      projectsQuery.refetch,
      selection.setSelectedProjectId,
      treeQuery.refetch,
    ),
    dismissError: () => setError(''),
  };
}

function createRunAction(
  setActionBusy: (busy: boolean) => void,
  setError: (error: string) => void,
): WorkspaceAction {
  return async <T>(action: () => Promise<T>): Promise<T | null> => {
    setActionBusy(true);
    setError('');
    try {
      return await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : messages.creationFailed);
      return null;
    } finally {
      setActionBusy(false);
    }
  };
}

function createRetryHandler(
  setError: (error: string) => void,
  refetchProjects: () => Promise<{ data: { id: string }[] | undefined }>,
  setSelectedProjectId: (projectId: string) => void,
  refetchTree: () => Promise<unknown>,
) {
  return () => {
    setError('');
    void refetchProjects().then((result) => {
      const projectId = result.data?.[0]?.id;
      if (projectId) setSelectedProjectId(projectId);
      return projectId ? refetchTree() : undefined;
    });
  };
}

function getWorkspaceViewState({
  projectsPending,
  treePending,
  projectId,
  projectsError,
  treeError,
  selectionBusy,
}: {
  projectsPending: boolean;
  treePending: boolean;
  projectId: string;
  projectsError: boolean;
  treeError: boolean;
  selectionBusy: boolean;
}) {
  return {
    loading: projectsPending || Boolean(projectId && treePending) || selectionBusy,
    initialLoadError: Boolean(projectsError || (projectId && treeError)),
  };
}

function getTreeError(
  dialogOpen: boolean,
  actionError: string,
  projectsError?: string,
  treeError?: string,
) {
  return dialogOpen ? '' : actionError || projectsError || treeError || '';
}
