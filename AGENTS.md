# Instrucciones para agentes

## Alcance y autonomía

- En la etapa actual, preparar documentación y repositorio solamente. No implementar componentes, endpoints, persistencia ni esquemas de datos.
- No inventar requisitos ni convertir hipótesis en compromisos. Registrar decisiones nuevas como pendientes hasta que la persona responsable las confirme.
- Conservar el material original de diseño y mantener la separación entre documentos vigentes e históricos.
- No añadir credenciales, datos personales, archivos de usuario, cachés, builds ni artefactos temporales al repositorio.
- No crear el repositorio remoto, publicar, hacer push ni elegir una licencia sin autorización expresa.
- Antes de un cambio destructivo, inspeccionar los archivos afectados y mantener un respaldo recuperable.

## pstack

- Usar pstack solo cuando la variante T3 compatible esté instalada y sus instrucciones sean visibles en esta aplicación.
- Se revisó `ScriptedAlchemy/pstack-t3code`: su port está escrito para T3 Code y documenta compatibilidad con el parser de roles actual, pero sus skills no aparecen instaladas en esta aplicación.
- Alternativa seleccionada para este repositorio: `mariusflorescu/pstack-t3`, cuya guía admite Codex threads de T3 y una instalación por proyecto.
- No instalar skills en ubicaciones globales ni modificar configuración de otros proyectos. La instalación de la alternativa debe ser por proyecto; no ejecutar su configuración de modelos en `~/.config/pstack/` sin autorización separada.
- Diagnóstico del 2026-12-05: el historial de PowerShell y los registros npm locales revisados no contienen una orden ni un fallo de descarga de pstack. Los registros recientes sí muestran respuestas HTTP 200 para paquetes no relacionados; eso no permite identificar la causa del bloqueo informado. No atribuirlo a red, proxy, TLS o permisos sin el error original.
- Primer intento del 2026-12-05: PowerShell bloqueó `npx.ps1` con `PSSecurityException`. No se cambió la política de ejecución.
- Instalación del 2026-12-05: `npx.cmd --version` devolvió `8.6.0`; `npx.cmd skills add mariusflorescu/pstack-t3 -a codex` terminó correctamente e instaló 59 skills en `.agents/skills/`. No usó `-g` ni cambió configuración global. La guía upstream indica que Codex debe iniciar un workspace nuevo o reiniciarse para descubrir skills añadidas después del primer escaneo. Esta sesión no confirmó que T3 haya refrescado la lista; no afirmar que pstack ya se ejecutó como flujo activo hasta comprobarlo tras ese refresco.
- `.agents/skills/` y `skills-lock.json` quedan excluidos de Git para conservar la instalación por proyecto sin publicar copias de skills externas.
- Si pstack no está disponible, trabajar siguiendo estas instrucciones y comunicar la limitación; no afirmar que se ejecutó un flujo pstack.
- Para cualquier futura delegación, describir el objetivo, archivos permitidos, comprobaciones y límites; revisar el diff y el estado de Git antes de aceptar cambios.

## Git y revisión

- Rama principal: `main`.
- Mantener cada cambio pequeño y revisable. No hacer commit hasta que se hayan comprobado los archivos preparados, secretos, datos privados y exclusiones.
- No incluir `.env`, llaves, tokens, perfiles locales, archivos de editor ni salidas generadas.
- Una tarea técnica futura debe incluir criterios de aceptación observables y las verificaciones que correspondan antes de cerrarla.
