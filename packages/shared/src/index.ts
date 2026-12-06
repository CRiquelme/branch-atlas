import { z } from "zod";

export const TaskStatusSchema = z.enum([
  "pending",
  "working",
  "blocked",
  "in_review",
  "completed",
  "discarded",
]);

export const CreateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000).optional(),
  })
  .strict();

export const CreateBranchSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    parentId: z.uuid().optional(),
  })
  .strict();

export const CreateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(4000).optional(),
  })
  .strict();

export const UpdateTaskStatusSchema = z
  .object({ status: TaskStatusSchema })
  .strict();

export const RoadmapTaskKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
export const RoadmapTaskParamsSchema = z
  .object({ projectId: z.uuid(), taskKey: RoadmapTaskKeySchema })
  .strict();
export const UpsertRoadmapTaskSchema = z
  .object({
    branchId: z.uuid(),
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(4000).optional(),
    dependencies: z.array(RoadmapTaskKeySchema).max(100).refine(
      (dependencies) => new Set(dependencies).size === dependencies.length,
      "Las dependencias no pueden repetirse.",
    ),
    status: TaskStatusSchema,
  })
  .strict();

export const ProjectParamsSchema = z.object({ projectId: z.uuid() }).strict();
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
    name: z.string(),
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
    dependencies: z.array(RoadmapTaskKeySchema).optional(),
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
    title: z.string(),
    description: z.string().optional(),
    dependencies: z.array(RoadmapTaskKeySchema),
    status: TaskStatusSchema,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();
export const RoadmapTaskListSchema = z.array(RoadmapTaskSchema);

export const ProjectListSchema = z.array(ProjectSchema);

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

export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type CreateBranchInput = z.infer<typeof CreateBranchSchema>;
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Branch = z.infer<typeof BranchSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type ProjectTree = z.infer<typeof ProjectTreeSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
