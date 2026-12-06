import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const apiMock = vi.hoisted(() => ({ listProjects: vi.fn(), getProject: vi.fn() }));
vi.mock("../../../lib/api.js", () => ({ api: apiMock }));

import { useProjectsQuery } from "./useProjectsQuery.js";

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

describe("useProjectsQuery", () => {
  it("loads the project list and refreshes it on retry", async () => {
    const { queryClient, wrapper } = setup();
    apiMock.listProjects.mockResolvedValueOnce([{ id: "project-1", name: "Atlas" }]);
    const { result } = renderHook(() => useProjectsQuery(), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([{ id: "project-1", name: "Atlas" }]));
    expect(result.current.isPending).toBe(false);

    apiMock.listProjects.mockResolvedValueOnce([{ id: "project-2", name: "Orbit" }]);
    await act(async () => {
      await result.current.refetch();
    });
    await waitFor(() => expect(result.current.data).toEqual([{ id: "project-2", name: "Orbit" }]));
    expect(apiMock.listProjects).toHaveBeenCalledTimes(2);
    queryClient.clear();
  });
});
