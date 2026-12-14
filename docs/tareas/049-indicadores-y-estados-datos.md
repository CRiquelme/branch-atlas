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

Comando ejecutado: `pnpm ci:local` — **exit code 0**.

- Build, lint, typecheck, cobertura y guardas locales: pasaron.
- Pruebas unitarias: shared 4/4, API 12/12, web 42/42.
- Playwright: 16/16, incluidas persistencia tras recarga y regresión visual/a11y de estados en escritorio y móvil.
- El preflight de comentario de PR informó que se omitió porque `PR_NUMBER` aún no estaba definido durante la ejecución local.

## Estado de publicación

PR #50 abierta contra `main`; no se hizo merge ni se modificó la rama `main`. Al publicarla, GitHub indicó que la rama está 42 commits detrás y en conflicto con `main`. La actualización de la rama quedó pendiente porque integrar `main` requiere resolver cambios posteriores en la estructura de la interfaz y sus baselines; no se incorporaron esos cambios a esta tarea.

Antes del merge también se debe presentar una captura implementada junto al frame Doop correspondiente y obtener `revisar OK`, según la regla de revisión visual de interfaz.
