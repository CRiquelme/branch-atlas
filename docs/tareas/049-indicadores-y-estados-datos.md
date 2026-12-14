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

La integración con el `main` actual está en curso en esta rama. Aún falta ejecutar `ci:local` sobre el merge resuelto; solo ese comando se usará para verificar.

## Estado de publicación

PR #50 abierta contra `main`. La rama de trabajo conserva la base original y recibe `main` mediante merge; `main` no se modifica. Tras validar el merge y la pantalla, se actualizará la misma PR.

La revisión visual de la implementación junto al frame Doop correspondiente y el resultado `revisar OK` siguen pendientes.
