import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  type AnySQLiteColumn,
} from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const branches = sqliteTable(
  'branches',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    parentId: text('parent_id').references((): AnySQLiteColumn => branches.id, {
      onDelete: 'cascade',
    }),
    branchKind: text('branch_kind').notNull().default('main'),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('branches_project_id_idx').on(table.projectId),
    index('branches_parent_id_idx').on(table.parentId),
    check(
      'branches_parent_not_self',
      sql`${table.parentId} IS NULL OR ${table.parentId} <> ${table.id}`,
    ),
    check(
      'branches_kind_valid',
      sql`${table.branchKind} IN ('main', 'secondary', 'experimental', 'discarded')`,
    ),
  ],
);

export const tasks = sqliteTable(
  'tasks',
  {
    id: text('id').primaryKey(),
    branchId: text('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    roadmapTaskKey: text('roadmap_task_key'),
    dependencies: text('dependencies').notNull().default('[]'),
    gitBranch: text('git_branch'),
    profile: text('profile').notNull().default('impl'),
    provider: text('provider').notNull().default('auto'),
    status: text('status').notNull().default('pending'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('tasks_branch_id_idx').on(table.branchId),
    index('tasks_status_idx').on(table.status),
    index('tasks_roadmap_task_key_idx').on(table.roadmapTaskKey),
    check(
      'tasks_status_valid',
      sql`${table.status} IN ('pending', 'working', 'blocked', 'in_review', 'completed', 'discarded')`,
    ),
  ],
);

export const objectives = sqliteTable('objectives', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  doneWhen: text('done_when').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const objectiveTasks = sqliteTable('objective_tasks', {
  id: text('id').primaryKey(),
  objectiveId: text('objective_id')
    .notNull()
    .references(() => objectives.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  type: text('type').notNull(),
  branch: text('branch'),
  validation: text('validation'),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});
