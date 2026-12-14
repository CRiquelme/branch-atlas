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

La ejecución final de `pnpm ci:local` terminó en verde en 239 s: typecheck, 4 pruebas shared, 12 API, 59 web, build y 18/18 E2E. Recibo local: `9b603d37b9bf682e336a4dd530cb1ac4d6a5a4b4.json` (`result=pass`, 2026-12-14 14:14:08 UTC). El comando usó el árbol de trabajo con los cambios descritos; se repetirá en el SHA comprometido final.

## Estado de publicación

PR #50 abierta contra `main`. La rama de trabajo conserva la base original y recibe `main` mediante merge; `main` no se modifica. Se actualizará la misma PR tras completar la verificación final.

La revisión visual de la implementación junto al frame Doop correspondiente y el resultado `revisar OK` siguen pendientes.
