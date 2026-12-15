import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('creates a project, branch, and task, updates its state, and reloads persisted data', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'El trabajo merece un mapa.' })).toBeVisible();
  const initialAccessibility = await new AxeBuilder({ page }).analyze();
  expect(initialAccessibility.violations).toEqual([]);

  const newProjectButton = page.getByRole('button', { name: 'Nuevo proyecto' });
  await newProjectButton.focus();
  await page.keyboard.press('Enter');
  const dialogAccessibility = await new AxeBuilder({ page }).analyze();
  expect(dialogAccessibility.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(newProjectButton).toBeFocused();
  await page.keyboard.press('Enter');
  const projectName = page.getByPlaceholder('Por ejemplo, Lanzamiento de producto');
  await projectName.fill('   ');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Revisa los datos e intenta nuevamente.');
  await projectName.fill('Proyecto E2E');
  await page.getByPlaceholder('¿Qué quieres lograr?').fill('Lanzamiento');
  await page.getByRole('button', { name: 'Crear proyecto' }).last().click();
  await expect(page.getByRole('heading', { name: 'Proyecto E2E' })).toBeVisible();

  await page.getByRole('button', { name: 'Nueva rama' }).focus();
  await page.keyboard.press('Enter');
  await page.getByPlaceholder('Por ejemplo, Experiencia de usuario').fill('Producto');
  await page
    .getByPlaceholder('Qué abarca esta rama y qué resultado busca')
    .fill('Definir el alcance y el valor del producto.');
  await page.getByLabel('Tipo de rama').selectOption('experimental');
  await page.getByRole('button', { name: 'Crear rama' }).last().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Producto', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Producto', exact: true }).click();
  const branchPanel = page.getByRole('dialog');
  await expect(branchPanel.getByRole('heading', { name: 'Producto' })).toBeVisible();
  await expect(branchPanel.getByText('Experimental')).toBeVisible();
  await expect(branchPanel.getByText('Definir el alcance y el valor del producto.')).toBeVisible();
  await expect(branchPanel.getByText('Lanzamiento')).toBeVisible();
  await expect(branchPanel.getByText('No disponible en esta versión').first()).toBeVisible();
  await branchPanel.getByRole('button', { name: 'Cerrar' }).click();

  await page.getByTitle('Añadir subrama').focus();
  await page.keyboard.press('Enter');
  const childBranchDialog = page.getByRole('dialog');
  await expect(childBranchDialog.getByRole('combobox')).toHaveValue('secondary');
  await page.getByPlaceholder('Por ejemplo, Experiencia de usuario').fill('Diseño');
  await page
    .getByPlaceholder('Qué abarca esta rama y qué resultado busca')
    .fill('Resolver la experiencia y el sistema visual.');
  await page.getByRole('button', { name: 'Crear rama' }).last().focus();
  await page.keyboard.press('Enter');
  const tree = page.getByLabel('ÁRBOL DEL PROYECTO');
  await expect(tree.getByRole('button', { name: 'Diseño', exact: true })).toBeVisible();
  await expect(tree.getByText('Secundaria', { exact: true })).toBeVisible();

  const collapseProduct = page.getByRole('button', {
    name: 'Colapsar Producto',
  });
  await collapseProduct.focus();
  await page.keyboard.press('Enter');
  await expect(tree.getByText('Diseño', { exact: true })).not.toBeVisible();
  await page.getByRole('button', { name: 'Expandir Producto' }).focus();
  await page.keyboard.press('Enter');
  await expect(tree.getByRole('button', { name: 'Diseño', exact: true })).toBeVisible();

  await page.getByTitle('Añadir tarea').last().focus();
  await page.keyboard.press('Enter');
  await page.getByPlaceholder('¿Qué hay que hacer?').fill('Diseñar el flujo');
  await page.getByRole('button', { name: 'Crear tarea' }).last().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Diseñar el flujo', { exact: true })).toBeVisible();

  await page.getByLabel('Estado de Diseñar el flujo').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Estado de Diseñar el flujo')).toHaveValue('working');
  await page.reload();

  await expect(page.getByRole('heading', { name: 'Proyecto E2E' })).toBeVisible();
  await expect(page.getByText('Producto', { exact: true })).toBeVisible();
  await expect(page.getByText('Experimental', { exact: true })).toBeVisible();
  await expect(
    page.getByLabel('ÁRBOL DEL PROYECTO').getByText('Secundaria', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Diseñar el flujo', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Estado de Diseñar el flujo')).toHaveValue('working');
  await page.getByRole('button', { name: 'Producto', exact: true }).click();
  await expect(
    page.getByRole('dialog').getByText('Definir el alcance y el valor del producto.'),
  ).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});
