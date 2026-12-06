export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  tree: (projectId: string) => [...projectKeys.all, 'tree', projectId] as const,
};
