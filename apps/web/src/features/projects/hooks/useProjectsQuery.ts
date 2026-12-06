import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api.js';
import { projectKeys } from './projectKeys.js';

export function useProjectsQuery() {
  return useQuery({ queryKey: projectKeys.lists(), queryFn: api.listProjects });
}
