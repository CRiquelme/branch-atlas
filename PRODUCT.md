# BranchAtlas — especificación de producto

## Plataforma y estado

- Plataforma prevista: web, con prioridad de escritorio y adaptación móvil por definir.
- Stack: greenfield; todavía no decidido.
- Etapa actual: preparación de producto. No autoriza implementar funcionalidades.

## Usuarios y propósito

Desarrolladores, tech leads y responsables de producto que coordinan trabajo de software con agentes de IA. En sesiones largas frente a un monitor alternan entre planificar, revisar y desbloquear tareas. Necesitan saber qué ocurre, qué depende de qué y dónde intervenir.

BranchAtlas permite planificar, visualizar y supervisar proyectos de software junto con agentes de IA. El resultado buscado es que una persona entienda el estado real del proyecto en segundos y actúe sobre la tarea adecuada sin reconstruir el contexto manualmente.

## Posicionamiento

El roadmap es un estado vivo del trabajo. Ramas de planificación, tareas, agentes y evidencia se presentan en una representación común. La jerarquía y la actividad de los agentes deben poder leerse juntas.

## Alcance confirmado en el brief de origen

- Árbol interactivo con ramas principales, secundarias, experimentales y descartadas.
- Estados de tarea: pendiente, trabajando, bloqueado, en revisión, completado y descartado.
- Identificación de agentes activos, modelos y tareas asignadas.
- Panel de detalle con decisiones, evidencias y actividad reciente.
- Navegación entre proyectos.
- Indicadores discretos de actividad en tiempo real.
- Dependencias representadas como relaciones.
- Escritorio prioritario; adaptación móvil contemplada, sin interacción móvil aprobada.

## Principios que se conservan

1. El estado se comunica con color, forma e idioma; no depende únicamente del color.
2. La jerarquía debe tolerar crecimiento; colapsar, filtrar y enfocar son capacidades de primera clase.
3. La actividad informa sin dominar la lectura del estado.
4. Las dependencias son relaciones visibles y también legibles en texto.
5. Las afirmaciones del tablero deben poder enlazarse con evidencia.
6. Objetivo de accesibilidad: WCAG 2.2 AA, con teclado y foco visible en las vistas principales.

## Hipótesis heredadas, aún no aprobadas

- «Rama» significa una unidad de planificación y no necesariamente una rama Git.
- Las tareas y ramas descartadas se conservan para trazabilidad.
- Cada agente tiene como máximo una tarea activa; varios agentes pueden trabajar en paralelo.
- El producto podría ser multiusuario; permisos y compartición no están definidos.
- Las pantallas oscuras de la exploración visual son una dirección, no una decisión de marca.

## Referencias de diseño

El nombre anterior «Roadmap Vivo» queda reemplazado por **BranchAtlas**. Las decisiones originales que no contradicen el brief se conservan como principios o hipótesis, según su nivel de aprobación. La exploración A/B no selecciona una interfaz. Se mencionaron **C · Mapa** y el archivo **Roadmap** en Paper, pero no se encontró ningún enlace confirmado en este checkout ni se dispone aquí del contenido de Paper. Añadir sus URL cuando se faciliten; no usar la exploración histórica como sustituto.

## Decisiones bloqueantes para modelo de datos y MVP

- **Significado de rama y ciclo de vida:** unidad de planificación, rama Git o ambas; relación entre ellas; efecto de completar o descartar una rama sobre tareas abiertas.
- **Dependencias:** qué tipos de entidad se pueden relacionar y si una dependencia bloquea; comportamiento ante ciclos.
- **Asignación de trabajo:** si una tarea admite varios agentes y si un agente puede tener varias tareas activas.
- **Autoridad y estados:** qué actores pueden cambiar estados o registrar decisiones, y cuáles de esos cambios requieren aprobación humana.
- **Alcance del MVP y referencia visual:** confirmar que la primera entrega se centra en el árbol/mapa de proyecto y escoger si C · Mapa será su referencia. Falta su enlace confirmado.
- **Stack inicial:** seleccionar tecnologías antes de construir el MVP; no es un bloqueo para acordar los contratos conceptuales.

El resto de cuestiones de escala, privacidad, sincronización, evidencias, permisos multiusuario, móvil, tema y métricas permanece como pendiente de producto o técnico, pero no impide proponer los contratos mínimos. Consultar `MODEL-CONTRACTS.md`; es una propuesta de revisión, no un esquema aprobado.

## Evidencia y límites

No hay datos reales, capturas de producción ni evidencia de uso. Los ejemplos de la exploración HTML son sintéticos; no representan usuarios, modelos recomendados ni integraciones existentes. La exploración registra propuestas visuales anteriores y no es una base de producción.
