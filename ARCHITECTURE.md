# Arquitectura propuesta

Esta arquitectura es una propuesta de límites y responsabilidades, no una selección de tecnologías ni una autorización para implementar. No se fijan framework, base de datos, proveedor de identidad, protocolo de tiempo real ni integraciones.

## Límites lógicos

- **Experiencia web:** árbol y mapa, navegación entre proyectos, filtros, selección y panel de detalle. La interfaz debe ofrecer una alternativa textual a las relaciones gráficas y cumplir el objetivo de teclado y foco de PRODUCT.md.
- **Dominio de planificación:** proyectos, ramas de planificación, tareas, estados, dependencias, decisiones y evidencia. Las definiciones concretas quedan pendientes de las decisiones de producto.
- **Actividad de agentes:** identidad declarada del agente y modelo, asignaciones y eventos de actividad. No se asume una integración o proveedor.
- **Evidencia:** referencias asociadas a decisiones o tareas. El producto no debe afirmar que una evidencia demuestra algo hasta definir el vínculo y la fuente.
- **Actualización:** indicadores de actividad desacoplados de la lectura principal. El mecanismo y las garantías de consistencia esperan la decisión sobre fuentes y concurrencia.

## Decisiones técnicas

- Mantener separada la presentación del dominio para que árbol y mapa puedan mostrar la misma fuente de verdad.
- Tratar evidencia y actividad como conceptos distintos: evidencia respalda una afirmación; actividad registra un cambio o evento.
- Identificar explícitamente el origen y el momento de cada dato de estado cuando el modelo de producto lo permita.
- Diseñar para colapsar, filtrar y enfocar ramas; cientos de tareas son un supuesto por validar y pueden requerir virtualización.
- No decidir persistencia, autenticación, autorización, APIs, sincronización, despliegue o estrategia de pruebas hasta acordar requisitos y stack.

## Referencias

- Diseños/documentos Paper mencionados: **C · Mapa** y **Roadmap**; sus enlaces confirmados no están disponibles en el checkout y quedan pendientes de añadir.
- Exploración anterior: `design/historico/exploracion-visual.html` (A · Instrumento / B · Lienzo, datos sintéticos).
- Notas históricas: `design/historico/decisiones-y-dudas.md`.

## Contratos conceptuales

La propuesta mínima de entidades y relaciones está en `MODEL-CONTRACTS.md`. No define tablas, tipos de almacenamiento, APIs ni persistencia. Las decisiones de producto allí marcadas como bloqueantes deben confirmarse antes de convertir estos contratos en un modelo implementable.
