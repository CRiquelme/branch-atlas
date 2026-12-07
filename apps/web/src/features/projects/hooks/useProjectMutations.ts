import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TaskStatus } from '../../../types/index.js';
import { api } from '../../../lib/api.js';
import { projectKeys } from './projectKeys.js';

export function useProjectMutations(projectId: string) {
  const queryClient = useQueryClient();
  const createProject = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
  });
  const createBranch = useMutation({
    mutationFn: ({
      name,
      description,
      parentId,
    }: {
      name: string;
      description: string;
      parentId?: string;
    }) => api.createBranch(projectId, { name, description, ...(parentId ? { parentId } : {}) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.tree(projectId) }),
  });
  const createTask = useMutation({
    mutationFn: ({
      branchId,
      title,
      description,
    }: {
      branchId: string;
      title: string;
      description?: string;
    }) => api.createTask(branchId, { title, ...(description ? { description } : {}) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.tree(projectId) }),
  });
  const updateTaskStatus = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      api.updateTaskStatus(taskId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.tree(projectId) }),
  });

  return { createProject, createBranch, createTask, updateTaskStatus };
}
