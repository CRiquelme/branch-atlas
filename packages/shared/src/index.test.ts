import { describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import {
  BranchKindSchema,
  CreateBranchSchema,
  CreateProjectSchema,
  CreateTaskSchema,
  TaskStatusSchema,
  UpdateTaskStatusSchema,
} from './index.js';

describe('shared request contracts', () => {
  it('requires non-empty project names and trims accepted text', () => {
    expect(CreateProjectSchema.parse({ name: '  Atlas  ' })).toEqual({
      name: 'Atlas',
    });
    expect(CreateProjectSchema.safeParse({ name: '   ' }).success).toBe(false);
    expect(CreateProjectSchema.safeParse({ name: 'Atlas', extra: true }).success).toBe(false);
  });

  it('requires a branch description and validates optional parent IDs', () => {
    expect(CreateBranchSchema.safeParse({ name: 'Product' }).success).toBe(false);
    expect(
      CreateBranchSchema.safeParse({ name: 'Product', description: 'Scope', parentId: 'not-an-id' })
        .success,
    ).toBe(false);
    expect(
      CreateBranchSchema.safeParse({
        name: 'Product',
        description: 'Product area',
        parentId: randomUUID(),
      }).success,
    ).toBe(true);
    expect(BranchKindSchema.options).toEqual(['main', 'secondary', 'experimental', 'discarded']);
    expect(
      CreateBranchSchema.safeParse({
        name: 'Experiment',
        description: 'Alternative approach',
        branchKind: 'experimental',
      }).success,
    ).toBe(true);
    expect(
      CreateBranchSchema.safeParse({
        name: 'Invalid',
        description: 'Unknown branch kind',
        branchKind: 'unknown',
      }).success,
    ).toBe(false);
  });

  it('requires task titles and accepts descriptions', () => {
    expect(CreateTaskSchema.safeParse({ title: '  ' }).success).toBe(false);
    expect(CreateTaskSchema.parse({ title: 'Build UI', description: '  Sidebar  ' })).toEqual({
      title: 'Build UI',
      description: 'Sidebar',
    });
  });

  it('keeps the six agreed task states consistent', () => {
    expect(TaskStatusSchema.options).toEqual([
      'pending',
      'working',
      'blocked',
      'in_review',
      'completed',
      'discarded',
    ]);
    expect(UpdateTaskStatusSchema.safeParse({ status: 'almost_done' }).success).toBe(false);
  });
});
