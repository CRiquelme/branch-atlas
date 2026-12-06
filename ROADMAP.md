# Roadmap de preparación

## Fase 0 — Preparación del repositorio

- Alcance: especificación revisada, arquitectura lógica, hoja de ruta, reglas para agentes, Git y exclusiones.
- Dependencias: revisión del contenido existente y comprobación de pstack.
- Aceptación: archivos identificados y revisados; no hay secretos ni artefactos locales preparados; nombre remoto comprobado; licencia aún no declarada.

## Fase 1 — Cierre de producto y diseño

- Resolver las decisiones bloqueantes enumeradas en `PRODUCT.md`: semántica y ciclo de vida de rama, dependencias, asignación de agentes y autoridad sobre estados.
- Obtener el enlace confirmado de **C · Mapa** y del archivo **Roadmap** en Paper; revisar C · Mapa y confirmar si será la referencia del MVP.
- Definir usuarios de prueba, tareas de evaluación y métricas para estado, bloqueos y evidencia.
- Aceptación: decisiones registradas en `PRODUCT.md`, diseño de referencia accesible y alcance inicial aprobado.

## Fase 2 — Decisiones técnicas

- Seleccionar stack y arquitectura de despliegue a partir del alcance acordado.
- Acordar fuentes de estado, seguridad y privacidad, sincronización y límites de evidencia.
- Acordar licencia antes de publicar el repositorio.
- Aceptación: decisiones técnicas trazables a requisitos; variables de entorno solo cuando exista una necesidad real.

## Fase 3 — Desarrollo inicial (todavía no autorizado)

- Descomponer el alcance acordado en unidades verificables antes de implementar.
- Definir criterios de aceptación y estrategia de verificación por unidad.
- Aceptación: cada unidad se puede revisar contra producto, accesibilidad y evidencia; no se inicia hasta cerrar las decisiones de producto bloqueantes y seleccionar el stack.

La propuesta de contratos en `MODEL-CONTRACTS.md` puede revisarse durante la Fase 1; no constituye aprobación del modelo ni autorización para implementar.

## Publicación

Crear el repositorio público y hacer push requiere resolver antes la licencia y confirmar que la revisión de privacidad y contenido del primer commit sigue vigente. No se crea el remoto ni se publica en esta preparación.
