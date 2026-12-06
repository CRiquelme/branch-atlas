# Contratos del dominio — BranchAtlas MVP

Estado: **propuesta de contratos para el MVP, basada en las decisiones del brief**. Define responsabilidades y relaciones conceptuales; no es un esquema de base de datos, tipos de código ni contrato de API. La implementación sigue sujeta a los límites de `AGENTS.md`.

## Contratos

| Concepto | Contrato del MVP |
| --- | --- |
| **Proyecto** | Agrupa ramas, tareas y participantes. |
| **Rama** | Agrupación jerárquica dentro de un proyecto, con posibles subramas. Una rama de planificación no implica una rama Git. |
| **Tarea** | Unidad de trabajo del proyecto, asociable a una rama, con estado, responsable y evidencias. Las tareas incompletas se conservan al cerrar una rama; el cierre no las elimina automáticamente. |
| **Dependencia** | Relación dirigida entre tareas. No se permiten ciclos. |
| **Agente** | Participante identificable que puede tener varias asignaciones y tomar decisiones o ejecutar trabajo dentro de los permisos asignados. |
| **Asignación** | Relaciona tareas y agentes. Puede identificar opcionalmente a un responsable principal; un agente puede tener varias asignaciones. |
| **Evento** | Registra actor, acción, entidad afectada, fecha y metadatos. Diferencia actividad ocurrida de evidencia que respalda una afirmación. |
| **Decisión** | Conserva autor, justificación y evidencia, además de la aprobación cuando corresponda. Las operaciones de alto riesgo requieren aprobación humana. |

## Relaciones

- Un proyecto agrupa sus ramas, tareas y participantes.
- Las ramas pueden anidarse y pertenecen al proyecto.
- Una tarea pertenece al proyecto y puede ubicarse en una rama.
- Una dependencia conecta dos tareas distintas y dirigidas, y el conjunto debe permanecer acíclico.
- Una asignación vincula una tarea y un agente; una tarea y un agente pueden participar en varias asignaciones.
- Los eventos registran actividad sobre entidades del proyecto; las decisiones conservan su justificación y respaldo.

## Persistencia y exportación

Nitro administra una base SQLite central como fuente persistida del producto. La exportación futura produce un archivo versionable por proyecto. La interfaz conceptual prevista es `exportProject(projectId, formatVersion) -> ProjectExport` y `importProject(file) -> ProjectImportResult`. Aún no se han definido el contenido del archivo, la versión inicial, la estrategia de importación ni la resolución de conflictos. No se implementarán durante el primer incremento.

## Límites aún por definir

Estos contratos cierran las decisiones de dominio solicitadas para orientar el primer incremento. No fijan campos adicionales, identificadores, taxonomía completa de estados, semántica exacta de cierre de rama, permisos concretos, qué operaciones se clasifican de alto riesgo, retención/edición de eventos, formatos de evidencia, borrado/archivo, sincronización ni reglas de concurrencia. Resolver esos puntos antes de implementar el comportamiento que dependa de ellos; no convertir hipótesis en requisitos.
