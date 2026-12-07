import {
  ApiErrorSchema,
  BranchParamsSchema,
  CreateBranchSchema,
  CreateProjectSchema,
  CreateTaskSchema,
  ProjectListSchema,
  ProjectParamsSchema,
  ProjectTreeSchema,
  RoadmapHealthSchema,
  RoadmapTaskKeySchema,
  RoadmapTaskListSchema,
  RoadmapTaskParamsSchema,
  TaskParamsSchema,
  UpsertRoadmapTaskSchema,
  UpdateTaskStatusSchema,
  type ApiError,
} from '@branchatlas/shared';
import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import type { BranchAtlasDb } from './db/database.js';
import { branches, projects, tasks } from './db/schema.js';

export type BuildAppOptions = {
  db: BranchAtlasDb;
  logger?: FastifyServerOptions['logger'];
};

function toProject(row: typeof projects.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    ...(row.description === null ? {} : { description: row.description }),
    createdAt: row.createdAt.toISOString(),
  };
}

function toBranch(row: typeof branches.$inferSelect) {
  return {
    id: row.id,
    projectId: row.projectId,
    parentId: row.parentId,
    name: row.name,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
  };
}

function toTask(row: typeof tasks.$inferSelect) {
  return {
    id: row.id,
    branchId: row.branchId,
    title: row.title,
    ...(row.description === null ? {} : { description: row.description }),
    status: row.status,
    ...(row.roadmapTaskKey === null ? {} : { roadmapTaskKey: row.roadmapTaskKey }),
    ...(row.gitBranch === null ? {} : { gitBranch: row.gitBranch }),
    dependencies: z.array(RoadmapTaskKeySchema).parse(JSON.parse(row.dependencies)),
    profile: row.profile,
    provider: row.provider,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function validationError(error: z.ZodError): ApiError {
  const fields: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path.length === 0 ? '_' : issue.path.join('.');
    const messages = fields[field] ?? [];
    messages.push(issue.message);
    fields[field] = messages;
  }

  return ApiErrorSchema.parse({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Revisa los datos e intenta nuevamente.',
      fields,
    },
  });
}

function notFound(code: string, message: string): ApiError {
  return ApiErrorSchema.parse({ error: { code, message } });
}

