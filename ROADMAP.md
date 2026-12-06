# Roadmap

## Fase 0 — Preparación del repositorio

- Alcance: especificación revisada, contratos de dominio, arquitectura, hoja de ruta, reglas para agentes, Git y exclusiones.
- Aceptación: fuentes de decisiones identificadas; material original conservado; no hay secretos ni artefactos locales incluidos; licencia Apache-2.0 incluida; repositorio público preparado.
- Estado: preparación documental completada. La publicación se registra al terminar el push y su verificación.

## Fase 1 — Cierre de alcance del primer incremento (completada)

- Aprobación expresa recibida para implementar el flujo funcional del Incremento 01.
- Se revisó C · Árbol en Paper como referencia principal; la vista MVP inicia sin datos sintéticos y muestra la jerarquía real persistida.
- Se fijaron criterios observables de creación, jerarquía, persistencia, cambios de estado, teclado y lectura de estados sin depender solo del color.
- Aceptación: alcance pequeño y verificable, criterios observables documentados y stack/modelo coherentes entre `PRODUCT.md`, `MODEL-CONTRACTS.md` y `ARCHITECTURE.md`.

## Primer incremento — MVP funcional (completado)

- **Entregables:** crear proyectos; crear ramas jerárquicas; crear tareas; cambiar estados de tareas; mostrar en C · Árbol el estado recuperado de la persistencia.
- **Persistencia:** Fastify escribe y lee desde una base SQLite central usando Drizzle y migraciones reproducibles. Las exportaciones versionables por proyecto no pertenecen a este incremento.
- **Decisiones:** proyecto requiere nombre y acepta descripción; rama requiere nombre y admite rama padre; tarea requiere título, acepta descripción y comienza pendiente. Los seis estados están fijados; cualquier estado válido puede cambiarse a otro, sin reglas adicionales. Paper se revisó. Persisten los controles de accesibilidad como criterio de verificación.
- **Criterios de aceptación:** una persona puede crear un proyecto y dentro de él una rama y una tarea; puede cambiar el estado de la tarea entre los estados acordados; al recargar, C · Árbol muestra los datos guardados; ramas y tareas aparecen bajo el proyecto correcto; las acciones principales funcionan con teclado y cada estado se distingue sin depender solo del color.
- **Implementado:** monorepo pnpm; contratos Zod compartidos; API REST Fastify; tablas SQLite y migración inicial Drizzle; interfaz React responsive para proyectos, ramas, subramas y tareas; seis estados seleccionables y persistencia.
- **Verificaciones completadas:** `pnpm lint`, `pnpm build`, `pnpm typecheck` y `pnpm test` pasan. Vitest ejecuta 11 pruebas unitarias (4 contratos compartidos, 6 pruebas API y 1 de interfaz). La prueba Playwright completa creación de proyecto, rama y subrama, tarea, cambio de estado y recarga; también usa teclado para acciones, comprueba el cierre/restauración de foco del diálogo y ejecuta axe en el estado vacío, diálogo y vista con datos. Una prueba API detiene e inicia dos procesos consecutivos contra el mismo archivo SQLite y verifica que los datos permanecen.
- **Límites:** no implementar importación ni exportación; no añadir sincronización en tiempo real, colaboración multiusuario, identidad de agentes, permisos ni vista Mapa sin decisiones y autorización adicionales.
- **Autorización y pstack:** aprobado expresamente para implementación. Se verificaron 59 skills instaladas por proyecto, con `SKILL.md` y hashes registrados; el catálogo de esta sesión no las expone. La guía de descubrimiento de Codex indica que skills añadidas después del escaneo requieren abrir un workspace nuevo o reiniciar. No se interrumpió esta ejecución para reiniciar; pstack no se usó ni se afirmó usar. Se aplicó el flujo equivalente de planificación, implementación, pruebas y revisión, sin reinstalar skills ni cambiar configuración global.
- **Revisión:** revisión independiente de solo lectura realizada con GPT-6.1-sol; sus hallazgos se corrigieron antes de cerrar el incremento.

## Publicación

Repositorio previsto: `CRiquelme/branch-atlas`, público. Licencia: Apache-2.0. Publicar `main` no incluye releases ni despliegues.

La publicación inicial incluye la rama `main`, la documentación vigente y la licencia Apache-2.0. No incluye releases ni despliegues.
