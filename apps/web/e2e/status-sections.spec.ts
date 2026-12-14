import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import type { Project, ProjectTree, Task, TaskStatus } from '@branchatlas/shared';

const timestamp = '2026-01-15T12:00:00.000Z';
const project: Project = { id: randomUUID(), name: 'Proyecto de prueba', createdAt: timestamp };
const task = (branchId: string, title: string, status: TaskStatus): Task => ({
  id: randomUUID(),
  branchId,
  title,
  status,
  createdAt: timestamp,
  updatedAt: timestamp,
});
const branches = [
  { id: randomUUID(), name: 'Rama activa', taskStatus: 'working' as const },
  { id: randomUUID(), name: 'Rama pendiente', taskStatus: 'pending' as const },
  { id: randomUUID(), name: 'Rama completa', taskStatus: 'completed' as const },
];
const tree: ProjectTree = {
  project,
  branches: branches.map((branch) => ({
    id: branch.id,
    projectId: project.id,
    parentId: null,
    branchKind: 'main',
    name: branch.name,
    description: `Alcance de ${branch.name}`,
    createdAt: timestamp,
    tasks: [task(branch.id, `Tarea de ${branch.name}`, branch.taskStatus)],
  })),
};

for (const viewport of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`groups branches into the three collapsible status sections on ${viewport.name}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
    await page.route(`**/api/projects/${project.id}`, (route) => route.fulfill({ json: tree }));
    await page.goto('/');

    await expect(page.getByRole('heading', { name: project.name })).toBeVisible();
    for (const section of ['Activas', 'Pendientes', 'Completas']) {
      await expect(page.getByRole('button', { name: new RegExp(section) })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'Rama activa', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rama pendiente', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rama completa', exact: true })).toBeHidden();
    await expect(page.getByText('Ramas con todas sus tareas completadas.')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('status-sections.png'), fullPage: true });
    await page.getByRole('button', { name: /Completas/ }).click();
    await expect(page.getByRole('button', { name: 'Rama completa', exact: true })).toBeVisible();
    await expect(page.getByText('Tarea de Rama activa', { exact: true })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
  });
}
