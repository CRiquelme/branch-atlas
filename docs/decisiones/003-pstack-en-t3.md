# 003 - pstack en T3

## Decisión

pstack se instala como skills globales de Codex desde `mariusflorescu/pstack-t3`. Todas sus funciones de rol usan `inherit-parent` en `~/.config/pstack/pstack-models.md`, de modo que cualquier delegación mantiene el modelo padre y no selecciona un modelo pagado. Las instrucciones del modo Poteto deben preceder cada prompt generado por T3.

## Verificación y límite

La instalación reportó 59 skills en `~/.agents/skills`, la ruta usada por Codex en WSL. No se encontraron hooks en los archivos instalados. El paquete no contiene `poteto-mode/worker.md`; esta limitación queda pendiente de resolver en el origen del paquete.

En la revisión del 2026-12-07, `C:/Users/criqu/.codex/skills` contenía `.system` y `anti-slop-web-copy`, pero no pstack. La instalación de WSL en `~/.agents/skills` no es visible desde ese directorio de Windows. La tarea 008 conserva pstack en WSL y documenta esta diferencia; no crea enlaces ni cambia la configuración global de Codex. La skill `thermo-nuclear-code-quality-review` tampoco está entre las skills instaladas en WSL, por lo que esa auditoría debe anotarse como limitación si no está disponible en la sesión.
