# Roadmap Vivo — exploración visual 01

## Contexto y entrega

- **Paper no estaba disponible** en este entorno (host Windows, sin app ni MCP de Paper). La exploración se entrega como **comp HTML estático** que se abre en el navegador y se puede mostrar en local.
- Archivo: `design/exploracion-visual.html`. Ábrelo directamente con doble clic o `file:///…`.
- El comp contiene **dos propuestas conmutables**: **A · Instrumento** (árbol denso + inspector) y **B · Lienzo** (carriles por estado + dependencias).
- Todos los datos son **sintéticos** y están etiquetados como tales. Las acciones (abrir agente, cambiar proyecto, zoom) son de demostración: no hay backend, persistencia ni tiempo real.
- La verdad de producto vive en `PRODUCT.md`; este documento registra las decisiones de la exploración y las dudas abiertas.

## Decisiones tomadas

### 1. Dos direcciones, no una

Se exploran dos lecturas del mismo estado en lugar de refinar una sola:

- **A · Instrumento**: jerarquía y densidad. El árbol conserva ramas y subramas; el inspector concentra detalle, decisiones y evidencias. Optimiza “entender la estructura y el estado en segundos”.
- **B · Lienzo**: estado y flujo. Carriles por tipo de rama y columnas por estado; las tarjetas se leen como un tablero. Optimiza “ver qué está bloqueado y qué se está moviendo”.

La comparación es deliberada: son hipótesis de producto distintas, no dos temas del mismo layout.

### 2. Lenguaje visual

- Base oscura de instrumento (canvas casi negro, superficies escalonadas) con acento cian; el color no es decorativo: separa superficies y marca foco.
- **Seis estados** con color + forma + etiqueta: pendiente (círculo vacío), trabajando (punto con pulso), bloqueado (barra), en revisión (media luna), completado (check), descartado (círculo discontinuo y tachado).
- **Cuatro tipos de rama** con marca geométrica propia: principal (cuadrado), secundaria (rombo), experimental (diamante), descartada (círculo discontinuo).
- La forma sobrevive a daltonismo y a capturas en gris; el texto evita depender solo del color.

### 3. Las descartadas se conservan

Las ramas y tareas descartadas **no se borran ni se ocultan por defecto**: se atenúan, se tachan y usan trazos discontinuos. Se pueden filtrar. Decisión alineada con trazabilidad: el roadmap también explica lo que se decidió no hacer.

### 4. Dependencias como relaciones

- En **A**, las dependencias se dibujan en un canal a la derecha del árbol (conectores ortogonales), con punto de origen y flecha de destino; las que llevan a una tarea bloqueada son discontinuas y rojas. “Enfocar rama” resalta el linaje y las dependencias directas y atenúa el resto.
- En **B**, los conectores curvos unen tarjetas; el rojo discontinuo indica bloqueo. El inspector lista **Requiere** y **Desbloquea** para tareas, y dependencias externas para ramas.
- Las dependencias también se pueden leer sin depender del dibujo: el inspector las enumera y permite saltar a la tarea relacionada.

### 5. El inspector es la superficie de evidencia

- Una tarea tiene seis pestañas: resumen, criterios, dependencias, decisiones, evidencias y actividad.
- Una rama tiene tres: resumen (con composición y estadísticas), dependencias externas y actividad agregada.
- La selección persiste al cambiar de pestaña; los saltos desde el inspector cambian la selección y vuelven a resumen.
- El panel responde a “¿qué pasa, por qué, quién lo decidió y qué lo demuestra?” sin sacar al usuario del roadmap.

### 6. Actividad en tiempo real discreta

- Punto pulsante + tiempo relativo (“hace 12 s”) + etiqueta “en vivo” solo cuando aplica.
- La actividad no compite con el estado: el estado manda; la actividad explica el movimiento.
- En A y B el indicador global (“3 agentes activos”) es un resumen, no una notificación.

### 7. Densidad, colapso y foco como ciudadanos de primera

- Densidad compacta/cómoda, colapsar/expandir todo, filtros por tipo de rama y búsqueda por título.
- En A, el árbol conserva la jerarquía al crecer; en B, los carriles hacen visible la distribución por estado.
- El foco/linaje es la respuesta a “no quiero perder el contexto al inspeccionar una tarea”.

### 8. Navegación multi-proyecto

- Selector en la barra superior + lista lateral con estado por proyecto (activo / con bloqueo / sin agentes).
- En este comp el cambio de proyecto es **demostrativo**: actualiza la etiqueta y da feedback, pero no sustituye el dataset.

