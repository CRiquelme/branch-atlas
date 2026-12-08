## Instrucción

En t3-kit, limpia cualquier prompt o script de `t3-cola` que invoque los comandos prohibidos de GitHub Actions y añade un test que falle si los encuentra. El guard de `ci:local` en `branch-atlas` ya rechaza triggers activos; no dupliques ese cambio. No ejecutes GitHub Actions.

## Reporte

- Se revisó `tools/t3-cola/` (prompts/scripts del kit en este repo): no se encontraron invocaciones a comandos prohibidos de GitHub Actions (`gh workflow`, `gh run`, `gh api ... actions/workflows|runs`).
- Se añadió `tools/t3-cola/test_no_gh_actions.py`, que falla si aparece alguno de esos comandos en archivos de `tools/t3-cola/`.
- Se cableó el test en `scripts/ci-local.sh` junto a la prueba existente de `t3-cola`.
- Verificación: `python3 tools/t3-cola/test_roadmap_backlog.py` y `python3 tools/t3-cola/test_no_gh_actions.py` pasan; `t3-heavy ci:local` pasó completo (incluye E2E Playwright 16/16 con regresión visual/accesibilidad en 1280x800 y 390x844). Un primer intento de `ci:local` falló por timeout de arranque de workers de Vitest en web (flakiness de entorno); la suite web pasó al reintentar y el `ci:local` finalizó en verde.
- Revisión visual: sin cambios de UI (solo test/script de tooling). No hubo browser in-app adjunto en la sesión; se usó como evidencia la regresión visual E2E de `ci:local`. No se abrieron PRs ni se hizo merge.
