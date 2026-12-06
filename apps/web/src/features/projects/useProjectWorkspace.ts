import { useEffect, useRef, useState } from "react";
import { type Project, type ProjectTree, type TaskStatus } from "@branchatlas/shared";
import { api } from "../../lib/api.js";

type CreateProjectInput = Parameters<typeof api.createProject>[0];
type CreateBranchInput = Parameters<typeof api.createBranch>[1];

export function useProjectWorkspace() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tree, setTree] = useState<ProjectTree | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [initialLoadError, setInitialLoadError] = useState(false);
  const selectionSequence = useRef(0);

  const refresh = async (preferredProjectId: string | null) => {
    setError("");
    const rows = await api.listProjects();
    const chosenProjectId = rows.some(
      (project) => project.id === preferredProjectId,
    )
      ? preferredProjectId ?? ""
      : (rows[0]?.id ?? "");
    const nextTree = chosenProjectId
      ? await api.getProject(chosenProjectId)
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
          : "No se pudo guardar el cambio.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const rows = await api.listProjects();
        if (!active) return;
        setProjects(rows);
        const firstProject = rows[0];
        if (firstProject) {
          const firstTree = await api.getProject(firstProject.id);
          if (!active) return;
          setSelectedProjectId(firstProject.id);
          setTree(firstTree);
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudieron cargar los proyectos.",
          );
          setInitialLoadError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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
      const nextTree = await api.getProject(projectId);
      if (sequence !== selectionSequence.current) return;
      setTree(nextTree);
      setSelectedProjectId(projectId);
    });
  };

  const createProject = async (input: CreateProjectInput) =>
    runAction(async () => {
      const created = await api.createProject(input);
      await refresh(created.id);
    });

  const createBranch = async (name: string, parentId: string | null) => {
    if (!tree) return false;
    return runAction(async () => {
      const input: CreateBranchInput = {
        name,
        ...(parentId ? { parentId } : {}),
      };
      const branch = await api.createBranch(tree.project.id, input);
      await refresh(tree.project.id);
      if (!branch.id) throw new Error("La API no devolvió la rama creada.");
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
