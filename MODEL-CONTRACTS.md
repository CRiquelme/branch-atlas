# Propuesta de contratos mínimos del modelo

Estado: **borrador para revisión; no aprobado ni implementado**.

Estos contratos describen responsabilidades y relaciones conceptuales. No son un esquema de base de datos, tipos de código, API ni decisión de persistencia. Los campos se mantienen deliberadamente mínimos; deben concretarse tras resolver los bloqueos de `PRODUCT.md`.

## Contratos

| Concepto | Contrato mínimo propuesto |
| --- | --- |
| **Proyecto** | Unidad navegable que agrupa ramas, tareas, agentes y actividad. Tiene identidad estable y nombre. |
| **Rama** | Agrupación jerárquica de planificación dentro de un proyecto, con identidad, nombre, tipo y ciclo de vida. La relación con ramas Git sigue pendiente. |
| **Tarea** | Unidad de trabajo perteneciente a un proyecto y opcionalmente a una rama; tiene identidad, título, estado y referencias a sus asignaciones. |
| **Dependencia** | Relación dirigida entre dos elementos del modelo. Los extremos válidos, significado de bloqueo y regla para ciclos siguen pendientes. |
| **Agente** | Actor identificable que puede participar en tareas. Identidad externa, modelo informado y cardinalidad de asignaciones requieren confirmación. |
| **Evento** | Registro de una actividad ocurrida, asociado al proyecto y opcionalmente a una tarea, rama o agente; conserva actor, tipo y momento. Semántica de inmutabilidad, payload y retención pendiente. |

## Relaciones mínimas propuestas

- Un proyecto contiene ramas, tareas y agentes observados en ese proyecto.
- Una tarea pertenece a un proyecto y puede estar asociada a una rama.
- Una dependencia conecta dos elementos identificables; no se fija aún si ambos extremos deben ser tareas.
- Las asignaciones conectan agentes y tareas; la multiplicidad se deja pendiente.
- Un evento se vincula al proyecto y puede referenciar las entidades relacionadas con la actividad.

## Decisiones requeridas antes de formalizar

1. Definir rama y sus estados terminales, incluida la conservación de tareas incompletas.
2. Definir los extremos permitidos y la semántica de dependencias, incluidos los ciclos.
3. Definir la multiplicidad de agentes y tareas en las asignaciones.
4. Definir quién origina y autoriza cambios, y cuáles cambios producen eventos.

Los identificadores concretos, campos opcionales, restricciones, formatos de tiempo, borrado/archivo y estrategia de almacenamiento no se fijan aquí.
