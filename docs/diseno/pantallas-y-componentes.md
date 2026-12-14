# Pantallas, componentes y estados

Fuente: extracción de la referencia de diseño local (`design/historico/exploracion-visual.html` y `design/historico/decisiones-y-dudas.md`). Los datos mostrados en la referencia son sintéticos; este documento registra estructura de UI, no contenido de producto.

## Pantallas

### 1. Vista de roadmap — Propuesta A (Instrumento)

- Objetivo: entender estructura y estado con densidad alta.
- Layout: barra superior + árbol de ramas/tareas + panel inspector lateral.
- Lectura principal: jerarquía (ramas y subramas) con detalle contextual en inspector.

### 2. Vista de roadmap — Propuesta B (Lienzo)

- Objetivo: ver flujo y bloqueos por estado.
- Layout: barra superior + carriles por tipo de rama y columnas por estado + panel inspector.
- Lectura principal: tarjetas en tablero y conexiones de dependencia.

## Componentes

### Navegación y contexto

- Barra superior: marca, selector de proyecto, indicador de actividad global.
- Selector de proyecto: lista con estado por proyecto (activo, con bloqueo, sin agentes).
- Conmutador de propuesta: alterna entre Instrumento y Lienzo.

### Estructura del roadmap

- Árbol de ramas/tareas (A): filas colapsables con jerarquía, tipo de rama y estado.
- Carril/columna (B): agrupación por tipo de rama y estado.
- Tarjeta de tarea/rama (B): resumen compacto con estado y acceso al inspector.
- Conectores de dependencia: ortogonales (A) y curvos (B); bloqueo en trazo discontinuo.

### Inspección y evidencia

- Inspector lateral: muestra detalle del elemento seleccionado.
- Pestañas de tarea: resumen, criterios, dependencias, decisiones, evidencias, actividad.
- Pestañas de rama: resumen (composición/estadísticas), dependencias externas, actividad agregada.
- Lista de dependencias: requiere/desbloquea con salto a la tarea relacionada.

### Controles de exploración

- Búsqueda por título (atajo de teclado).
- Filtro por tipo de rama.
- Densidad compacta/cómoda.
- Colapsar/expandir todo.
- Enfoque de rama/linaje (resalta contexto directo y atenúa el resto).

### Indicadores

- Estado de tarea/rama: icono + etiqueta + color.
- Tipo de rama: marca geométrica + etiqueta, con valores principal, secundaria, experimental y descartada.
- Actividad en vivo: punto pulsante, tiempo relativo y etiqueta “en vivo” solo con eventos o agentes reales.

## Estados

### Estados de tarea/rama

- Pendiente: sin inicio; indicador vacío.
- Trabajando: en ejecución; indicador con pulso.
- En revisión: esperando validación; indicador de media luna.
- Bloqueado: detenido por dependencia o condición; indicador de barra.
- Completado: finalizado; indicador de check.
- Descartado: no se continúa; se conserva atenuado/tachado, visible por filtro.

### Estados de tipo de rama

- Principal.
- Secundaria.
- Experimental.
- Descartada.

### Estados de interfaz

- Seleccionado: fila/tarjeta activa con foco visible.
- Enfocado: linaje/dependencias directas resaltadas; resto atenuado.
- Colapsado/expandido: controla visibilidad de hijos en árbol.
- Densidad: compacta o cómoda.
- Filtro activo/inactivo: por tipo de rama o búsqueda.
- Panel inspector: contenido según entidad seleccionada (tarea o rama) y pestaña activa.

### Estados de datos (a contemplar en implementación)

- Cargando.
- Vacío.
- Error.
- Listo.

## Notas

- Las dependencias deben ser legibles también sin el grafo (listado en inspector).
- Las descartadas se conservan por trazabilidad; no se eliminan por defecto.
- Las dudas de producto y escala permanecen abiertas en `design/historico/decisiones-y-dudas.md`.

## Regla de adaptación para tareas de UI

Doop es una guía visual y de interacción, no un límite de funcionalidad. Si una pantalla o componente existente no aparece en Doop, se conserva su comportamiento y se adapta al estilo visual documentado aquí, usando el tema y sus tokens. La ausencia de un elemento en Doop no justifica eliminarlo ni ocultar sus acciones. Esta regla aplica a las tareas 043–049 y a las tareas UI posteriores.
