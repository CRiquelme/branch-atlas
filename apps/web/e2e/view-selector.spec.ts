import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Project, ProjectTree } from '@branchatlas/shared';

const project: Project = {
  id: randomUUID(),
  name: 'Proyecto selector',
  createdAt: '2026-01-15T12:00:00.000Z',
};
const documentedBranchId = randomUUID();
const tree: ProjectTree = {
  project,
  branches: [
    {
      id: documentedBranchId,
      projectId: project.id,
      parentId: null,
      branchKind: 'main',
      name: 'Objetivo documentado',
      description: 'Preparar el lanzamiento',
      createdAt: project.createdAt,
      tasks: [
        {
          id: randomUUID(),
          branchId: documentedBranchId,
          title: 'Preparar materiales',
          status: 'working',
          createdAt: project.createdAt,
          updatedAt: project.createdAt,
        },
      ],
    },
    {
      id: randomUUID(),
      projectId: project.id,
      parentId: null,
      branchKind: 'main',
      name: 'Objetivo pendiente',
      description: '',
      createdAt: project.createdAt,
      tasks: [],
    },
  ],
};

async function expectNoQueryParams(page: import('@playwright/test').Page) {
  await expect.poll(() => page.evaluate(() => window.location.search)).toBe('');
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
  await page.route(`**/api/projects/${project.id}`, (route) => route.fulfill({ json: tree }));
});

test('Por estado is the default view and uses a route without query params', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Por estado' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Activas' })).toBeVisible();
  await page.getByRole('button', { name: 'Por estado' }).click();
  await expect(page).toHaveURL(/\/estado$/);
  await expectNoQueryParams(page);
});

test('Árbol muestra la jerarquía y uses routes without query params', async ({ page }) => {
  await page.goto('/arbol');
  await expectNoQueryParams(page);
  await expect(page.getByRole('button', { name: 'Árbol' })).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Objetivo documentado', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Sigue las ramas y subramas para explorar cómo se conecta el trabajo.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Por objetivo' }).click();
  await expect(page).toHaveURL(/\/objetivo$/);
  await expectNoQueryParams(page);
});

test('Por objetivo groups branches by their descriptions', async ({ page }) => {
  await page.goto('/objetivo');
  await expectNoQueryParams(page);
  await expect(page.getByRole('heading', { name: /Con objetivo/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Sin objetivo/ })).toBeVisible();
  await expect(page.getByText('Preparar el lanzamiento')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Objetivo pendiente', exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/\b[0-9a-f]{8}-[0-9a-f-]{27}\b/i);
});

test('all view choices fit the mobile viewport and keep URL clean', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const viewSelector = page.getByRole('group', { name: 'Vista del proyecto' });
  for (const view of ['Árbol', 'Por objetivo', 'Por estado', 'Lienzo'] as const) {
    await viewSelector.getByRole('button', { name: view }).click();
    await expect(
      page.getByText(/Ramas agrupadas|Sigue las ramas|Agrupa las ramas|Explora tareas/),
    ).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
    await expectNoQueryParams(page);
  }
});

test('desktop view selector leaves space for its help text', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const toggle = await page.getByRole('group', { name: 'Vista del proyecto' }).boundingBox();
  const help = await page.locator('.tree-help').boundingBox();
  if (!toggle || !help) throw new Error('The view selector and help text should be visible.');
  expect(help.x).toBeGreaterThanOrEqual(toggle.x + toggle.width + 8);
  await expectNoQueryParams(page);
});

test('canvas board can scroll horizontally through every status column', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/lienzo');
  await expectNoQueryParams(page);
  const viewport = page.locator('.branch-scroll-viewport');
  const dimensions = await viewport.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);

  await viewport.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
  });
  const viewportBox = await viewport.boundingBox();
  const lastColumnBox = await page.getByRole('heading', { name: /Descartado/ }).boundingBox();
  if (!viewportBox || !lastColumnBox) throw new Error('The final board column should be visible.');
  expect(lastColumnBox.x).toBeGreaterThanOrEqual(viewportBox.x);
  expect(lastColumnBox.x + lastColumnBox.width).toBeLessThanOrEqual(
    viewportBox.x + viewportBox.width,
  );
});
