## Instrucción

Continúa la separación de componentes de la tarea 014b, porque el trabajo anterior cubrió solo una parte. Divide componentes de `web/src` en cambios acotados, un PR por archivo o grupo pequeño, sin alterar su comportamiento.

Criterio de cierre: `eslint-excepciones-tamaño.json` no existe en `origin/main` y `ci:local` está verde en el head que se va a mergear. Si el archivo ya está ausente, confirma ese estado y continúa con una extracción pequeña del componente grande pendiente para que esta tarea aporte un cambio verificable. No añadas excepciones de tamaño.

Cada PR pasa por `ci:local` verde en el SHA exacto, comentario con SHA/resultado/duración y `t3-merge-guard --match-head-commit`. No uses GitHub Actions.

## Reporte

Pendiente.
