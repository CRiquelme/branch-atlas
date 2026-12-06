import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const apiMock = vi.hoisted(() => ({ getProject: vi.fn() }));
vi.mock('../../../lib/api.js', () => ({ api: apiMock }));

import { useSelectProject } from './useSelectProject.js';
import { useProjectTreeQuery } from './useProjectTreeQuery.js';

describe('useSelectProject', () => {
  it('loads the selected tree before switching and shares its cached result', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const tree = { project: { id: 'p-1', name: 'Alpha' }, branches: [] };
    apiMock.getProject.mockResolvedValueOnce(tree);
    const { result } = renderHook(() => useSelectProject(), { wrapper });

    await act(async () => {
      await expect(result.current('p-1')).resolves.toEqual(tree);
    });
    const { result: treeQuery } = renderHook(() => useProjectTreeQuery('p-1'), { wrapper });
    await waitFor(() => expect(treeQuery.current.data).toEqual(tree));
    expect(apiMock.getProject).toHaveBeenCalledTimes(1);
  });

  it('propagates a load failure so the current project can remain selected', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    apiMock.getProject.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useSelectProject(), { wrapper });

    await act(async () => {
      await expect(result.current('p-2')).rejects.toThrow('offline');
    });
  });
});
