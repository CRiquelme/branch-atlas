# Compactación programada de WSL

La tarea `GrokBotCompactWSL` y el script que ejecuta pertenecen a la configuración operativa local de Windows. El repositorio conserva este contrato de seguridad, no las definiciones ni los archivos locales de esa tarea.

## Reglas de ejecución

- Antes de detener WSL, consultar `t3.cmd thread list --project <ruta> --json` para cada proyecto T3 configurado. Si cualquier hilo tiene estado `running`, saltar la ejecución y escribir la fecha y el motivo en el log.
- Comprobar también el estado del trabajo de Orion. Si hay trabajo activo, o la comprobación de T3 u Orion falla o no puede determinar el estado, saltar la ejecución y registrar el motivo. La incertidumbre nunca autoriza `wsl --shutdown`.
- Cuando las comprobaciones confirmen que no hay trabajo activo, compactar los discos virtuales de Ubuntu-20.04 y Ubuntu-24.04 sin borrar ni reemplazar archivos.
- Al terminar, iniciar `T3-WSL2404-KeepAlive` para dejar Ubuntu-24.04 disponible.
- Conservar intactos el horario de la tarea, Orion, OpenClaw y Trading Lab.

## Verificación antes de habilitar cambios

Probar el script en modo de simulación, sin llamar a `wsl --shutdown` ni compactar discos. La prueba debe cubrir ambos resultados:

1. Con un hilo T3 o trabajo de Orion activo, verificar que el log anote fecha y motivo, que no haya apagado y que se conserve el servicio KeepAlive.
2. Con ambos estados inactivos, verificar en la simulación el orden de las dos compactaciones y el relanzamiento final de `T3-WSL2404-KeepAlive`.

Comparar el XML actualizado con un respaldo de la definición previa y confirmar que los triggers no cambiaron. Si Windows o el runtime de PowerShell no están disponibles, mantener la tarea sin cambios y reportar la verificación como pendiente.
