import AxeBuilder from '@axe-core/playwright';
import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import type { Project, ProjectTree, Task, TaskStatus } from '@branchatlas/shared';

const timestamp = '2026-01-15T12:00:00.000Z';
const project: Project = {
  id: randomUUID(),
  name: 'Lanzamiento de producto',
  description: 'Preparación coordinada del próximo lanzamiento.',
  createdAt: timestamp,
};

const task = (id: string, branchId: string, title: string, status: TaskStatus): Task => ({
  id,
  branchId,
  title,
  status,
  createdAt: timestamp,
  updatedAt: timestamp,
});

const rootBranchId = randomUUID();
const childBranchId = randomUUID();
const projectTree: ProjectTree = {
  project,
  branches: [
    {
      id: rootBranchId,
      projectId: project.id,
      parentId: null,
      branchKind: 'main',
      name: 'Producto',
      description: 'Coordinar el alcance y la entrega de producto.',
      createdAt: timestamp,
      tasks: [
        task(randomUUID(), rootBranchId, 'Definir alcance', 'pending'),
        task(randomUUID(), rootBranchId, 'Diseñar experiencia', 'working'),
        task(randomUUID(), rootBranchId, 'Resolver dependencias', 'blocked'),
        task(randomUUID(), rootBranchId, 'Revisar prototipo', 'in_review'),
        task(randomUUID(), rootBranchId, 'Aprobar plan', 'completed'),
        task(randomUUID(), rootBranchId, 'Retirar alternativa', 'discarded'),
      ],
    },
    {
      id: childBranchId,
      projectId: project.id,
      parentId: rootBranchId,
      branchKind: 'secondary',
      name: 'Diseño',
      description: 'Diseñar la experiencia del producto.',
      createdAt: timestamp,
      tasks: [task(randomUUID(), childBranchId, 'Ajustar navegación', 'working')],
    },
  ],
};

async function installEmptyProjectFixture(page: Page) {
  await page.route('**/api/projects', (route) => route.fulfill({ json: [] }));
}

async function installProjectFixture(page: Page) {
  await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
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
    animations: 'disabled',
    caret: 'hide',
    fullPage: true,
    scale: 'css',
  });
}

test.describe('visual regression and accessibility', () => {
  test.setTimeout(90_000);

  test('desktop empty workspace', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await installEmptyProjectFixture(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'El trabajo merece un mapa.' })).toBeVisible();
    await expectAccessible(page);
    await expectVisual(page, 'wide-empty.png');
  });

  test('desktop expanded tree and all task statuses', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await installProjectFixture(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: project.name })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Diseño', exact: true })).toBeVisible();

    const taskStatuses: [string, TaskStatus][] = [
      ['Definir alcance', 'pending'],
      ['Diseñar experiencia', 'working'],
      ['Resolver dependencias', 'blocked'],
      ['Revisar prototipo', 'in_review'],
      ['Aprobar plan', 'completed'],
      ['Retirar alternativa', 'discarded'],
    ];
    for (const [title, status] of taskStatuses) {
      await expect(page.getByLabel(`Estado de ${title}`)).toHaveValue(status);
    }

    await expectAccessible(page);
    await expectVisual(page, 'wide-expanded-tree.png');
  });

  test('mobile responsive expanded tree and task statuses', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installProjectFixture(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: project.name })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Diseño', exact: true })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
    for (const title of [
      'Definir alcance',
      'Diseñar experiencia',
      'Resolver dependencias',
      'Revisar prototipo',
      'Aprobar plan',
      'Retirar alternativa',
    ]) {
      await expect(page.getByLabel(`Estado de ${title}`)).toBeVisible();
    }

    await page.getByLabel('Estado de Retirar alternativa').scrollIntoViewIfNeeded();
    await expectAccessible(page);
    await expectVisual(page, 'mobile-expanded-tree.png');
  });

  test('desktop project creation form', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await installEmptyProjectFixture(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Nuevo proyecto' }).click();
    await expect(page.getByRole('dialog', { name: 'Crear proyecto' })).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, 'wide-project-form.png');
  });

  test('desktop branch creation form', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await installProjectFixture(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Nueva rama' }).click();
    await expect(page.getByRole('dialog', { name: 'Crear rama' })).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, 'wide-branch-form.png');
  });

  test('mobile task creation form', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await installProjectFixture(page);
    await page.goto('/');
    await page.getByTitle('Añadir tarea').first().click();
    await expect(page.getByRole('dialog', { name: 'Crear tarea' })).toBeVisible();

    await expectAccessible(page);
    await expectVisual(page, 'mobile-task-form.png');
  });
});
