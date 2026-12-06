import { describe, expect, it } from "vitest";
import {
  CreateBranchSchema,
  CreateProjectSchema,
  CreateTaskSchema,
  TaskStatusSchema,
  UpdateTaskStatusSchema,
} from "./index.js";

describe("shared request contracts", () => {
  it("requires non-empty project names and trims accepted text", () => {
    expect(CreateProjectSchema.parse({ name: "  Atlas  " })).toEqual({
      name: "Atlas",
    });
    expect(CreateProjectSchema.safeParse({ name: "   " }).success).toBe(false);
    expect(
      CreateProjectSchema.safeParse({ name: "Atlas", extra: true }).success,
    ).toBe(false);
  });

  it("validates branch names and optional parent IDs", () => {
    expect(
      CreateBranchSchema.safeParse({ name: "Product", parentId: "not-an-id" })
        .success,
    ).toBe(false);
    expect(
      CreateBranchSchema.safeParse({
        name: "Product",
        parentId: "00000000-0000-4000-8000-000000000001",
      }).success,
    ).toBe(true);
  });

  it("requires task titles and accepts descriptions", () => {
    expect(CreateTaskSchema.safeParse({ title: "  " }).success).toBe(false);
    expect(
      CreateTaskSchema.parse({ title: "Build UI", description: "  Sidebar  " }),
    ).toEqual({ title: "Build UI", description: "Sidebar" });
  });

  it("keeps the six agreed task states consistent", () => {
    expect(TaskStatusSchema.options).toEqual([
      "pending",
      "working",
      "blocked",
      "in_review",
      "completed",
      "discarded",
    ]);
    expect(
      UpdateTaskStatusSchema.safeParse({ status: "almost_done" }).success,
    ).toBe(false);
  });
});
