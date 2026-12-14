# Roadmap 053: métricas de proveedor en status

## Causa

`proveedores_7d` en `t3-cola status` se calcula con `model_launch_counts()`,
que lee `modelos.tsv` del proyecto y cuenta filas por proveedor dentro de los
últimos 7 días. El valor queda en cero cuando el registro no tiene filas dentro
de la ventana (no hubo lanzamientos registrados) o cuando la lectura no reconoce
los nombres de columna del registro.

El registro de lanzamientos ya se escribe desde el flujo de arranque
(`append_model_attempt`, resultado `iniciado`) y también en fallos de arranque.
La lectura era frágil ante registros con encabezados en inglés (`provider/date`),
lo que podía dejar el conteo en cero aunque existieran filas válidas.

## Corrección

- `model_launch_counts()` acepta encabezados en español (`proveedor/fecha`) y en
  inglés (`provider/date`) al leer el registro.
- Se agregaron pruebas de self-test para la ventana de 7 días (excluye filas
  anteriores al límite y futuras; incluye el borde de 7 días y filas recientes).
- Se agregaron pruebas explícitas de ambos planes: `mecanica` y `normal` eligen
  primero OpenCode con modelo gratis (`opencode/iceman-free` por defecto).

## Verificación

- `python3 -m py_compile cola-dispatcher.py` (instalación activa): OK.
- `python3 cola-dispatcher.py --self-test`: pasó las aserciones nuevas y las
  existentes; el self-test completo terminó luego con la limitación conocida del
  entorno (`run roadmap graph self-test from a kit checkout`), igual que en la
  tarea 052.
- Prueba dirigida (conteo 7 días + ambos planes + lectura real): `TARGETED_OK`,
  `proveedores_7d` real no cero (`opencode=4,cursor=0,codex=0` al momento de la
  verificación).

Patch de fuente: [053-b5-provider-metrics.patch](../../tools/t3-cola/patches/053-b5-provider-metrics.patch).
