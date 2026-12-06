import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/api.js';
import { projectKeys } from './projectKeys.js';

export function useSelectProject() {
  const queryClient = useQueryClient();
  return (projectId: string) =>
    queryClient.fetchQuery({
      queryKey: projectKeys.tree(projectId),
      queryFn: () => api.getProject(projectId),
      staleTime: 30_000,
    });
}
