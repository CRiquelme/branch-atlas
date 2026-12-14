# Tarea 049 — Indicadores y estados de datos

## Alcance revisado

Se revisó la implementación existente de la rama `tarea/049-indicadores-y-estados-datos`: indicadores de estado de tareas, tipo de rama y estado de datos; persistencia del tipo de rama; y selección del tipo al crear ramas. No se añadió una segunda implementación de estos controles.

## Criterios y evidencia

- [x] Los seis estados de tarea se distinguen mediante icono y etiqueta cuando se presentan como indicador etiquetado. La fila compacta conserva un selector accesible con el nombre de la tarea y el estado seleccionable.
- [x] Los cuatro tipos de rama (`Principal`, `Secundaria`, `Experimental`, `Descartada`) se presentan con marca geométrica y etiqueta, y el tipo se guarda en la base de datos.
- [x] Los estados de datos `Cargando`, `Vacío`, `Error` y `Listo` se muestran con mensajes y roles accesibles; error inicial permite reintentar.
- [x] Los indicadores de estado y tipo tienen cobertura de componentes; la vista cubre carga, vacío, error, proyecto listo y ramas con tareas.
- [x] Playwright verifica la recarga de datos persistidos, visuales de estados de tarea en escritorio y móvil, formularios y selector de vistas.

## Verificación

La ejecución de `ci:local` en el SHA `2587566` terminó en 331 s con fallo de la guarda de privacidad: el nuevo reporte de tarea no estaba referenciado en `docs/tareas/cola.md`. No fue una falla de infraestructura de 0 s. El SHA `082713f` pasó en 311 s una vez corregida la referencia.

El intervalo sin salida ocurrió mientras `ci:local` esperaba el `flock` del repositorio; la rama 035 mantenía la operación pesada de Docker/Playwright. No hubo un `ci:local` de esta rama ejecutándose sin progreso en segundo plano. El lock ya está libre.

Se integró el `main` actual en la rama de tarea mediante merge, sin modificar `main`. En la primera verificación integrada, los cinco primeros escenarios visuales pasaron; el escenario móvil de creación quedó bloqueado porque el panel del inspector interceptaba los controles del árbol. Se ajustó el layout móvil para que el árbol y el inspector queden apilados y desplazables, y se acotó una búsqueda ambigua del selector de tipo de rama en el flujo E2E de persistencia.

En la siguiente ejecución con `UPDATE_VISUAL_BASELINES=true pnpm ci:local`, los seis escenarios visuales y de accesibilidad pasaron, incluidos los formularios en escritorio y móvil. Una corrida posterior encontró que el test de tipo de subrama seleccionaba el filtro global en vez del campo dentro del diálogo. Se limitó la búsqueda al diálogo y se añadieron aserciones para comprobar el tipo antes y después de recargar.

La ejecución de `pnpm ci:local` en `c70ceeac9f5ff6a660e5b548b243ca1d821db650` terminó en verde en 221 s: typecheck, 4 pruebas shared, 12 API, 59 web, build y 18/18 E2E. Recibo local: `c70ceeac9f5ff6a660e5b548b243ca1d821db650.json` (`result=pass`, 2026-12-14 14:21:09 UTC).

Para que las capturas visuales coincidan con la guía de revisión, los escenarios desktop usan 1280×800 y los móviles 390×844. La primera captura desktop mostró que las acciones de rama se cortaban dentro de la columna del árbol; se amplió la columna en el rango 761–1280 px. La captura móvil mostró el árbol debajo del primer pliegue; el panel principal ahora permite desplazamiento vertical y el escenario visual encuadra las tareas y sus estados. `UPDATE_VISUAL_BASELINES=true pnpm ci:local` pasó los seis snapshots visuales y los 18 E2E.

La ejecución final de `pnpm ci:local` en `8727dda065098634e25b2d8fc26388ac8b47375e` terminó en verde en 361 s: typecheck, 4 pruebas shared, 12 API, 59 web, build y 18/18 E2E. Recibo local: `8727dda065098634e25b2d8fc26388ac8b47375e.json` (`result=pass`, 2026-12-14 15:03:54 UTC). No se ejecutaron GitHub Actions; el PR no reporta checks remotos.

## Estado de publicación

PR #50 abierta contra `main`, actualizada sobre la rama existente. `origin/main` se integró mediante merge; la base `main` no se modificó. El PR quedó mergeable y al día con `main` (0 commits detrás).

## Revisión visual

`revisar OK` en el SHA `8727dda065098634e25b2d8fc26388ac8b47375e`, en 1280×800 y 390×844. Se comparó la captura desktop del árbol y sus estados junto al frame de diseño correspondiente. Las acciones de rama caben en desktop; en móvil se distinguen los estados tras desplazar el panel principal. Las capturas de evidencia quedaron en una carpeta local ignorada, fuera del repositorio.
