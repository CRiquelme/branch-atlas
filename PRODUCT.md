# BranchAtlas — especificación de producto

## Plataforma y estado

- Plataforma prevista: web, priorizando escritorio; adaptación móvil por definir.
- Etapa actual: Incremento 01 aprobado; implementar el flujo de proyectos, ramas, tareas, estados y persistencia descrito en `ROADMAP.md`.
- Stack acordado: `ARCHITECTURE.md`.
- Contratos acordados para el MVP: `MODEL-CONTRACTS.md`.
- Licencia: Apache-2.0, en `LICENSE`.
- Metodología de trabajo: pstack instalado por proyecto en `.agents/skills/`.

## Usuarios y propósito

Desarrolladores, tech leads y responsables de producto que coordinan trabajo de software con agentes de IA. Necesitan entender qué ocurre, qué depende de qué y dónde intervenir.

BranchAtlas permite planificar, visualizar y supervisar proyectos de software junto con agentes de IA. El resultado buscado es que una persona entienda el estado del proyecto con rapidez y actúe sobre la tarea adecuada sin reconstruir el contexto manualmente.

## Alcance confirmado en el brief de origen

- Vista jerárquica interactiva de ramas y tareas; **C · Árbol** es la referencia principal del MVP.
- Los seis estados del Incremento 01 son pendiente, trabajando, bloqueado, en revisión, completado y descartado. La API restringe el valor a esta taxonomía; reglas de transición adicionales quedan pendientes.
- Identificación de agentes, modelos y tareas asignadas.
- Panel de detalle con decisiones, evidencias y actividad reciente.
- Navegación entre proyectos.
- Indicadores discretos de actividad en tiempo real.
- Dependencias visibles y legibles en texto.
- Escritorio prioritario; interacción móvil pendiente.

## Principios vigentes

1. El estado se comunica con color, forma e idioma; no depende únicamente del color.
2. La jerarquía debe tolerar crecimiento; colapsar, filtrar y enfocar son capacidades de primera clase.
3. La actividad informa sin dominar la lectura del estado.
4. Las dependencias son relaciones visibles y también legibles en texto.
5. Las afirmaciones del tablero deben poder enlazarse con evidencia.
6. Objetivo de accesibilidad: WCAG 2.2 AA, con teclado y foco visible en las vistas principales.
7. Los agentes operan dentro de los permisos asignados; operaciones de alto riesgo requieren aprobación humana.
8. Cerrar una rama no elimina automáticamente sus tareas incompletas.

## Decisiones del MVP

El MVP permite crear proyectos, ramas y tareas, cambiar estados de tareas y visualizar los datos persistidos en C · Árbol. Fastify administra una base SQLite central usando Drizzle ORM y migraciones versionadas. Las exportaciones versionables por proyecto quedan para una etapa posterior y no forman parte del MVP inicial. Los contratos del dominio están en `MODEL-CONTRACTS.md`; el stack, límites arquitectónicos y referencias están en `ARCHITECTURE.md`.

## Pendientes antes de implementar comportamiento dependiente

- Definir los estados y transiciones exactos de tareas y ramas, incluidos los efectos del cierre de rama más allá de conservar tareas incompletas.
- Precisar qué acciones se consideran de alto riesgo y cómo se aplica la aprobación humana.
- Concretar permisos, identidad de agentes y usuarios, privacidad y eventual colaboración multiusuario.
- Acordar concurrencia, sincronización y garantías de eventos/SSE.
- Definir el formato, las versiones y el proceso de importación de exportaciones por proyecto.
- Especificar formatos y tratamiento de evidencia, así como retención/edición de eventos.
- Validar escala, interacción móvil, métricas y protocolo de evaluación con usuarios.
- Confirmar la ubicación exacta de C · Árbol dentro del archivo Paper si se requiere un enlace directo a la página; el enlace al archivo está en `ARCHITECTURE.md`.

## Hipótesis heredadas

- «Rama» es una unidad de planificación, no necesariamente una rama Git.
- Las tareas y ramas descartadas se conservan para trazabilidad.
- Las pantallas oscuras de la exploración anterior son una dirección visual, no una decisión de marca.

## Evidencia y límites

No hay datos reales, capturas de producción ni evidencia de uso. Los ejemplos de la exploración HTML son sintéticos; no representan usuarios, modelos recomendados ni integraciones existentes. La exploración anterior se conserva en `design/historico/` y no sustituye la referencia vigente de Paper.
