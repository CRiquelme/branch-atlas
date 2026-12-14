import { useRef, useState } from 'react';
import type {
  CreationFormValues,
  CreationTarget,
  WorkspaceAction,
  WorkspaceCreationOptions,
  WorkspaceMutations,
} from '../../types/index.js';

export function useWorkspaceCreation({
  mutations,
  runAction,
  error,
  setSelectedProjectId,
  setError,
  setCollapsedBranchIds,
}: WorkspaceCreationOptions) {
  const [target, setTarget] = useState<CreationTarget | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = (nextTarget: CreationTarget, trigger: HTMLElement) => {
    opener.current = trigger;
    setTarget(nextTarget);
  };

  const submit = async (values: CreationFormValues) => {
    const created = await createValue(values, mutations, runAction);
    if (!created) return;
    if (values.kind === 'project' && typeof created === 'string') setSelectedProjectId(created);
    if (values.kind === 'branch' && values.parentBranchId) {
      const parentBranchId = values.parentBranchId;
      setCollapsedBranchIds((current) => {
        const next = new Set(current);
        next.delete(parentBranchId);
        return next;
      });
    }
    setTarget(null);
  };

  return {
    actions: {
      createProject: (trigger: HTMLElement) => open({ kind: 'project' }, trigger),
      createRootBranch: (trigger: HTMLElement) => open({ kind: 'root-branch' }, trigger),
      createChildBranch: (branchId: string, trigger: HTMLElement) =>
        open({ kind: 'child-branch', parentBranchId: branchId }, trigger),
      createTask: (branchId: string, trigger: HTMLElement) =>
        open({ kind: 'task', branchId }, trigger),
    },
    dialog: {
      target,
      error,
      restoreFocusTarget: () => opener.current,
      close: () => setTarget(null),
      submit: (values: CreationFormValues) => {
        setError('');
        void submit(values);
      },
    },
  };
}

async function createValue(
  values: CreationFormValues,
  mutations: WorkspaceMutations,
  runAction: WorkspaceAction,
) {
  if (values.kind === 'project') {
    const created = await runAction(() =>
      mutations.createProject.mutateAsync({
        name: values.name,
        ...(values.description ? { description: values.description } : {}),
      }),
    );
    return created?.id ?? null;
  }
  if (values.kind === 'branch') {
    const created = await runAction(() =>
      mutations.createBranch.mutateAsync({
        name: values.name,
        description: values.description,
        branchKind: values.branchKind,
        ...(values.parentBranchId ? { parentId: values.parentBranchId } : {}),
      }),
    );
    return created ? true : null;
  }
  const created = await runAction(() =>
    mutations.createTask.mutateAsync({
      branchId: values.branchId,
      title: values.title,
      ...(values.description ? { description: values.description } : {}),
    }),
  );
  return created ? true : null;
}
