# BranchAtlas

BranchAtlas es una propuesta de producto web para planificar y supervisar proyectos de software coordinados con agentes de IA. El objetivo es que una persona entienda el estado, las dependencias y la evidencia del trabajo con rapidez.

## Alcance de esta etapa

Este repositorio prepara el producto y sus decisiones. Todavía no contiene componentes, endpoints, persistencia ni esquemas de datos. La tecnología de implementación y la licencia siguen pendientes.

## Documentos

- [PRODUCT.md](PRODUCT.md): decisiones vigentes, alcance y cuestiones abiertas.
- [ARCHITECTURE.md](ARCHITECTURE.md): propuesta lógica, sin fijar un stack.
- [ROADMAP.md](ROADMAP.md): fases y condiciones para empezar a implementar.
- [MODEL-CONTRACTS.md](MODEL-CONTRACTS.md): propuesta conceptual de contratos mínimos, pendiente de revisión.
- [AGENTS.md](AGENTS.md): límites de trabajo para agentes y pstack.
- `design/historico/`: exploración visual y notas anteriores, conservadas como referencia.

## Diseños

Las referencias mencionadas para Paper son **C · Mapa** y el archivo **Roadmap**. Sus enlaces confirmados no constan en el checkout; deben añadirse al recibirlos. El material local es una exploración HTML anterior con A · Instrumento y B · Lienzo; no debe tratarse como aprobación de C ni como especificación vigente.

## Inicio

1. Lee `PRODUCT.md` y resuelve las decisiones bloqueantes indicadas allí.
2. Confirma el stack, la licencia y las referencias de Paper.
3. A partir de entonces, define y verifica la primera unidad de implementación siguiendo `AGENTS.md`.

No hay variables de entorno configuradas todavía; por eso no se incluye `.env.example`.
