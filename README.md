# BranchAtlas

BranchAtlas es un producto web para planificar y supervisar proyectos de software coordinados con agentes de IA. El objetivo es que una persona entienda el estado, las dependencias y la evidencia del trabajo con rapidez.

## Alcance de esta etapa

Este repositorio contiene la preparación y documentación de BranchAtlas. El MVP acordado permite crear proyectos, ramas y tareas, cambiar estados y ver el resultado persistido en **C · Árbol**. La implementación aún no ha comenzado.

## Documentos

- [PRODUCT.md](PRODUCT.md): decisiones vigentes, alcance y cuestiones abiertas.
- [ARCHITECTURE.md](ARCHITECTURE.md): stack seleccionado, límites y referencias visuales.
- [ROADMAP.md](ROADMAP.md): fases y condiciones para empezar a implementar.
- [MODEL-CONTRACTS.md](MODEL-CONTRACTS.md): contratos conceptuales propuestos para el MVP; no constituyen un esquema implementable.
- [LICENSE](LICENSE): licencia Apache-2.0.
- [AGENTS.md](AGENTS.md): límites de trabajo para agentes y pstack.
- `design/historico/`: exploración visual y notas anteriores, conservadas como referencia.

## Diseños

La referencia principal del MVP es **C · Árbol**. El archivo Paper y la página **C · Mapa** están enlazados en `ARCHITECTURE.md`; C · Mapa queda como referencia para la vista futura. El material local histórico conserva una exploración anterior con A · Instrumento y B · Lienzo; no debe tratarse como especificación vigente.

## Inicio

1. Lee `PRODUCT.md`, `MODEL-CONTRACTS.md` y `ARCHITECTURE.md` como fuentes vigentes de decisiones.
2. Define criterios de aceptación y verificaciones del primer incremento, y resuelve los pendientes que afecten ese alcance.
3. Sigue `ROADMAP.md` para el primer incremento. No implementes funciones de exportación hasta que se definan y autoricen por separado.

La publicación inicial contiene solo documentación y decisiones. La licencia y las condiciones de publicación están en `LICENSE` y `ROADMAP.md`.
