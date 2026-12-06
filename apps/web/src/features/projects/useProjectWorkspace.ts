import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Project, ProjectTree, TaskStatus } from "../../types/index.js";
import { messages } from "../../i18n/es.js";
import { api } from "../../lib/api.js";

export function useProjectWorkspace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tree, setTree] = useState<ProjectTree | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [initialLoadError, setInitialLoadError] = useState(false);
  const selectionSequence = useRef(0);
  const queryClient = useQueryClient();
  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: api.listProjects,
  });

  const refresh = async (preferredProjectId: string | null) => {
    setError("");
    const rows = await queryClient.fetchQuery({
      queryKey: ["projects"],
      queryFn: api.listProjects,
    });
    const chosenProjectId = rows.some(
      (project) => project.id === preferredProjectId,
    )
      ? preferredProjectId ?? ""
      : (rows[0]?.id ?? "");
    const nextTree = chosenProjectId
      ? await queryClient.fetchQuery({
          queryKey: ["project", chosenProjectId],
          queryFn: () => api.getProject(chosenProjectId),
        })
      : null;

    setProjects(rows);
    setSelectedProjectId(chosenProjectId);
    setTree(nextTree);
    setInitialLoadError(false);
  };

  const runAction = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : messages.creationFailed,
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (projectsQuery.isPending) return;
    if (selectedProjectId) return;
    if (projectsQuery.error) {
      setError(
        projectsQuery.error instanceof Error
          ? projectsQuery.error.message
          : messages.loadErrorHeading,
      );
      setInitialLoadError(true);
      setLoading(false);
      return;
    }
    const rows = projectsQuery.data ?? [];
    setProjects(rows);
    const firstProject = rows[0];
    if (!firstProject) {
      setLoading(false);
      return;
    }
    setSelectedProjectId(firstProject.id);
    void queryClient
      .fetchQuery({
        queryKey: ["project", firstProject.id],
        queryFn: () => api.getProject(firstProject.id),
      })
      .then((firstTree) => setTree(firstTree))
      .catch((cause: unknown) => {
        setInitialLoadError(true);
        setError(cause instanceof Error ? cause.message : messages.loadErrorHeading);
      })
      .finally(() => setLoading(false));
  }, [projectsQuery.data, projectsQuery.error, projectsQuery.isPending, queryClient, selectedProjectId]);

  const retryInitialLoad = async () => {
    setLoading(true);
    try {
      await refresh(null);
    } catch (cause) {
      setInitialLoadError(true);
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudieron cargar los proyectos.",
      );
    } finally {
      setLoading(false);
    }
  };

  const selectProject = async (projectId: string) => {
    const sequence = ++selectionSequence.current;
    return runAction(async () => {
      const nextTree = await queryClient.fetchQuery({
        queryKey: ["project", projectId],
        queryFn: () => api.getProject(projectId),
      });
      if (sequence !== selectionSequence.current) return;
      setTree(nextTree);
      setSelectedProjectId(projectId);
    });
  };

  const createProject = async (input: Parameters<typeof api.createProject>[0]) =>
    runAction(async () => {
      const created = await api.createProject(input);
      await refresh(created.id);
    });

  const createBranch = async (name: string, parentId: string | null) => {
    if (!tree) return false;
    return runAction(async () => {
      const input = {
        name,
        ...(parentId ? { parentId } : {}),
      };
      const branch = await api.createBranch(tree.project.id, input);
      await refresh(tree.project.id);
      if (!branch.id) throw new Error(messages.branchCreateFailed);
    });
  };

  const createTask = async ({
    branchId,
    title,
    description,
  }: {
    branchId: string;
    title: string;
    description?: string;
  }) => {
    if (!tree) return false;
    return runAction(async () => {
      await api.createTask(branchId, {
        title,
        ...(description ? { description } : {}),
      });
      await refresh(tree.project.id);
    });
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    if (!tree) return false;
    return runAction(async () => {
      await api.updateTaskStatus(taskId, status);
      await refresh(tree.project.id);
    });
  };

  return {
    projects,
    tree,
    selectedProjectId,
    loading,
    busy,
    error,
    initialLoadError,
    refresh,
    retryInitialLoad,
    selectProject,
    createProject,
    createBranch,
    createTask,
    updateTaskStatus,
    clearError: () => setError(""),
  };
}
