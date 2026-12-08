## Instrucción

Actualiza `resolver-pr` para leer el recibo local gitignored de `ci:local`, identificado por SHA y con resultado y duración. `pnpm ci:local` escribe ese recibo. Si no existe para el SHA actual, ejecuta `ci:local`. Aplica un máximo de dos reintentos por SHA; al alcanzar el límite, bloquea la tarea y dispara el webhook. Añade tests para lectura, escritura, ausencia del recibo, reintentos y bloqueo. No incluyas datos de usuario en archivos versionados.

## Reporte

Pendiente.
