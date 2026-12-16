import { z } from 'zod';

export const TaskStatusSchema = z.enum([
  'pending',
  'working',
  'blocked',
  'in_review',
  'completed',
  'discarded',
]);
export const BranchKindSchema = z.enum(['main', 'secondary', 'experimental', 'discarded']);
export const ObjectiveStatusSchema = z.enum(['pending', 'in_progress', 'completed']);
export const ObjectiveTaskTypeSchema = z.enum(['implementation', 'design', 'test', 'docs']);
export const TaskProfileSchema = z.enum(['impl', 'mecanico']);
export const TaskProviderSchema = z.enum(['auto', 'codex', 'opencode', 'cursor']);
export const GitBranchSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/)
  .refine((value) => !value.includes('..') && !value.endsWith('.') && !value.endsWith('/'));

export const CreateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000).optional(),
  })
  .strict();

export const CreateBranchSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(2000),
    parentId: z.uuid().optional(),
    branchKind: BranchKindSchema.optional(),
  })
  .strict();

export const CreateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(4000).optional(),
  })
  .strict();

export const CreateObjectiveSchema = z
  .object({
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(2000).optional(),
    doneWhen: z.string().trim().min(1).max(2000),
    tasks: z
      .array(
        z
          .object({
            title: z.string().trim().min(1).max(180),
            type: ObjectiveTaskTypeSchema,
            branch: GitBranchSchema.optional(),
            validation: z.string().trim().max(1000).optional(),
          })
          .strict(),
      )
      .max(100),
  })
  .strict();

export const UpdateTaskStatusSchema = z.object({ status: TaskStatusSchema }).strict();

export const RoadmapTaskKeySchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
export const RoadmapTaskParamsSchema = z
  .object({ projectId: z.uuid(), taskKey: RoadmapTaskKeySchema })
  .strict();
export const UpsertRoadmapTaskSchema = z
  .object({
    branchId: z.uuid(),
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(4000).optional(),
    dependencies: z
      .array(RoadmapTaskKeySchema)
      .max(100)
      .refine(
        (dependencies) => new Set(dependencies).size === dependencies.length,
        'Las dependencias no pueden repetirse.',
      ),
    gitBranch: GitBranchSchema,
    profile: TaskProfileSchema.default('impl'),
    provider: TaskProviderSchema.default('auto'),
    status: TaskStatusSchema,
  })
  .strict();

export const ProjectParamsSchema = z.object({ projectId: z.uuid() }).strict();
export const ObjectiveParamsSchema = z.object({ objectiveId: z.uuid() }).strict();
export const BranchParamsSchema = z.object({ branchId: z.uuid() }).strict();
export const TaskParamsSchema = z.object({ taskId: z.uuid() }).strict();

export const ProjectSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    description: z.string().optional(),
    createdAt: z.iso.datetime(),
  })
  .strict();

export const BranchSchema = z
  .object({
    id: z.uuid(),
    projectId: z.uuid(),
    parentId: z.uuid().nullable(),
    branchKind: BranchKindSchema,
    name: z.string(),
    description: z.string(),
    createdAt: z.iso.datetime(),
  })
  .strict();

