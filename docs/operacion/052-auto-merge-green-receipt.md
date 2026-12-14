# Roadmap 052: auto-merge con recibo verde

La cola solo fusiona una fila `esperando_merge` o activa cuando existe un
recibo local `PASS` para el SHA HEAD actual. El merge usa
`t3-merge-guard --match-head-commit <sha>` y lo ejecuta la cola.

Durante pausa de I/O en modo `light_only`, la cola no ejecuta `ci:local`; solo
lee el recibo local existente. Si el recibo es verde para el HEAD actual, hace
el merge igual y luego continúa con la siguiente tarea elegible. Si no hay
recibo verde, deja la fila esperando sin correr CI.

Antes de fusionar se rechaza un PR cuyo `headRefName`/`baseRefName` no
corresponda a la rama/base esperada de la fila.

Estado de filas revisadas en esta tarea:

- `050`: hecha, sin PR propio. El #48 (`tarea/main-worktree-invariant`, mergeado)
  no corresponde a esta fila.
- `051`: hecha, PR #53 mergeado para `tarea/051-auditoria-doop`.

## Verificación

- `python3 -m py_compile cola-dispatcher.py` en la instalación activa.
- `python3 cola-dispatcher.py --self-test` pasó los casos previos y el nuevo
  caso `active-green-receipt-auto-merges`; el self-test completo terminó luego
  en el límite conocido del entorno por falta de checkout Git del kit instalado
  (`run roadmap graph self-test from a kit checkout`).
- Patch de fuente: [052-auto-merge-green-receipt.patch](../../tools/t3-cola/patches/052-auto-merge-green-receipt.patch).

## Ampliación A (mismo cambio)

En el mismo tick, la cola sigue lanzando tareas pendientes elegibles mientras
haya cupos libres. Si una tarea elegible no puede lanzarse, emite `t3-aviso`
(`cola-detenida`) con la causa exacta y lo registra en log/state
(`launch_block_notified`) con deduplicación por tarea+causa.

Self-test agregado: `launch-eligible-same-tick` y
`launch-failure-notifies-cause` (lanzamiento con cupo libre en el mismo tick;
fallo de lanzamiento con aviso).

## P9 (continuación)

- `docs/tareas/cola.md` queda fuera del índice Git (`git rm --cached`) y
  `docs/tareas/` permanece ignorado; el archivo local se conserva.
- `scripts/check-private-patterns.mjs` falla si `git ls-files` muestra algo bajo
  `docs/tareas/` o si se intenta incluirlo en commit.
- `t3-cola status` marca error y dispara aviso si `docs/tareas/` aparece
  modificado/sin seguimiento en el checkout principal.
- Reglas registradas en `docs/reglas.json` como activas y bloqueantes.
