# Roadmap

## Fase 0 — Preparación del repositorio

- Alcance: especificación revisada, contratos de dominio, arquitectura, hoja de ruta, reglas para agentes, Git y exclusiones.
- Aceptación: fuentes de decisiones identificadas; material original conservado; no hay secretos ni artefactos locales incluidos; licencia Apache-2.0 incluida; repositorio público preparado.
- Estado: preparación documental completada. La publicación se registra al terminar el push y su verificación.

## Fase 1 — Cierre de alcance del primer incremento

- Convertir los pendientes de `PRODUCT.md` que afecten a la primera unidad funcional en decisiones o límites explícitos.
- Revisar C · Árbol en Paper como referencia principal; acordar criterios observables para la primera vista y sus interacciones.
- Definir criterios de aceptación y verificaciones para el incremento, incluida accesibilidad.
- Aceptación: alcance pequeño y verificable, decisiones necesarias documentadas y sin contradicciones con `MODEL-CONTRACTS.md` y `ARCHITECTURE.md`.

## Primer incremento — MVP funcional (no iniciado)

- **Entregables:** crear proyectos; crear ramas jerárquicas; crear tareas; cambiar estados de tareas; mostrar en C · Árbol el estado recuperado de la persistencia.
- **Persistencia:** Nitro escribe y lee desde una base SQLite central. Las exportaciones versionables por proyecto no pertenecen a este incremento.
- **Dependencias:** confirmar taxonomía y transiciones de estados; precisar campos mínimos de proyecto, rama y tarea; revisar la referencia C · Árbol en Paper; definir verificaciones de accesibilidad para teclado, foco, etiquetas de estado y lectura textual de la jerarquía.
- **Criterios de aceptación:** una persona puede crear un proyecto y dentro de él una rama y una tarea; puede cambiar el estado de la tarea entre los estados acordados; al recargar, C · Árbol muestra los datos guardados; ramas y tareas aparecen bajo el proyecto correcto; las acciones principales funcionan con teclado y cada estado se distingue sin depender solo del color.
- **Verificaciones:** pruebas de los flujos de creación y cambio de estado; prueba de persistencia tras reiniciar el proceso del servidor; verificación de accesibilidad automatizada y revisión manual con teclado; comprobación de que la vista muestra el mismo contenido que devuelve la lectura persistida.
- **Límites:** no implementar importación ni exportación; no añadir sincronización en tiempo real, colaboración multiusuario, identidad de agentes, permisos ni vista Mapa sin decisiones y autorización adicionales.
- **Autorización:** esta definición no autoriza iniciar la implementación.

## Publicación

Repositorio previsto: `CRiquelme/branch-atlas`, público. Licencia: Apache-2.0. Publicar `main` no incluye releases ni despliegues.

La publicación inicial incluye la rama `main`, la documentación vigente y la licencia Apache-2.0. No incluye releases ni despliegues. Esta preparación no autoriza implementar funcionalidades.
