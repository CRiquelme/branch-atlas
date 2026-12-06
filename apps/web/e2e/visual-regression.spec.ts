import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { Project, ProjectTree, Task, TaskStatus } from "@branchatlas/shared";

const timestamp = "2026-01-15T12:00:00.000Z";
const project: Project = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Lanzamiento de producto",
  description: "Preparación coordinada del próximo lanzamiento.",
  createdAt: timestamp,
};

const task = (
  id: string,
  branchId: string,
  title: string,
  status: TaskStatus,
): Task => ({
  id,
  branchId,
  title,
  status,
  createdAt: timestamp,
  updatedAt: timestamp,
});

const rootBranchId = "00000000-0000-4000-8000-000000000010";
const childBranchId = "00000000-0000-4000-8000-000000000011";
const projectTree: ProjectTree = {
  project,
  branches: [
    {
      id: rootBranchId,
      projectId: project.id,
      parentId: null,
      name: "Producto",
      createdAt: timestamp,
      tasks: [
        task(
          "00000000-0000-4000-8000-000000000100",
          rootBranchId,
          "Definir alcance",
          "pending",
        ),
        task(
          "00000000-0000-4000-8000-000000000101",
          rootBranchId,
          "Diseñar experiencia",
          "working",
        ),
        task(
          "00000000-0000-4000-8000-000000000102",
          rootBranchId,
          "Resolver dependencias",
          "blocked",
        ),
        task(
          "00000000-0000-4000-8000-000000000103",
          rootBranchId,
          "Revisar prototipo",
          "in_review",
        ),
        task(
          "00000000-0000-4000-8000-000000000104",
          rootBranchId,
          "Aprobar plan",
          "completed",
        ),
        task(
          "00000000-0000-4000-8000-000000000105",
          rootBranchId,
          "Retirar alternativa",
          "discarded",
        ),
      ],
    },
    {
      id: childBranchId,
      projectId: project.id,
      parentId: rootBranchId,
      name: "Diseño",
      createdAt: timestamp,
      tasks: [
        task(
          "00000000-0000-4000-8000-000000000106",
          childBranchId,
          "Ajustar navegación",
          "working",
        ),
      ],
    },
  ],
};

async function installEmptyProjectFixture(page: Page) {
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: [] }),
  );
}

async function installProjectFixture(page: Page) {
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: [project] }),
  );
  await page.route(`**/api/projects/${project.id}`, (route) =>
    route.fulfill({ json: projectTree }),
  );
}

async function expectAccessible(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations).toEqual([]);
}

async function expectVisual(page: Page, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await expect(page).toHaveScreenshot(name, {
    animations: "disabled",
    caret: "hide",
    fullPage: true,
    scale: "css",
  });
}

test.describe("visual regression and accessibility", () => {
  test.setTimeout(90_000);

  test("desktop empty workspace", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await installEmptyProjectFixture(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "El trabajo merece un mapa." }),
    ).toBeVisible();
    await expectAccessible(page);
    await expectVisual(page, "desktop-empty.png");
  });

  test("desktop expanded tree and all task statuses", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await installProjectFixture(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: project.name }),
    ).toBeVisible();
    await expect(page.getByText("Diseño", { exact: true })).toBeVisible();

    const taskStatuses: [string, TaskStatus][] = [
      ["Definir alcance", "pending"],
      ["Diseñar experiencia", "working"],
      ["Resolver dependencias", "blocked"],
      ["Revisar prototipo", "in_review"],
      ["Aprobar plan", "completed"],
      ["Retirar alternativa", "discarded"],
    ];
    for (const [title, status] of taskStatuses) {
      await expect(page.getByLabel(`Estado de ${title}`)).toHaveValue(status);
    }

    await expectAccessible(page);
    await expectVisual(page, "desktop-expanded-tree.png");
  });

  test("mobile responsive expanded tree and task statuses", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installProjectFixture(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: project.name }),
    ).toBeVisible();
    await expect(page.getByText("Diseño", { exact: true })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      )
      .toBe(true);

    await expectAccessible(page);
    await expectVisual(page, "mobile-expanded-tree.png");
  });

  test("desktop project creation form", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await installEmptyProjectFixture(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Nuevo proyecto" }).click();
    await expect(
      page.getByRole("dialog", { name: "Crear proyecto" }),
    ).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, "desktop-project-form.png");
  });

  test("desktop branch creation form", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await installProjectFixture(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Nueva rama" }).click();
    await expect(
      page.getByRole("dialog", { name: "Crear rama" }),
    ).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, "desktop-branch-form.png");
  });

  test("mobile task creation form", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installProjectFixture(page);
    await page.goto("/");
    await page.getByTitle("Añadir tarea").first().click();
    await expect(
      page.getByRole("dialog", { name: "Crear tarea" }),
    ).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, "mobile-task-form.png");
  });
});
