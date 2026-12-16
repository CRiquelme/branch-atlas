import {
  ApiErrorSchema,
  CreateObjectiveSchema,
  ObjectiveListSchema,
  ObjectiveParamsSchema,
  ObjectiveSchema,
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
import { stat } from 'node:fs/promises';
import { watch, type FSWatcher } from 'node:fs';
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import type { BranchAtlasDb } from './db/database.js';
import { branches, objectiveTasks, objectives, projects, tasks } from './db/schema.js';
import { calculateObjectiveProgress } from './objectiveProgress.js';
import {
  readRoadmapEstado,
  RoadmapSourceError,
  type RoadmapSourceConfig,
} from './roadmap/estado.js';

export type BuildAppOptions = {
  db: BranchAtlasDb;
  logger?: FastifyServerOptions['logger'];
  roadmap?: RoadmapSourceConfig;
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
    branchKind: row.branchKind,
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

function sanitizeSourceMessage(message: string): string {
  return message
    .replace(/\/(?:[^\s:'"]+)+/g, '[ruta configurada]')
    .replace(/[A-Z]:\\(?:[^\s:'"]+)+/g, '[ruta configurada]');
}

function requestLog(reply: { log: { warn: (obj: unknown, msg: string) => void } }, error: unknown) {
  reply.log.warn({ err: error }, 'Roadmap estado source error');
}

export function buildApp({ db, logger = false, roadmap }: BuildAppOptions) {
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

  app.get('/api/estado', async (request, reply) => {
    if (!roadmap?.colaTsvPath) {
      return reply.code(503).send(
        ApiErrorSchema.parse({
          error: {
            code: 'ROADMAP_SOURCE_NOT_CONFIGURED',
            message: 'La fuente de estado no está configurada.',
          },
        }),
      );
    }
    try {
      let etag: string | null = null;
      try {
        const file = await stat(roadmap.colaTsvPath);
        etag = `"cola-${Math.trunc(file.mtimeMs)}-${file.size}"`;
        const ifNoneMatch = request.headers['if-none-match'];
        if (typeof ifNoneMatch === 'string' && ifNoneMatch === etag) {
          return reply.code(304).header('etag', etag).header('cache-control', 'no-cache').send();
        }
      } catch {
        // If stat fails, fall through to readRoadmapEstado for the canonical error.
      }
      const estado = await readRoadmapEstado(roadmap);
      if (etag) reply.header('etag', etag).header('cache-control', 'no-cache');
      return reply.send(estado);
    } catch (error) {
      const isSource = error instanceof RoadmapSourceError;
      requestLog(reply, error);
      return reply.code(503).send(
        ApiErrorSchema.parse({
          error: {
            code: isSource ? error.code : 'ROADMAP_SOURCE_ERROR',
            message: isSource
              ? sanitizeSourceMessage(error.message)
              : 'No se pudo leer el estado de la cola.',
          },
        }),
      );
    }
  });

  app.get('/api/estado/events', async (request, reply) => {
    if (!roadmap?.colaTsvPath) {
      return reply.code(503).send(
        ApiErrorSchema.parse({
          error: {
            code: 'ROADMAP_SOURCE_NOT_CONFIGURED',
            message: 'La fuente de estado no está configurada.',
          },
        }),
      );
    }

    reply.raw.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    });
    reply.hijack();

    let closed = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const watchers: FSWatcher[] = [];

    const send = async () => {
      if (closed) return;
      try {
        const estado = await readRoadmapEstado(roadmap);
        reply.raw.write(`event: estado\ndata: ${JSON.stringify(estado)}\n\n`);
      } catch (error) {
        const isSource = error instanceof RoadmapSourceError;
        const payload = {
          error: {
            code: isSource ? error.code : 'ROADMAP_SOURCE_ERROR',
            message: isSource
              ? sanitizeSourceMessage(error.message)
              : 'No se pudo leer el estado de la cola.',
          },
        };
        reply.raw.write(`event: estado-error\ndata: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const schedule = () => {
      if (closed) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void send();
      }, 150);
    };

    const watchPath = (target: string) => {
      try {
        const watcher = watch(target, { persistent: false }, () => schedule());
        watcher.on('error', () => undefined);
        watchers.push(watcher);
      } catch {
        // Missing optional watch target (e.g. reportes dir) is tolerated.
      }
    };

    watchPath(roadmap.colaTsvPath);
    try {
      const dir = roadmap.colaTsvPath.replace(/[/\\][^/\\]+$/, '');
      const base = roadmap.colaTsvPath.split(/[/\\]/).pop();
      if (dir && base) {
        const watcher = watch(dir, { persistent: false }, (_event, filename) => {
          if (!filename || String(filename) === base) schedule();
        });
        watcher.on('error', () => undefined);
        watchers.push(watcher);
      }
    } catch {
      // optional
    }
    if (roadmap.reportesDir) watchPath(roadmap.reportesDir);

    request.raw.on('close', () => {
      closed = true;
      if (timer) clearTimeout(timer);
      for (const watcher of watchers) watcher.close();
    });

    await send();
    return reply;
  });

  app.get('/api/projects', async (_request, reply) => {
    const rows = await db.select().from(projects).orderBy(asc(projects.createdAt));
    return reply.send(ProjectListSchema.parse(rows.map(toProject)));
  });

  app.get('/api/projects/:projectId/objectives', async (request, reply) => {
    const params = ProjectParamsSchema.safeParse(request.params);
    if (!params.success) return reply.code(400).send(validationError(params.error));
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.data.projectId));
    if (!project)
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    const rows = await db
      .select()
      .from(objectives)
      .where(eq(objectives.projectId, project.id))
      .orderBy(asc(objectives.createdAt));
    const taskRows = rows.length
      ? await db
          .select()
          .from(objectiveTasks)
          .where(
            inArray(
              objectiveTasks.objectiveId,
              rows.map((row) => row.id),
            ),
          )
          .orderBy(asc(objectiveTasks.createdAt))
      : [];
    return reply.send(
      ObjectiveListSchema.parse(
        rows.map((row) => {
          const related = taskRows.filter((task) => task.objectiveId === row.id);
          const tasks = related.map(({ id, title, type, branch, validation, completed }) => ({
            id,
            title,
            type,
            ...(branch === null ? {} : { branch }),
            ...(validation === null ? {} : { validation }),
            completed,
          }));
          const progress = calculateObjectiveProgress(tasks);
          return {
            id: row.id,
            projectId: row.projectId,
            title: row.title,
            ...(row.description === null ? {} : { description: row.description }),
            doneWhen: row.doneWhen,
            status:
              progress.total > 0 && progress.completed === progress.total
                ? 'completed'
                : progress.completed
                  ? 'in_progress'
                  : 'pending',
            tasks,
            progress,
            createdAt: row.createdAt.toISOString(),
          };
        }),
      ),
    );
  });

  app.post('/api/projects/:projectId/objectives', async (request, reply) => {
    const params = ProjectParamsSchema.safeParse(request.params);
    const body = CreateObjectiveSchema.safeParse(request.body);
    if (!params.success) return reply.code(400).send(validationError(params.error));
    if (!body.success) return reply.code(400).send(validationError(body.error));
    const [project] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.data.projectId));
    if (!project)
      return reply.code(404).send(notFound('PROJECT_NOT_FOUND', 'No se encontró el proyecto.'));
    const now = new Date();
    const id = randomUUID();
    await db.insert(objectives).values({
      id,
      projectId: project.id,
      title: body.data.title,
      description: body.data.description || null,
      doneWhen: body.data.doneWhen,
      createdAt: now,
    });
    if (body.data.tasks.length)
      await db.insert(objectiveTasks).values(
        body.data.tasks.map((task) => ({
          id: randomUUID(),
          objectiveId: id,
          title: task.title,
          type: task.type,
          branch: task.branch || null,
          validation: task.validation || null,
          completed: false,
          createdAt: now,
        })),
      );
    const created = await db.select().from(objectives).where(eq(objectives.id, id)).limit(1);
    const taskRows = await db
      .select()
      .from(objectiveTasks)
      .where(eq(objectiveTasks.objectiveId, id))
      .orderBy(asc(objectiveTasks.createdAt));
    if (!created[0]) throw new Error('Objective insert did not return a row');
    const value = created[0];
    const mappedTasks = taskRows.map(
      ({ id: taskId, title, type, branch, validation, completed }) => ({
        id: taskId,
        title,
        type,
        ...(branch === null ? {} : { branch }),
        ...(validation === null ? {} : { validation }),
        completed,
      }),
    );
    const progress = calculateObjectiveProgress(mappedTasks);
    return reply.code(201).send(
      ObjectiveSchema.parse({
        id,
        projectId: project.id,
        title: value.title,
        ...(value.description === null ? {} : { description: value.description }),
        doneWhen: value.doneWhen,
        status: 'pending',
        tasks: mappedTasks,
        progress,
        createdAt: now.toISOString(),
      }),
    );
  });

  app.patch('/api/objective-tasks/:objectiveId/status', async (request, reply) => {
    const params = ObjectiveParamsSchema.safeParse(request.params);
    const body = z
      .object({ taskId: z.uuid(), completed: z.boolean() })
      .strict()
      .safeParse(request.body);
    if (!params.success) return reply.code(400).send(validationError(params.error));
    if (!body.success) return reply.code(400).send(validationError(body.error));
    const [task] = await db
      .select()
      .from(objectiveTasks)
      .where(
        and(
          eq(objectiveTasks.id, body.data.taskId),
          eq(objectiveTasks.objectiveId, params.data.objectiveId),
        ),
      );
    if (!task)
      return reply
        .code(404)
        .send(notFound('OBJECTIVE_TASK_NOT_FOUND', 'No se encontró la tarea del objetivo.'));
    await db
      .update(objectiveTasks)
      .set({ completed: body.data.completed })
      .where(eq(objectiveTasks.id, task.id));
    return reply.send({ id: task.id, completed: body.data.completed });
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
      branchKind: body.data.branchKind ?? (body.data.parentId ? 'secondary' : 'main'),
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
