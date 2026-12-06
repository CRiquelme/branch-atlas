import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("creates a project, branch, and task, updates its state, and reloads persisted data", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "El trabajo merece un mapa." }),
  ).toBeVisible();
  const initialAccessibility = await new AxeBuilder({ page }).analyze();
  expect(initialAccessibility.violations).toEqual([]);

  const newProjectButton = page.getByRole("button", { name: "Nuevo proyecto" });
  await newProjectButton.focus();
  await page.keyboard.press("Enter");
  const dialogAccessibility = await new AxeBuilder({ page }).analyze();
  expect(dialogAccessibility.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(newProjectButton).toBeFocused();
  await page.keyboard.press("Enter");
  const projectName = page.getByPlaceholder(
    "Por ejemplo, Lanzamiento de producto",
  );
  await projectName.fill("   ");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText(
    "Revisa los datos e intenta nuevamente.",
  );
  await projectName.fill("Proyecto E2E");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Proyecto E2E" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Nueva rama" }).focus();
  await page.keyboard.press("Enter");
  await page
    .getByPlaceholder("Por ejemplo, Experiencia de usuario")
    .fill("Producto");
  await page.getByRole("button", { name: "Crear rama" }).last().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Producto", { exact: true })).toBeVisible();

  await page.getByTitle("Añadir subrama").focus();
  await page.keyboard.press("Enter");
  await page
    .getByPlaceholder("Por ejemplo, Experiencia de usuario")
    .fill("Diseño");
  await page.getByRole("button", { name: "Crear rama" }).last().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Diseño", { exact: true })).toBeVisible();

  const collapseProduct = page.getByRole("button", {
    name: "Colapsar Producto",
  });
  await collapseProduct.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Diseño", { exact: true })).not.toBeVisible();
  await page.getByRole("button", { name: "Expandir Producto" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Diseño", { exact: true })).toBeVisible();

  await page.getByTitle("Añadir tarea").last().focus();
  await page.keyboard.press("Enter");
  await page.getByPlaceholder("¿Qué hay que hacer?").fill("Diseñar el flujo");
  await page.getByRole("button", { name: "Crear tarea" }).last().focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("Diseñar el flujo", { exact: true }),
  ).toBeVisible();

  await page.getByLabel("Estado de Diseñar el flujo").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Estado de Diseñar el flujo")).toHaveValue(
    "working",
    { timeout: 15_000 },
  );
  await page.reload();

  await expect(
    page.getByRole("heading", { name: "Proyecto E2E" }),
  ).toBeVisible();
  await expect(page.getByText("Producto", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Diseñar el flujo", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Estado de Diseñar el flujo")).toHaveValue(
    "working",
  );
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});
