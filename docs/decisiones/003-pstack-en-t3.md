# 003 - pstack en T3

## Decisión

pstack se instala como skills globales de Codex desde `mariusflorescu/pstack-t3`. Todas sus funciones de rol usan `inherit-parent` en `~/.config/pstack/pstack-models.md`, de modo que cualquier delegación mantiene el modelo padre y no selecciona un modelo pagado. Las instrucciones del modo Poteto deben preceder cada prompt generado por T3.

## Verificación y límite

La instalación reportó 59 skills globales en `~/.agents/skills`, la ruta que eligió el instalador para Codex. No se encontraron hooks en los archivos instalados. El paquete no contiene `poteto-mode/worker.md`; esta limitación queda pendiente de resolver en el origen del paquete. El kit local no tiene remoto configurado, así que no puede abrirse el PR solicitado sin configurar uno.
