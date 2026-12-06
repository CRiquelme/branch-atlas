# 004 - CI local

## Decisión

`pnpm ci:local` es la única implementación de calidad completa. Ejecuta gitleaks, lint, typecheck, unit tests con cobertura, build y E2E con axe en la imagen Docker de Playwright. GitHub Actions invoca ese mismo script. Actions está bloqueado por facturación; no se paga. La puerta de calidad es el check local.

Las ramas `tarea/*` ejecutan `check:fast` en pre-push. El merge a `main` requiere `ci:local` verde y un comentario en el PR con SHA, resultado y duración.

Se descartan runners self-hosted, `act` y pagar Actions.
