## Instrucción

Continúa la separación de componentes de la tarea 014b, porque el trabajo anterior cubrió solo una parte. Divide componentes de `web/src` en cambios acotados, un PR por archivo o grupo pequeño, sin alterar su comportamiento.

Criterio de cierre: `eslint-excepciones-tamaño.json` no existe en `origin/main` y `ci:local` está verde en el head que se va a mergear. Si el archivo ya está ausente, confirma ese estado y continúa con una extracción pequeña del componente grande pendiente para que esta tarea aporte un cambio verificable. No añadas excepciones de tamaño.

Cada PR pasa por `ci:local` verde en el SHA exacto, comentario con SHA/resultado/duración y `t3-merge-guard --match-head-commit`. No uses GitHub Actions.

## Reporte

- PR: https://github.com/CRiquelme/branch-atlas/pull/51
- Rama: `tarea/035-014b-componentes-restantes-opencode` (base `main`).
- Confirmación de cierre de inventario: `eslint-excepciones-tamaño.json` no existe en el worktree y `node scripts/eslint-size-regressions.test.mjs` pasa (`Global size rules remain enabled and the exception inventory is absent.`). No se añadieron excepciones de tamaño.
- Cambio: extracción pequeña sin cambio de comportamiento en `apps/web/src/features/creation/CreationDialog.tsx`; se movieron las secciones del diálogo a `apps/web/src/features/creation/CreationDialogSections.tsx` (mismo patrón de la extracción previa de BranchDetail). Se corrigió un fallo de lint de guardrail (`guardrails/no-types-outside-central`) al evitar tipos locales en el archivo extraído.
- Verificación (`ci:local`, única verificación CI usada):
  - Primer intento: falló por terminación SIGTERM/exit 143 durante `@branchatlas/api` tests (interrupción de entorno, no fallo de aserción). Se reejecutó.
  - Segundo intento: `pnpm ci:local` PASS (exit 0, mismo árbol de código; se revalidó sobre el commit final). Incluyó guards de privacidad/workflows/puertos/ESLint, pruebas de scripts, build, typecheck, tests de shared/api/web y Playwright E2E 16/16 (incluye regresión visual/accesibilidad en desktop y móvil). Evidencia final: `16 passed (1.3m)` y `PR comment privacy preflight skipped; PR_NUMBER is unset.`
- SHA verificado con `ci:local` (exit 0): `9b312e3a373ef66508bacf340f2bb48a47b3d313`. Este commit posterior solo actualiza el reporte con la referencia de evidencia.
- No se usó GitHub Actions. No se hizo merge.
