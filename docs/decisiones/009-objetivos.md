# Decisión 009: objetivos y checklist

## Decisión

Los objetivos pertenecen a un proyecto y persisten en SQLite junto con sus tareas de checklist. Cada tarea incluye un tipo, una rama Git opcional y una validación opcional. El porcentaje de avance se calcula al leer el objetivo; nunca se almacena. El estado se deriva del checklist: pendiente si no hay tareas completadas, en curso si hay progreso parcial y completado cuando todas están completadas. Un checklist vacío queda pendiente.

La rama opcional se conserva como referencia textual a una rama Git, sin crear una rama ni enlazarla automáticamente a una entidad del árbol. Completar tareas del checklist solo registra la casilla marcada.

## Límites

La tarea 019 solo implementa creación, listado y actualización de casillas de objetivos. No incorpora automatización de ramas, métricas adicionales, trabajo multiusuario ni integración de validaciones.
