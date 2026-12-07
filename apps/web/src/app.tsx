import { useRef, useState } from 'react';
import type { CreationFormValues, CreationTarget, TaskStatus } from './types/index.js';
import { CreationDialog } from './features/creation/CreationDialog.js';
import { ProjectSidebar } from './features/projects/ProjectSidebar.js';
import { useProjectMutations } from './features/projects/hooks/useProjectMutations.js';
import { useProjectsQuery } from './features/projects/hooks/useProjectsQuery.js';
import { useSelectProject } from './features/projects/hooks/useSelectProject.js';
import { useProjectTreeQuery } from './features/projects/hooks/useProjectTreeQuery.js';
import { ProjectTreeView } from './features/tree/ProjectTreeView.js';
import { WorkspaceHeader } from './features/workspace/WorkspaceHeader.js';
import { BranchDetailSheet } from './features/tree/BranchDetailSheet.js';
import { messages } from './i18n/es.js';

export function App() {
  const projectsQuery = useProjectsQuery();
  const projects = projectsQuery.data ?? [];
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const projectId = projects.some((project) => project.id === selectedProjectId)
    ? selectedProjectId
    : (projects[0]?.id ?? '');
  const treeQuery = useProjectTreeQuery(projectId);
  const selectProject = useSelectProject();
  const mutations = useProjectMutations(projectId);
  const [actionBusy, setActionBusy] = useState(false);
  const [selectionBusy, setSelectionBusy] = useState(false);
  const [error, setError] = useState('');
  const tree = treeQuery.data ?? null;
  const loading =
    projectsQuery.isPending || Boolean(projectId && treeQuery.isPending) || selectionBusy;
  const initialLoadError = Boolean(projectsQuery.isError || (projectId && treeQuery.isError));
  const busy =
    actionBusy || selectionBusy || Object.values(mutations).some((mutation) => mutation.isPending);
  const [creationTarget, setCreationTarget] = useState<CreationTarget | null>(null);
  const [openBranchId, setOpenBranchId] = useState<string | null>(null);
  const [collapsedBranchIds, setCollapsedBranchIds] = useState<Set<string>>(new Set());
  const dialogOpener = useRef<HTMLElement | null>(null);
  const selectionSequence = useRef(0);

  const runAction = async <T,>(action: () => Promise<T>): Promise<T | null> => {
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

  const openCreation = (target: CreationTarget, trigger: HTMLElement) => {
    dialogOpener.current = trigger;
    setCreationTarget(target);
  };

  const toggleBranch = (branchId: string) => {
    setCollapsedBranchIds((current) => {
      const next = new Set(current);
      if (next.has(branchId)) next.delete(branchId);
      else next.add(branchId);
      return next;
    });
  };

  const submitCreation = async (values: CreationFormValues) => {
    if (values.kind === 'project') {
      const created = await runAction(() =>
        mutations.createProject.mutateAsync({
          name: values.name,
          ...(values.description ? { description: values.description } : {}),
        }),
      );
      if (created) {
        setSelectedProjectId(created.id);
        setCreationTarget(null);
      }
      return;
    }

    if (values.kind === 'branch') {
      const created = await runAction(() =>
        mutations.createBranch.mutateAsync({
          name: values.name,
          description: values.description,
          ...(values.parentBranchId ? { parentId: values.parentBranchId } : {}),
        }),
      );
      if (created && values.parentBranchId) {
        const parentBranchId = values.parentBranchId;
        setCollapsedBranchIds((current) => {
          const next = new Set(current);
          next.delete(parentBranchId);
          return next;
        });
      }
      if (created) setCreationTarget(null);
      return;
    }

    const created = await runAction(() =>
      mutations.createTask.mutateAsync({
        branchId: values.branchId,
        title: values.title,
        ...(values.description ? { description: values.description } : {}),
      }),
    );
    if (created) setCreationTarget(null);
  };

  const createProject = (trigger: HTMLElement) => openCreation({ kind: 'project' }, trigger);
  const createRootBranch = (trigger: HTMLElement) => openCreation({ kind: 'root-branch' }, trigger);
  const createChildBranch = (branchId: string, trigger: HTMLElement) =>
    openCreation({ kind: 'child-branch', parentBranchId: branchId }, trigger);
  const createTask = (branchId: string, trigger: HTMLElement) =>
    openCreation({ kind: 'task', branchId }, trigger);

  return (
    <div className="app-shell">
      <WorkspaceHeader busy={busy} onCreateProject={createProject} />
      <div className="workspace">
        <ProjectSidebar
          projects={projects}
          selectedProjectId={projectId}
          loading={loading}
          busy={busy}
          onSelectProject={(projectId) => {
            const sequence = ++selectionSequence.current;
            setSelectionBusy(true);
            setError('');
            void selectProject(projectId)
              .then(() => {
                if (selectionSequence.current === sequence) setSelectedProjectId(projectId);
              })
              .catch((cause: unknown) => {
                if (selectionSequence.current === sequence) {
                  setError(cause instanceof Error ? cause.message : messages.loadErrorHeading);
                }
              })
              .finally(() => {
                if (selectionSequence.current === sequence) setSelectionBusy(false);
              });
          }}
          onCreateProject={createProject}
        />
        <main className="main-panel">
          <ProjectTreeView
            tree={tree}
            loading={loading}
            initialLoadError={initialLoadError}
            error={
              creationTarget
                ? ''
                : error || projectsQuery.error?.message || treeQuery.error?.message || ''
            }
            busy={busy}
            collapsedBranchIds={collapsedBranchIds}
            onToggleBranch={toggleBranch}
            onCreateProject={createProject}
            onCreateRootBranch={createRootBranch}
            onCreateChildBranch={createChildBranch}
            onCreateTask={createTask}
            onOpenBranch={setOpenBranchId}
            onUpdateTaskStatus={(taskId: string, status: TaskStatus) => {
              void runAction(() => mutations.updateTaskStatus.mutateAsync({ taskId, status }));
            }}
            onRetry={() => {
              setError('');
              void projectsQuery.refetch().then((result) => {
                const id = result.data?.[0]?.id;
                if (id) setSelectedProjectId(id);
                return id ? treeQuery.refetch() : undefined;
              });
            }}
            onDismissError={() => setError('')}
          />
        </main>
      </div>
      {creationTarget && (
        <CreationDialog
          target={creationTarget}
          busy={busy}
          error={error}
          parentBranchName={
            creationTarget.kind === 'child-branch'
              ? (tree?.branches.find((branch) => branch.id === creationTarget.parentBranchId)
                  ?.name ?? null)
              : null
          }
          restoreFocusTarget={() => dialogOpener.current}
          onClose={() => setCreationTarget(null)}
          onDismissError={() => setError('')}
          onSubmit={(values) => {
            void submitCreation(values);
          }}
        />
      )}
      {tree && openBranchId && (
        <BranchDetailSheet
          tree={tree}
          branchId={openBranchId}
          onClose={() => setOpenBranchId(null)}
          onOpenBranch={setOpenBranchId}
        />
      )}
    </div>
  );
}