export const TaskSchema = z
  .object({
    id: z.uuid(),
    branchId: z.uuid(),
    title: z.string(),
    description: z.string().optional(),
    status: TaskStatusSchema,
    roadmapTaskKey: RoadmapTaskKeySchema.optional(),
    gitBranch: GitBranchSchema.optional(),
    dependencies: z.array(RoadmapTaskKeySchema).optional(),
    profile: TaskProfileSchema.default('impl'),
    provider: TaskProviderSchema.default('auto'),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();

export const RoadmapTaskSchema = z
  .object({
    taskKey: RoadmapTaskKeySchema,
    taskId: z.uuid(),
    branchId: z.uuid(),
    branchName: z.string(),
    gitBranch: GitBranchSchema,
    title: z.string(),
    description: z.string().optional(),
    dependencies: z.array(RoadmapTaskKeySchema),
    profile: TaskProfileSchema,
    provider: TaskProviderSchema,
    status: TaskStatusSchema,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();
export const RoadmapTaskListSchema = z.array(RoadmapTaskSchema);
export const RoadmapHealthSchema = z
  .object({ status: z.literal('ok'), backlogVersion: z.literal(1) })
  .strict();

export const ProjectListSchema = z.array(ProjectSchema);

export const ObjectiveTaskSchema = z
  .object({
    id: z.uuid(),
    title: z.string(),
    type: ObjectiveTaskTypeSchema,
    branch: GitBranchSchema.optional(),
    validation: z.string().optional(),
    completed: z.boolean(),
  })
  .strict();
export const ObjectiveSchema = z
  .object({
    id: z.uuid(),
    projectId: z.uuid(),
    title: z.string(),
    description: z.string().optional(),
    doneWhen: z.string(),
    status: ObjectiveStatusSchema,
    tasks: z.array(ObjectiveTaskSchema),
    progress: z
      .object({
        completed: z.number().int().nonnegative(),
        total: z.number().int().nonnegative(),
        percent: z.number().int().min(0).max(100),
      })
      .strict(),
    createdAt: z.iso.datetime(),
  })
  .strict();
export const ObjectiveListSchema = z.array(ObjectiveSchema);

export const ProjectTreeSchema = z
  .object({
    project: ProjectSchema,
    branches: z.array(BranchSchema.extend({ tasks: z.array(TaskSchema) })),
  })
  .strict();

export const ApiErrorSchema = z
  .object({
    error: z
      .object({
        code: z.string(),
        message: z.string(),
        fields: z.record(z.string(), z.array(z.string())).optional(),
      })
      .strict(),
  })
  .strict();

export const RoadmapColaEstadoSchema = z.enum([
  'pendiente',
  'activo',
  'activa',
  'hecha',
  'bloqueada',
  'esperando_merge',
  'descartada',
]);
export const RoadmapTaskRefSchema = z
  .object({
    id: z.string(),
    rama: z.string(),
    titulo: z.string().optional(),
    prompt: z.string().optional(),
    perfil: z.string().optional(),
    provider: z.string().optional(),
    prioridad: z.string().optional(),
  })
  .strict();
export const RoadmapActivaSchema = RoadmapTaskRefSchema.extend({
  hilo: z.string().nullable(),
}).strict();
export const RoadmapPendienteSchema = RoadmapTaskRefSchema.extend({
  deps: z.array(z.string()),
}).strict();
export const RoadmapBloqueadaSchema = RoadmapTaskRefSchema.extend({
  causa: z.string(),
}).strict();
export const RoadmapMergeSchema = z
  .object({
    sha: z.string(),
    subject: z.string(),
    committedAt: z.string().optional(),
  })
  .strict();
export const RoadmapIntegridadSchema = z
  .object({
    ok: z.boolean(),
    errors: z.array(z.string()),
  })
  .strict();
export const RoadmapEstadoSchema = z
  .object({
    activas: z.array(RoadmapActivaSchema),
    siguiente: RoadmapPendienteSchema.extend({
      blockedBy: z.array(z.string()),
    }).nullable(),
    bloqueadas: z.array(RoadmapBloqueadaSchema),
    esperandoMerge: z.array(RoadmapBloqueadaSchema.extend({ pr: z.string().optional() }).strict()),
    pendientes: z.array(RoadmapPendienteSchema),
    hechas: z.number().int().nonnegative(),
    merges: z.array(RoadmapMergeSchema),
    integridad: RoadmapIntegridadSchema,
  })
  .strict();

export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type BranchKind = z.infer<typeof BranchKindSchema>;
export type ObjectiveTaskType = z.infer<typeof ObjectiveTaskTypeSchema>;
export type Objective = z.infer<typeof ObjectiveSchema>;
export type CreateObjectiveInput = z.infer<typeof CreateObjectiveSchema>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type CreateBranchInput = z.infer<typeof CreateBranchSchema>;
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Branch = z.infer<typeof BranchSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type ProjectTree = z.infer<typeof ProjectTreeSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
export type RoadmapColaEstado = z.infer<typeof RoadmapColaEstadoSchema>;
export type RoadmapActiva = z.infer<typeof RoadmapActivaSchema>;
export type RoadmapPendiente = z.infer<typeof RoadmapPendienteSchema>;
export type RoadmapBloqueada = z.infer<typeof RoadmapBloqueadaSchema>;
export type RoadmapMerge = z.infer<typeof RoadmapMergeSchema>;
export type RoadmapIntegridad = z.infer<typeof RoadmapIntegridadSchema>;
export type RoadmapEstado = z.infer<typeof RoadmapEstadoSchema>;
