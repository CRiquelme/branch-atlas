# 002 - Arquitectura del frontend

## Decisión

El frontend usa React con estado local de componente para la interacción. TanStack Query v5 administra el estado remoto mediante un `QueryClientProvider`; no se introduce Zustand ni un store global. Los esquemas Zod de `packages/shared` son la fuente de verdad para los tipos de dominio, que se reexportan desde `apps/web/src/types/index.ts`. Los textos de UI viven en `apps/web/src/i18n/es.ts`.

Los componentes reutilizables de UI se ubican en `apps/web/src/components/ui` y las features consumen esos componentes. Los hooks de feature encapsulan las llamadas de API y el estado de servidor.

## Consecuencias

ESLint valida centralización de tipos y textos, límites de imports, estructura de componentes y complejidad. El inventario temporal de excepciones de tamaño se retiró al completar el bloque 4; las reglas globales aplican sin excepciones.
