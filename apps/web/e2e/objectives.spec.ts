import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('creates an objective with a checklist from the objective dialog', async ({ page }) => {
  const projectId = randomUUID();
  const project = {
    id: projectId,
    name: 'Proyecto para objetivos',
    createdAt: new Date().toISOString(),
  };
  const tree = { project, branches: [] };
  let objectives: unknown[] = [];
  await page.route('**/api/projects', (route) => route.fulfill({ json: [project] }));
  await page.route(`**/api/projects/${projectId}`, (route) => route.fulfill({ json: tree }));
  await page.route(`**/api/projects/${projectId}/objectives`, async (route) => {
    if (route.request().method() === 'POST') {
      const input = route.request().postDataJSON() as {
        title: string;
        description: string;
        doneWhen: string;
        tasks: { title: string; type: string }[];
      };
      const result = {
        id: randomUUID(),
        projectId,
        ...input,
        status: 'pending',
        progress: { completed: 0, total: input.tasks.length, percent: 0 },
        tasks: input.tasks.map((task) => ({ ...task, id: randomUUID(), completed: false })),
        createdAt: new Date().toISOString(),
      };
      objectives = [result];
      await route.fulfill({ status: 201, json: result });
      return;
    }
    await route.fulfill({ json: objectives });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Objetivos', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo objetivo' }).click();
  await page.getByLabel('Título del objetivo').fill('Lanzar la primera versión');
  await page.getByLabel('Criterio de hecho').fill('La aplicación está publicada');
  await page.getByLabel('Título de la tarea').fill('Completar el flujo principal');
  await page.getByRole('button', { name: 'Crear objetivo' }).click();
  await expect(page.getByRole('heading', { name: 'Lanzar la primera versión' })).toBeVisible();
  await expect(page.getByText('Completar el flujo principal')).toBeVisible();
  await expect(page.getByText('La aplicación está publicada')).toBeVisible();
});
