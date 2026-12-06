import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api.js';
import { projectKeys } from './projectKeys.js';

export function useProjectTreeQuery(projectId: string) {
  return useQuery({
    queryKey: projectKeys.tree(projectId),
    queryFn: () => api.getProject(projectId),
    enabled: projectId.length > 0,
    staleTime: 30_000,
  });
}
