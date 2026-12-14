# Cola de tareas Roadmap
# Campos: nnn, archivo, depende-de, toca, estado, hilo, rama
# estado: pendiente | en-curso | hecha | bloqueada | cancelada

- nnn: 049
  archivo: docs/tareas/049-indicadores-y-estados-datos.md
  depende-de: —
  toca: apps/web/src/**,apps/web/e2e/**,apps/api/src/**,packages/shared/src/**
  estado: en-curso
  hilo: —
  rama: tarea/049-indicadores-y-estados-datos-pr
  nota: Capturas y ajustes responsive pasaron ci:local con actualización de baselines; faltan CI final, revisar OK y actualizar PR #50.

- nnn: 026
  archivo: docs/tareas/026-diseno-paper-b-c.md
  depende-de: —
  toca: apps/web/src/**,apps/web/e2e/**,docs/decisiones/**
  estado: cancelada
  hilo: —
  rama: tarea/026-diseno-paper-b-c
  nota: Cancelada por decisión del CTO; reemplazada por el bloque Doop 032 -> 033.

- nnn: 027
  archivo: docs/tareas/027-guard-actions-no-triggers.md
  depende-de: —
  toca: .github/workflows/**,scripts/check-workflow-triggers*,scripts/ci-local.sh,AGENTS.md
  estado: hecha
  hilo: —
  rama: tarea/027-guard-actions-no-triggers

- nnn: 029
  archivo: docs/tareas/029-resolver-pr-registro-local.md
  depende-de: —
  toca: tools/resolver-pr*,scripts/ci-local.sh,.gitignore
  estado: pendiente
  hilo: —
  rama: tarea/029-resolver-pr-registro-local

- nnn: 030
  archivo: docs/tareas/030-t3-kit-bloqueo-actions.md
  depende-de: —
  toca: t3-cola/**,tests/**
  estado: pendiente
  hilo: —
  rama: tarea/030-t3-kit-bloqueo-actions

- nnn: 031
  archivo: docs/tareas/031-webhook-cola-vacia.md
  depende-de: —
  toca: t3-cola/**,tests/**
  estado: pendiente
  hilo: —
  rama: tarea/031-webhook-cola-vacia

- nnn: 032
  archivo: docs/tareas/032-diseno-doop-docs-tokens.md
  depende-de: —
  toca: docs/diseno/**,docs/decisiones/**,apps/web/src/**
  estado: pendiente
  hilo: —
  rama: tarea/032-diseno-doop-docs-tokens

- nnn: 033
  archivo: docs/tareas/033-tareas-ui-desde-diseno.md
  depende-de: 032
  toca: docs/tareas/cola.md,docs/tareas/**
  estado: pendiente
  hilo: —
  rama: tarea/033-tareas-ui-desde-diseno

- nnn: 034
  archivo: docs/tareas/034-regla-revision-ui-doop.md
  depende-de: —
  toca: AGENTS.md,docs/decisiones/**
  estado: pendiente
  hilo: —
  rama: tarea/034-regla-revision-ui-doop

- nnn: 035
  archivo: docs/tareas/035-014b-componentes-restantes.md
  depende-de: 014a
  toca: apps/web/src/**,apps/web/e2e/**
  estado: pendiente
  hilo: —
  rama: tarea/035-014b-componentes-restantes
