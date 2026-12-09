# Instrucciones para agentes

CI = solo pnpm ci:local; GitHub Actions está desactivado, no lo uses

## Restricción permanente de modelos

- No utilizar GPT Sol ni ninguna variante Sol, incluyendo `gpt-6.1-sol`.
- Esta restricción aplica al agente principal, subagentes, revisores QA y cualquier delegación futura.
- Elegir únicamente modelos disponibles que no sean Sol; priorizar un consumo eficiente de cuota.
- No inventar disponibilidad ni cambiar silenciosamente a Sol cuando otro modelo falle. Si no hay una alternativa no Sol disponible, informar el bloqueo y solicitar instrucciones.

## Alcance y autonomía

- Implementar incrementos únicamente cuando estén aprobados expresamente por la persona responsable. El Incremento 01 de `ROADMAP.md` está aprobado y puede implementarse en esta etapa.
- Mantener cada cambio dentro del alcance aprobado. No anticipar bot de Telegram, ejecución autónoma, servidor MCP, memoria compartida, exportación/importación, vista Mapa, multiusuario ni métricas avanzadas.
- No inventar requisitos ni convertir hipótesis en compromisos. Resolver decisiones técnicas reversibles dentro del alcance; documentar como pendientes las decisiones de producto no confirmadas.
- Conservar el material original de diseño y mantener separados los documentos vigentes e históricos.
- No añadir credenciales, datos personales, archivos de usuario, cachés, builds ni artefactos temporales al repositorio.
- No crear otro repositorio remoto ni publicar despliegues. La solicitud aprobada del Incremento 01 autoriza trabajar en una rama y abrir un PR cuando sea posible; no autoriza el merge. No hacer push ni elegir/cambiar licencia sin autorización expresa.
- Antes de cambios destructivos, inspeccionar los archivos afectados y conservar un respaldo recuperable.

## pstack

- Usar pstack solo cuando la variante compatible esté reconocida por esta aplicación y sus instrucciones estén disponibles en la sesión.
- La instalación local por proyecto de `mariusflorescu/pstack-t3` contiene 59 skills en `.agents/skills/`; `skills-lock.json` registra sus versiones y hashes. La instalación se excluye de Git.
- No reinstalar skills ya presentes. Si T3/Codex no las descubre, registrar la limitación, no atribuirla sin evidencia y seguir un flujo equivalente de planificar, implementar, probar y revisar. No afirmar que se ejecutó pstack en ese caso.
- No instalar skills globalmente ni modificar configuración de otros proyectos. No ejecutar la configuración de modelos de pstack en `~/.config/pstack/` sin autorización separada.
- Para cualquier delegación, delimitar objetivo, archivos permitidos, comprobaciones y límites. Revisar diff y estado de Git antes de aceptar los cambios.

## Git, pruebas y revisión

- Rama principal: `main`. Trabajar en una rama de implementación; mantener commits pequeños y coherentes.
- No hacer commit hasta revisar los archivos preparados, secretos, datos privados y exclusiones. No incluir `.env`, llaves, tokens, perfiles locales, archivos de editor ni salidas generadas.
- No usar `git push --force`. No hacer merge sin revisión y pruebas satisfactorias.
- Las tareas técnicas deben tener criterios de aceptación observables y verificaciones correspondientes. No dar una tarea por completa solo porque compila; ejecutar pruebas del flujo y persistencia pertinentes.
- el workflow de GitHub Actions esta desactivado a proposito; nunca lo reactives

## Revisión visual de cambios de interfaz

- Antes del merge de cada PR que cambie la interfaz, mostrar una captura de la pantalla implementada junto al frame correspondiente de Doop y obtener el resultado `revisar OK`.
- No incluir identificadores del canvas ni rutas privadas en la documentación, los comentarios o las evidencias del PR.
- No copiar HTML ni CSS exportado de Doop al repositorio.
