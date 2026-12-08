## Instrucción

Actualiza el guard de `ci:local` para que falle si cualquier archivo de `.github/workflows` declara cualquier trigger, incluido `workflow_dispatch`. Conserva los archivos de workflow; no los borres ni reactives. Añade o ajusta tests que comprueben que el mapa vacío pasa y que cada tipo de trigger falla.

Confirma que `AGENTS.md` contiene exactamente esta línea: `CI = solo pnpm ci:local; GitHub Actions está desactivado, no lo uses`.

La tarea es independiente de las demás. Ejecuta `pnpm ci:local` antes de publicar el PR. No ejecutes GitHub Actions.

## Reporte

Pendiente.
