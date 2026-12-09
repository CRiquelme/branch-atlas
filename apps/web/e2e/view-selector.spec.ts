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

test.beforeEach(async ({ page }) => {
  await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
  await page.route(`**/api/projects/${project.id}`, (route) => route.fulfill({ json: tree }));
});

test('Por estado is the default view and is saved in the URL', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Por estado' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: 'Activas' })).toBeVisible();
  await page.getByRole('button', { name: 'Por estado' }).click();
  await expect(page).toHaveURL(/vista=estado/);
});

test('Árbol muestra la jerarquía y is saved in the URL', async ({ page }) => {
  await page.goto('/?vista=arbol');
  await expect(page.getByRole('button', { name: 'Árbol' })).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Objetivo documentado', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Sigue las ramas y subramas para explorar cómo se conecta el trabajo.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Por objetivo' }).click();
  await expect(page).toHaveURL(/vista=objetivo/);
});

test('Por objetivo groups branches by their descriptions', async ({ page }) => {
  await page.goto('/?vista=objetivo');
  await expect(page.getByRole('heading', { name: /Con objetivo/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Sin objetivo/ })).toBeVisible();
  await expect(page.getByText('Preparar el lanzamiento')).toBeVisible();
  await expect(page.getByText('Objetivo pendiente', { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/\b[0-9a-f]{8}-[0-9a-f-]{27}\b/i);
});

test('all view choices fit the mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const view of ['Árbol', 'Por objetivo', 'Por estado']) {
    await page.getByRole('button', { name: view }).click();
    await expect(page.getByText(/Ramas agrupadas|Sigue las ramas|Agrupa las ramas/)).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
  }
});