### 9. Teclado y accesibilidad

- `⌘K` / `Ctrl+K` busca; `⌥F` enfoca la rama; `Enter`/`Espacio` selecciona filas y tarjetas; `Esc` cierra menús.
- Foco visible en filas, tarjetas, chips, pestañas, botones y elementos de composición.
- Objetivo WCAG 2.2 AA: estado con icono + etiqueta, contraste alto en texto principal, roles `tablist`/`tab` y `aria-expanded` en menús. **Pendiente** auditoría de contraste con herramienta.

### 10. Datos sintéticos, sin código de producto

- El comp no implementa la app: no hay framework, estado persistente, API ni autenticación. Es una pieza de exploración visual para conversar, no una base de producción.
- Los textos, agentes, modelos, PRs y logs son inventados; los modelos citados son ejemplos, no una recomendación.

## Dudas abiertas

### Producto y modelo mental

1. ¿“Rama” es una rama de git, una unidad de planificación, o ambas? `PRODUCT.md` asume lo segundo; conviene confirmarlo antes de fijar la metáfora.
2. ¿Un agente puede tener más de una tarea activa? ¿Cómo se representan subagentes o agentes que colaboran en la misma tarea?
3. ¿Las dependencias se modelan a nivel de tarea, de rama o de ambas? ¿Hay tipos (bloquea, informa, duplica, reemplaza) o solo “requiere”?
4. ¿Qué significa “completar una rama”? ¿Se archiva, se cierra o permanece visible? ¿Cómo se conserva la trazabilidad de una rama descartada con tareas a medias?
5. ¿Quién aprueba una decisión o un cambio de estado? ¿Hay aprobación humana explícita o el agente puede mover tareas por su cuenta?

### Escala y operación

6. ¿Cuántas tareas y ramas debe soportar sin colapsar? El comp está pensado para decenas; cientos exigen virtualización, agrupación y reglas de colapso por defecto.
7. ¿Qué se colapsa automáticamente al abrir un proyecto: ramas descartadas, completadas, o todo lo que no esté activo?
8. ¿Cómo se resuelven cambios en vivo y conflictos entre usuarios/agentes? ¿Hay presencia, bloqueo de edición o merge de actividad?
9. ¿Multi-proyecto implica permisos, notificaciones y ordenación? Esta exploración no define roles ni compartición.

### Datos y evidencias

10. ¿Qué tipos de evidencia se admiten (PR, test, log, captura, vídeo, enlace) y cómo se vinculan: automático desde el agente, manual, o ambos?
11. ¿Qué privacidad y retención aplican a logs y capturas? ¿Se muestran completos o redactados?
12. ¿La actividad debe ser un feed global, por proyecto o por tarea? En el comp se muestran las tres escalas, pero no se ha validado la jerarquía.

### Interfaz y adaptación

13. ¿Qué se prioriza en móvil? La propuesta actual oculta el inspector por debajo de 720 px; una alternativa sería inspector como hoja inferior o pantalla dedicada.
14. ¿Se necesita tema claro? El comp solo explora oscuro; el sistema de tokens está preparado, pero no hay una versión clara validada.
15. ¿B debe conservar el zoom real o basta con el zoom de demostración? En este comp el zoom solo actualiza la etiqueta.
16. ¿La densidad compacta es la adecuada por defecto para sesiones largas, o conviene arrancar en cómoda?

### Proceso

17. ¿Paper sigue siendo el destino final? Si aparece un Mac disponible, ¿se reconstruye esta misma exploración en Paper o el comp HTML ya es suficiente para decidir?
18. ¿Qué métricas de éxito usaremos en una prueba? Sugerencia: tiempo hasta encontrar una tarea bloqueada, tiempo hasta localizar la decisión que la desbloquea, y preferencia A vs B tras una tarea real.

## Próximos pasos sugeridos

1. Probar el comp con 3–5 personas del perfil objetivo usando una tarea concreta: “encuentra qué bloquea el checkout y por qué”.
2. Medir tiempo y errores en A y B; observar si el árbol o los carriles explican mejor el estado.
3. Validar las dudas 1–4 con producto antes de convertir la exploración en especificación.
4. Auditar contraste y foco con teclado; ajustar tokens si no se alcanza AA.
5. Decidir si la siguiente ronda es un prototipo navegable (con datos reales de un proyecto) o una reconstrucción en Paper.
