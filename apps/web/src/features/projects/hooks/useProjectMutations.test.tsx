import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const apiMock = vi.hoisted(() => ({
  listProjects: vi.fn(),
  getProject: vi.fn(),
  createProject: vi.fn(),
  createBranch: vi.fn(),
  createTask: vi.fn(),
  updateTaskStatus: vi.fn(),
}));
vi.mock('../../../lib/api.js', () => ({ api: apiMock }));

import { useProjectsQuery } from './useProjectsQuery.js';
import { useProjectTreeQuery } from './useProjectTreeQuery.js';
import { useProjectMutations } from './useProjectMutations.js';

const project = { id: 'p-1', name: 'Alpha' };
const tree = { project, branches: [] };

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe('useProjectMutations', () => {
  it('creates a project and refreshes the visible project list', async () => {
    const { wrapper } = setup();
    apiMock.listProjects.mockResolvedValueOnce([]).mockResolvedValueOnce([project]);
    apiMock.createProject.mockResolvedValue(project);
    const { result: list } = renderHook(() => useProjectsQuery(), { wrapper });
    await waitFor(() => expect(list.current.data).toEqual([]));
    const { result: mutations } = renderHook(() => useProjectMutations('p-1'), { wrapper });

    await act(async () => mutations.current.createProject.mutateAsync({ name: 'Alpha' }));
    await waitFor(() => expect(list.current.data).toEqual([project]));
    expect(apiMock.createProject.mock.calls[0]?.[0]).toEqual({ name: 'Alpha' });
  });

  it('keeps a branch parent and task description in their requests', async () => {
    const { wrapper } = setup();
    apiMock.getProject.mockResolvedValue(tree);
    apiMock.createBranch.mockResolvedValue({ id: 'b-2' });
    apiMock.createTask.mockResolvedValue({ id: 't-2' });
    const { result: projectQuery } = renderHook(() => useProjectTreeQuery('p-1'), { wrapper });
    await waitFor(() => expect(projectQuery.current.data).toEqual(tree));
    const { result: mutations } = renderHook(() => useProjectMutations('p-1'), { wrapper });

    await act(async () => {
      await mutations.current.createBranch.mutateAsync({
        name: 'Child',
        description: 'Child work',
        parentId: 'b-1',
      });
    });
    await act(async () => {
      await mutations.current.createTask.mutateAsync({
        branchId: 'b-1',
        title: 'Ship',
        description: 'Release',
      });
    });

    expect(apiMock.createBranch.mock.calls[0]).toEqual([
      'p-1',
      { name: 'Child', description: 'Child work', parentId: 'b-1' },
    ]);
    expect(apiMock.createTask.mock.calls[0]).toEqual([
      'b-1',
      { title: 'Ship', description: 'Release' },
    ]);
  });
});

describe('useProjectMutations query refresh', () => {
  it.each([
    [
      'branch',
      'createBranch',
      (mutations: ReturnType<typeof useProjectMutations>) =>
        mutations.createBranch.mutateAsync({ name: 'Core', description: 'Core work' }),
      () =>
        expect(apiMock.createBranch.mock.calls[0]).toEqual([
          'p-1',
          { name: 'Core', description: 'Core work' },
        ]),
    ],
    [
      'task',
      'createTask',
      (mutations: ReturnType<typeof useProjectMutations>) =>
        mutations.createTask.mutateAsync({ branchId: 'b-1', title: 'Ship' }),
      () => expect(apiMock.createTask.mock.calls[0]).toEqual(['b-1', { title: 'Ship' }]),
    ],
    [
      'status',
      'updateTaskStatus',
      (mutations: ReturnType<typeof useProjectMutations>) =>
        mutations.updateTaskStatus.mutateAsync({ taskId: 't-1', status: 'working' }),
      () => expect(apiMock.updateTaskStatus.mock.calls[0]).toEqual(['t-1', 'working']),
    ],
  ])(
    'saves a %s and reloads the selected project tree',
    async (_label, _method, mutate, expectedCall) => verifyMutationReload(mutate, expectedCall),
  );
});

async function verifyMutationReload(
  mutate: (mutations: ReturnType<typeof useProjectMutations>) => Promise<unknown>,
  expectedCall: () => unknown,
) {
  const { queryClient, wrapper } = setup();
  apiMock.getProject.mockResolvedValue(tree);
  const { result: projectQuery } = renderHook(() => useProjectTreeQuery('p-1'), { wrapper });
  await waitFor(() => expect(projectQuery.current.data).toEqual(tree));
  apiMock.getProject.mockResolvedValue({ ...tree, version: 2 });
  apiMock.createBranch.mockResolvedValue({ id: 'b-1' });
  apiMock.createTask.mockResolvedValue({ id: 't-1' });
  apiMock.updateTaskStatus.mockResolvedValue({ id: 't-1', status: 'working' });
  const { result: mutations } = renderHook(() => useProjectMutations('p-1'), { wrapper });

  await act(async () => mutate(mutations.current));
  await waitFor(() => expect(apiMock.getProject).toHaveBeenCalledTimes(2));
  expect(expectedCall()).toBeTruthy();
  expect(queryClient.getQueryData(['projects', 'tree', 'p-1'])).toEqual({ ...tree, version: 2 });
}
