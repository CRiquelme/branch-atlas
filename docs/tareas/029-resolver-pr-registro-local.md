## Instrucción

Actualiza `resolver-pr` para leer el recibo local gitignored de `ci:local`, identificado por SHA y con resultado y duración. `pnpm ci:local` escribe ese recibo. Si no existe para el SHA actual, ejecuta `ci:local`. Aplica un máximo de dos reintentos por SHA; al alcanzar el límite, bloquea la tarea y dispara el webhook. Añade tests para lectura, escritura, ausencia del recibo, reintentos y bloqueo. No incluyas datos de usuario en archivos versionados.

## Reporte

- Implementado en rama `tarea/029-resolver-pr-registro-local` (SHA trabajo: ver `git rev-parse HEAD`).
- Cambios: `tools/resolver-pr.mjs`, `tools/resolver-pr.test.mjs`, `scripts/ci-local.sh` (escribe `.ci-local-receipts/<sha>.json` con `sha/result/durationSeconds/attempts/finishedAt`, trap en fallo), `.gitignore` agrega `.ci-local-receipts/`, `package.json` agrega script `resolver-pr` y test en `check:private-patterns`.
- Evidencia: `node tools/resolver-pr.test.mjs` OK; `pnpm check:private-patterns` OK; `pnpm lint` OK; `pnpm typecheck` OK.
- Pendiente para cierre: PR abierto/referenciado y verificación final según flujo del repo (no merge desde este hilo).
