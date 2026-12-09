# Contratos del dominio — BranchAtlas MVP

Estado: **propuesta de contratos para el MVP, basada en las decisiones del brief**. Define responsabilidades y relaciones conceptuales; no es un esquema de base de datos, tipos de código ni contrato de API. La implementación del Incremento 01 está autorizada según `AGENTS.md`; los detalles no definidos aquí siguen fuera de alcance.

## Contratos

| Concepto        | Contrato del MVP                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Proyecto**    | Agrupa ramas, tareas y participantes. En el Incremento 01 tiene nombre requerido y descripción opcional.                                                                                                     |
| **Rama**        | Agrupación jerárquica dentro de un proyecto, con nombre requerido, tipo persistido y posibles subramas. Una rama de planificación no implica una rama Git.                                                   |
| **Tarea**       | Unidad de trabajo del proyecto, con título requerido, descripción opcional y estado; se asocia a una rama. Las tareas incompletas se conservan al cerrar una rama; el cierre no las elimina automáticamente. |
| **Dependencia** | Relación dirigida entre tareas. No se permiten ciclos.                                                                                                                                                       |
| **Agente**      | Participante identificable que puede tener varias asignaciones y tomar decisiones o ejecutar trabajo dentro de los permisos asignados.                                                                       |
| **Asignación**  | Relaciona tareas y agentes. Puede identificar opcionalmente a un responsable principal; un agente puede tener varias asignaciones.                                                                           |
| **Evento**      | Registra actor, acción, entidad afectada, fecha y metadatos. Diferencia actividad ocurrida de evidencia que respalda una afirmación.                                                                         |
| **Decisión**    | Conserva autor, justificación y evidencia, además de la aprobación cuando corresponda. Las operaciones de alto riesgo requieren aprobación humana.                                                           |

## Estados de tarea

El Incremento 01 admite exactamente seis valores: `pending` (Pendiente), `working` (Trabajando), `blocked` (Bloqueado), `in_review` (En revisión), `completed` (Completado) y `discarded` (Descartado). `pending` es el estado inicial. Se puede cambiar a cualquier miembro válido de la taxonomía; no hay reglas de transición adicionales aprobadas.

## Tipos de rama

`branchKind` se persiste con uno de cuatro valores: `main` (Principal), `secondary` (Secundaria), `experimental` (Experimental) o `discarded` (Descartada). El formulario los permite elegir independientemente de la jerarquía; al crear una rama, el valor inicial es `main` si es raíz y `secondary` si tiene padre. Los registros anteriores se migran con ese mismo criterio.

## Relaciones

- Un proyecto agrupa sus ramas, tareas y participantes.
- Las ramas pueden anidarse y pertenecen al proyecto.
- Una tarea pertenece al proyecto y puede ubicarse en una rama.
- Una dependencia conecta dos tareas distintas y dirigidas, y el conjunto debe permanecer acíclico.
- Una asignación vincula una tarea y un agente; una tarea y un agente pueden participar en varias asignaciones.
- Los eventos registran actividad sobre entidades del proyecto; las decisiones conservan su justificación y respaldo.

## Persistencia y exportación

Fastify administra una base SQLite central como fuente persistida del producto usando Drizzle ORM y migraciones versionadas. La exportación futura produce un archivo versionable por proyecto. La interfaz conceptual prevista es `exportProject(projectId, formatVersion) -> ProjectExport` y `importProject(file) -> ProjectImportResult`. Aún no se han definido el contenido del archivo, la versión inicial, la estrategia de importación ni la resolución de conflictos. No se implementarán durante el primer incremento.

## Límites aún por definir

Para el Incremento 01, los nombres obligatorios son los campos de creación indicados en `ROADMAP.md`; los identificadores y marcas de tiempo son detalles técnicos internos. Los seis estados y su validación pertenecen al contrato. No se implementan transiciones especiales, semántica de cierre de rama, agentes, permisos, eventos, evidencias, borrado/archivo, sincronización ni reglas de concurrencia. El indicador de actividad en vivo no se muestra hasta que existan eventos o agentes reales que lo alimenten.
