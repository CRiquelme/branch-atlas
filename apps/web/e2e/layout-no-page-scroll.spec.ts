import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Project, ProjectTree, Task } from '@branchatlas/shared';

const timestamp = '2026-01-15T12:00:00.000Z';
const project: Project = {
  id: randomUUID(),
  name: 'Proyecto de prueba',
  description: 'Estructura para verificar el desplazamiento interno.',
  createdAt: timestamp,
};
const mainBranchId = randomUUID();
const task: Task = {
  id: randomUUID(),
  branchId: mainBranchId,
  title: 'Trabajo en progreso',
  status: 'working',
  profile: 'impl',
  provider: 'auto',
  createdAt: timestamp,
  updatedAt: timestamp,
};
const tree: ProjectTree = {
  project,
  branches: Array.from({ length: 50 }, (_, index) => ({
    id: index === 0 ? mainBranchId : randomUUID(),
    projectId: project.id,
    parentId: null,
    branchKind: 'main',
    name: `Rama ${index + 1}`,
    description: `Descripción de la rama ${index + 1}.`,
    createdAt: timestamp,
    tasks: index === 0 ? [task] : [],
  })),
};

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test(`50 branches fit the page viewport at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
    await page.route(`**/api/projects/${project.id}`, (route) => route.fulfill({ json: tree }));
    await page.goto('/');

    await expect(page.getByRole('heading', { name: project.name })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rama 50', exact: true })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.scrollingElement!.scrollHeight <= window.innerHeight),
      )
      .toBe(true);

    const viewportState = await page.locator('.branch-scroll-viewport').evaluate((element) => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
    }));
    expect(viewportState.scrollHeight).toBeGreaterThan(viewportState.clientHeight);

    if (viewport.width === 390) {
      const rowOverflow = await page
        .locator('.branch-row')
        .first()
        .evaluate((row) => {
          return row.scrollWidth > row.clientWidth;
        });
      expect(rowOverflow).toBe(false);
      await expect(page.locator('.branch-row').first().locator('.branch-kind')).toHaveText(
        'Principal',
      );
      await expect(
        page.locator('.branch-row').first().locator('.state-indicator:not(.branch-kind)'),
      ).toHaveText('Trabajando');
    }
  });
}
