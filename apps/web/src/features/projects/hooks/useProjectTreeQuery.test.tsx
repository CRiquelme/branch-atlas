import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const apiMock = vi.hoisted(() => ({ getProject: vi.fn() }));
vi.mock('../../../lib/api.js', () => ({ api: apiMock }));

import { useProjectTreeQuery } from './useProjectTreeQuery.js';

describe('useProjectTreeQuery', () => {
  it("waits for a selection and then loads that project's tree", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result, rerender } = renderHook(({ id }) => useProjectTreeQuery(id), {
      initialProps: { id: '' },
      wrapper,
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(apiMock.getProject).not.toHaveBeenCalled();

    apiMock.getProject.mockResolvedValueOnce({
      project: { id: 'p-1', name: 'Alpha' },
      branches: [],
    });
    rerender({ id: 'p-1' });
    await waitFor(() => expect(result.current.data?.project.name).toBe('Alpha'));
    expect(apiMock.getProject).toHaveBeenCalledWith('p-1');
  });
});
