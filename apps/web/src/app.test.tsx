import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project, ProjectTree } from "@branchatlas/shared";

const apiMock = vi.hoisted(() => ({
  listProjects: vi.fn(),
  getProject: vi.fn(),
  createProject: vi.fn(),
  createBranch: vi.fn(),
  createTask: vi.fn(),
  updateTaskStatus: vi.fn(),
}));

vi.mock("./lib/api.js", () => ({ api: apiMock }));

import { App } from "./app.js";

const project: Project = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Alpha",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const tree: ProjectTree = { project, branches: [] };

describe("project workspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.listProjects.mockResolvedValue([]);
    apiMock.getProject.mockResolvedValue(tree);
    apiMock.createProject.mockResolvedValue(project);
  });

  it("shows a truthful empty state and creates a project through the API", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByRole("heading", {
        name: "El trabajo merece un mapa.",
      }),
    ).toBeInTheDocument();
    apiMock.listProjects.mockResolvedValue([project]);
    await user.click(screen.getByRole("button", { name: "Nuevo proyecto" }));
    await user.type(
      screen.getByPlaceholderText("Por ejemplo, Lanzamiento de producto"),
      "Alpha",
    );
    await user.click(
      screen.getAllByRole("button", { name: "Crear proyecto" }).at(-1)!,
    );

    await waitFor(() =>
      expect(apiMock.createProject).toHaveBeenCalledWith({ name: "Alpha" }),
    );
    await waitFor(() =>
      expect(apiMock.getProject).toHaveBeenCalledWith(project.id),
    );
    expect(
      await screen.findByRole("heading", { name: "Alpha" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Empieza por una rama")).toBeInTheDocument();
  });
});
