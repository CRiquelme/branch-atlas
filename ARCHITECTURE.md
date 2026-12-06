# Arquitectura de BranchAtlas

Estado: **stack aprobado para el MVP; el Incremento 01 está autorizado e implementa los flujos de `ROADMAP.md`**. Los contratos de dominio están en `MODEL-CONTRACTS.md`; las decisiones de producto y pendientes, en `PRODUCT.md`.

## Stack acordado

- Cliente: React, TypeScript y Vite.
- Interfaz: shadcn/ui y Tailwind CSS.
- Servidor: Node.js y Fastify.
- Persistencia: una base SQLite central gestionada por Fastify, con Drizzle ORM, `better-sqlite3` y migraciones versionadas.
- Validación de datos: Zod.
- Verificación: Vitest y Playwright.
- Vista Mapa futura: React Flow.
- Comunicación: API REST y Server-Sent Events (SSE) cuando corresponda al requisito.

El Incremento 01 usa un monorepo sencillo con `apps/web`, `apps/api` y `packages/shared`. El API valida las entradas con esquemas Zod compartidos y almacena los registros en SQLite. Las migraciones se generan con Drizzle Kit y se aplican al iniciar el API. La selección no decide despliegue, proveedor de identidad ni formato detallado de exportaciones.

## Exportaciones futuras

Cada proyecto podrá exportarse a un archivo versionable independiente. La exportación representa una instantánea del proyecto y no sustituye la base SQLite central. Su contrato futuro tendrá una interfaz conceptual `exportProject(projectId, formatVersion) -> ProjectExport` y `importProject(file) -> ProjectImportResult`. Estos nombres describen el límite esperado, no funciones ni tipos implementados. El formato, compatibilidad entre versiones, estrategia de importación y tratamiento de conflictos quedan pendientes de decisión.

## Límites y principios

- La experiencia del MVP toma **C · Árbol** como referencia principal de Paper. La vista Mapa con React Flow es futura.
- Presentación y dominio permanecen separados; árbol y mapa deben poder representar la misma fuente de verdad.
- El dominio cubre proyectos, ramas jerárquicas, tareas, dependencias acíclicas, agentes, asignaciones, decisiones, evidencias y eventos según `MODEL-CONTRACTS.md`.
- Evidencia y actividad son conceptos distintos: la evidencia respalda una afirmación; el evento registra una acción ocurrida.
- Los agentes actúan dentro de permisos asignados. Las operaciones de alto riesgo requieren aprobación humana.
- Los detalles de seguridad, privacidad, identidad, permisos concretos, concurrencia y sincronización siguen pendientes; no inferirlos del stack.
- La jerarquía debe poder colapsarse, filtrarse y enfocarse. Cientos de tareas es un supuesto por validar, no un requisito de rendimiento acordado.
- La interfaz debe ofrecer representación textual accesible de las relaciones, además de la presentación gráfica.

## Referencias de diseño

- Archivo Paper que contiene la referencia principal del MVP, **C · Árbol**: https://app.paper.design/file/01M93WBSGFDYNQM52QAR0V8BNC
- Referencia futura — **C · Mapa**: https://app.paper.design/file/01M93WBSGFDYNQM52QAR0V8BNC/p-4-1
- La exploración local `design/historico/` y las notas históricas se conservan como material histórico, no como especificación vigente.