export function buildApp({ db, logger = false }: BuildAppOptions) {
  const app = Fastify({ logger });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error({ err: error, requestId: request.id }, 'API request failed');
    if (error.statusCode !== undefined && error.statusCode >= 400 && error.statusCode < 500) {
      return reply.code(error.statusCode).send(
        ApiErrorSchema.parse({
          error: {
            code: 'BAD_REQUEST',
            message: 'La solicitud no se pudo procesar.',
          },
        }),
      );
    }
    return reply.code(500).send(
      ApiErrorSchema.parse({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Ocurrió un error inesperado. Intenta nuevamente.',
        },
      }),
    );
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send(notFound('ROUTE_NOT_FOUND', 'La ruta solicitada no existe.'));
  });

  app.get('/api/health', async () => ({ status: 'ok' }));
  app.get('/api/roadmap/health', async (_request, reply) =>
    reply.send(RoadmapHealthSchema.parse({ status: 'ok', backlogVersion: 1 })),
  );

  app.get('/api/projects', async (_request, reply) => {
    const rows = await db.select().from(projects).orderBy(asc(projects.createdAt));
    return reply.send(ProjectListSchema.parse(rows.map(toProject)));
  });

  app.post('/api/projects', async (request, reply) => {
    const parsed = CreateProjectSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send(validationError(parsed.error));
    }

    const now = new Date();
    const [created] = await db
      .insert(projects)
      .values({
        id: randomUUID(),
        name: parsed.data.name,
        description: parsed.data.description || null,
        createdAt: now,
      })
      .returning();

    if (!created) {
      throw new Error('Project insert did not return a row');
    }

    return reply.code(201).send(toProject(created));
  });

  app.get('/api/projects/:projectId', async (request, reply) => {
    const params = ProjectParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send(validationError(params.error));
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, params.data.projectId))
      .limit(1);

    if (!project) {
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    }

    const branchRows = await db
      .select()
      .from(branches)
      .where(eq(branches.projectId, project.id))
      .orderBy(asc(branches.createdAt));

    const branchIds = branchRows.map((branch) => branch.id);
    const allTaskRows =
      branchIds.length === 0
        ? []
        : await db
            .select()
            .from(tasks)
            .where(inArray(tasks.branchId, branchIds))
            .orderBy(asc(tasks.createdAt));
    const tasksByBranch = new Map<string, ReturnType<typeof toTask>[]>();

    for (const row of allTaskRows) {
      const branchTasks = tasksByBranch.get(row.branchId) ?? [];
      branchTasks.push(toTask(row));
      tasksByBranch.set(row.branchId, branchTasks);
    }

    return reply.send(
      ProjectTreeSchema.parse({
        project: toProject(project),
        branches: branchRows.map((branch) => ({
          ...toBranch(branch),
          tasks: tasksByBranch.get(branch.id) ?? [],
        })),
      }),
    );
  });

  app.get('/api/projects/:projectId/roadmap/tasks', async (request, reply) => {
    const params = ProjectParamsSchema.safeParse(request.params);
    if (!params.success) return reply.code(400).send(validationError(params.error));
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.data.projectId))
      .limit(1);
    if (!project)
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    const rows = await db
      .select({ task: tasks, branchName: branches.name })
      .from(tasks)
      .innerJoin(branches, eq(tasks.branchId, branches.id))
      .where(eq(branches.projectId, project.id))
      .orderBy(asc(tasks.createdAt));
    const backlogTasks = [];
    for (const { task, branchName } of rows) {
      if (task.roadmapTaskKey === null || task.gitBranch === null) continue;
      backlogTasks.push({
        taskKey: task.roadmapTaskKey,
        taskId: task.id,
        branchId: task.branchId,
        branchName,
        gitBranch: task.gitBranch,
        title: task.title,
        ...(task.description === null ? {} : { description: task.description }),
        dependencies: z.array(RoadmapTaskKeySchema).parse(JSON.parse(task.dependencies)),
        status: task.status,
        profile: task.profile,
        provider: task.provider,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      });
    }
    return reply.send(RoadmapTaskListSchema.parse(backlogTasks));
  });

  app.put('/api/projects/:projectId/roadmap/tasks/:taskKey', async (request, reply) => {
    const params = RoadmapTaskParamsSchema.safeParse(request.params);
    if (!params.success) return reply.code(400).send(validationError(params.error));
    const body = UpsertRoadmapTaskSchema.safeParse(request.body);
    if (!body.success) return reply.code(400).send(validationError(body.error));
    if (body.data.dependencies.includes(params.data.taskKey)) {
      return reply.code(400).send(
        ApiErrorSchema.parse({
          error: {
            code: 'TASK_DEPENDS_ON_SELF',
            message: 'Una tarea no puede depender de sí misma.',
          },
        }),
      );
    }
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.data.projectId))
      .limit(1);
    if (!project)
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    const [branch] = await db
      .select({ id: branches.id, name: branches.name, projectId: branches.projectId })
      .from(branches)
      .where(eq(branches.id, body.data.branchId))
      .limit(1);
    if (!branch)
      return reply.code(400).send(notFound('BRANCH_NOT_FOUND', 'No se encontró la rama.'));
    if (branch.projectId !== project.id) {
      return reply.code(400).send(
        ApiErrorSchema.parse({
          error: {
            code: 'BRANCH_PROJECT_MISMATCH',
            message: 'La rama debe pertenecer al proyecto indicado.',
          },
        }),
      );
    }
    const [existingRow] = await db
      .select({ task: tasks })
      .from(tasks)
      .innerJoin(branches, eq(tasks.branchId, branches.id))
      .where(and(eq(tasks.roadmapTaskKey, params.data.taskKey), eq(branches.projectId, project.id)))
      .limit(1);
    const existing = existingRow?.task;
    const now = new Date();
    const values = {
      branchId: branch.id,
      title: body.data.title,
      description: body.data.description || null,
      roadmapTaskKey: params.data.taskKey,
      dependencies: JSON.stringify(body.data.dependencies),
      gitBranch: body.data.gitBranch,
      profile: body.data.profile,
      provider: body.data.provider,
      status: body.data.status,
      updatedAt: now,
    };
    const [saved] = existing
      ? await db.update(tasks).set(values).where(eq(tasks.id, existing.id)).returning()
      : await db
          .insert(tasks)
          .values({ id: randomUUID(), ...values, createdAt: now })
          .returning();
    if (!saved) throw new Error('Roadmap task upsert did not return a row');
    if (!saved.gitBranch) throw new Error('Roadmap task git branch was not persisted');
    return reply.code(existing ? 200 : 201).send(
      RoadmapTaskListSchema.element.parse({
        taskKey: params.data.taskKey,
        taskId: saved.id,
        branchId: saved.branchId,
        branchName: branch.name,
        gitBranch: saved.gitBranch,
        title: saved.title,
        ...(saved.description === null ? {} : { description: saved.description }),
        dependencies: z.array(RoadmapTaskKeySchema).parse(JSON.parse(saved.dependencies)),
        profile: saved.profile,
        provider: saved.provider,
        status: saved.status,
        createdAt: saved.createdAt.toISOString(),
        updatedAt: saved.updatedAt.toISOString(),
      }),
    );
  });

  app.post('/api/projects/:projectId/branches', async (request, reply) => {
    const params = ProjectParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send(validationError(params.error));
    }

    const body = CreateBranchSchema.safeParse(request.body);
    if (!body.success) {
      return reply.code(400).send(validationError(body.error));
    }

    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.data.projectId))
      .limit(1);

    if (!project) {
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    }

    if (body.data.parentId) {
      const [parent] = await db
        .select({ id: branches.id, projectId: branches.projectId })
        .from(branches)
        .where(eq(branches.id, body.data.parentId))
        .limit(1);

      if (!parent) {
        return reply
          .code(400)
          .send(notFound('PARENT_BRANCH_NOT_FOUND', 'No se encontró la rama padre.'));
      }

      if (parent.projectId !== project.id) {
        return reply.code(400).send(
          ApiErrorSchema.parse({
            error: {
              code: 'BRANCH_PROJECT_MISMATCH',
              message: 'La rama padre debe pertenecer al mismo proyecto.',
            },
          }),
        );
      }
    }

    const branchId = randomUUID();
    await db.insert(branches).values({
      id: branchId,
      projectId: project.id,
      parentId: body.data.parentId ?? null,
      name: body.data.name,
      description: body.data.description,
      createdAt: new Date(),
    });
    const [created] = await db.select().from(branches).where(eq(branches.id, branchId)).limit(1);

    if (!created) {
      throw new Error('Branch insert did not return a row');
    }

    return reply.code(201).send({ ...toBranch(created), tasks: [] });
  });

  app.post('/api/branches/:branchId/tasks', async (request, reply) => {
    const params = BranchParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send(validationError(params.error));
    }

    const body = CreateTaskSchema.safeParse(request.body);
    if (!body.success) {
      return reply.code(400).send(validationError(body.error));
    }

    const [branch] = await db
      .select({ id: branches.id })
      .from(branches)
      .where(eq(branches.id, params.data.branchId))
      .limit(1);

    if (!branch) {
      return reply.code(404).send(notFound('BRANCH_NOT_FOUND', 'No se encontró la rama.'));
    }

    const now = new Date();
    const roadmapTaskKey = `app-${randomUUID()}`;
    const [created] = await db
      .insert(tasks)
      .values({
        id: randomUUID(),
        branchId: branch.id,
        title: body.data.title,
        description: body.data.description || null,
        roadmapTaskKey,
        dependencies: '[]',
        gitBranch: `tarea/${roadmapTaskKey}`,
        profile: 'impl',
        provider: 'auto',
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!created) {
      throw new Error('Task insert did not return a row');
    }

    return reply.code(201).send(toTask(created));
  });

  app.patch('/api/tasks/:taskId/status', async (request, reply) => {
    const params = TaskParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send(validationError(params.error));
    }

    const body = UpdateTaskStatusSchema.safeParse(request.body);
    if (!body.success) {
      return reply.code(400).send(validationError(body.error));
    }

    const [updated] = await db
      .update(tasks)
      .set({ status: body.data.status, updatedAt: new Date() })
      .where(eq(tasks.id, params.data.taskId))
      .returning();

    if (!updated) {
      return reply.code(404).send(notFound('TASK_NOT_FOUND', 'No se encontró la tarea.'));
    }

    return reply.send(toTask(updated));
  });

  return app;
}
