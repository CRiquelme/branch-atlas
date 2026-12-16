import {
  ApiErrorSchema,
  CreateObjectiveSchema,
  ObjectiveListSchema,
  ObjectiveSchema,
  BranchSchema,
  ProjectListSchema,
  ProjectSchema,
  ProjectTreeSchema,
  RoadmapEstadoSchema,
  TaskSchema,
  type CreateProjectInput,
  type CreateObjectiveInput,
  type Objective,
  type CreateBranchInput,
  type CreateTaskInput,
  type Project,
  type ProjectTree,
  type Task,
  type TaskStatus,
} from '@branchatlas/shared';

async function request<T>(
  path: string,
  schema: { parse(value: unknown): T },
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  });
  const value: unknown = await response.json();
  if (!response.ok) {
    const parsed = ApiErrorSchema.safeParse(value);
    throw new Error(
      parsed.success ? parsed.data.error.message : 'No se pudo conectar con BranchAtlas.',
    );
  }
  return schema.parse(value);
}

import type { RoadmapEstadoFetch } from '@/types/roadmap-estado.types.js';

export async function fetchRoadmapEstado(etag: string | null): Promise<RoadmapEstadoFetch> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (etag) headers['if-none-match'] = etag;
  const response = await fetch('/api/estado', { headers });
  if (response.status === 304) return { kind: 'not-modified' };
  const value: unknown = await response.json();
  if (!response.ok) {
    const parsed = ApiErrorSchema.safeParse(value);
    throw new Error(
      parsed.success ? parsed.data.error.message : 'No se pudo conectar con BranchAtlas.',
    );
  }
  return {
    kind: 'ok',
    data: RoadmapEstadoSchema.parse(value),
    etag: response.headers.get('etag'),
  };
}

export const api = {
  listProjects: () => request('/api/projects', ProjectListSchema),
  listObjectives: (projectId: string) =>
    request(`/api/projects/${projectId}/objectives`, ObjectiveListSchema),
  createObjective: (projectId: string, input: CreateObjectiveInput) =>
    request(`/api/projects/${projectId}/objectives`, ObjectiveSchema, {
      method: 'POST',
      body: JSON.stringify(CreateObjectiveSchema.parse(input)),
    }),
  updateObjectiveTask: (objectiveId: string, taskId: string, completed: boolean) =>
    request(
      `/api/objective-tasks/${objectiveId}/status`,
      { parse: (value: unknown) => value as { id: string; completed: boolean } },
      { method: 'PATCH', body: JSON.stringify({ taskId, completed }) },
    ),
  getProject: (id: string) => request(`/api/projects/${id}`, ProjectTreeSchema),
  createProject: (input: CreateProjectInput) =>
    request('/api/projects', ProjectSchema, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  createBranch: (projectId: string, input: CreateBranchInput) =>
    request(
      `/api/projects/${projectId}/branches`,
      BranchSchema.extend({ tasks: TaskSchema.array() }),
      { method: 'POST', body: JSON.stringify(input) },
    ),
  createTask: (branchId: string, input: CreateTaskInput) =>
    request(`/api/branches/${branchId}/tasks`, TaskSchema, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateTaskStatus: (taskId: string, status: TaskStatus) =>
    request(`/api/tasks/${taskId}/status`, TaskSchema, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getRoadmapEstado: () => request('/api/estado', RoadmapEstadoSchema),
};

export type { Objective, Project, ProjectTree, Task };
