# Operación de BranchAtlas en WSL

Esta guía registra el patrón de operación de la instancia privada de BranchAtlas en WSL Ubuntu 24.04. Los valores ligados al usuario, el estado del nodo de tailnet y la ubicación de los datos se mantienen en la configuración local; no se guardan en este repositorio.

## Servicios

La instalación usa dos servicios systemd de usuario, habilitados para iniciar con la sesión de usuario persistente:

- `branch-atlas-api.service` ejecuta la API en loopback, puerto `3201`, y usa una ruta local para SQLite.
- `branch-atlas-web.service` sirve el build web en loopback, puerto `5273`, reenvía `/api` a la API y entrega los endpoints operativos.

Ambos usan `Restart=always`. La web sirve `/version` con el SHA del checkout desplegado, `/roadmap` como HTML generado desde el roadmap Markdown y `/roadmap.md` como fuente Markdown.

## Despliegue

El checkout de despliegue vive fuera del checkout de trabajo y sigue `origin/main`. Sus archivos versionados son de solo lectura; las dependencias y salidas de build se conservan como archivos locales ignorados.

El comando local `branch-atlas deploy` realiza, en orden:

1. Actualizar referencias desde `origin/main` y detenerse si hay cambios versionados locales.
2. Cambiar el checkout de despliegue al commit de `origin/main`.
3. Instalar dependencias con el lockfile congelado y compilar paquetes, API y web.
4. Guardar el SHA desplegado, regenerar el roadmap y reiniciar API y web.

No se debe editar el checkout de despliegue para aplicar cambios. Los cambios de aplicación se revisan en una rama y llegan al despliegue después de integrarse en `main`.

## Acceso en la tailnet

Tailscale Serve publica únicamente el puerto web dentro de la tailnet:

```sh
tailscale serve --bg 5273
tailscale serve status
```

La API queda en loopback; no se publica su puerto directamente. `/version` permite contrastar el SHA servido con `origin/main` y `/roadmap` publica el estado local de la cola sin revelar rutas o identificadores del equipo en Git.

## Comandos locales

El ejecutable local `branch-atlas` ofrece `status`, `logs api`, `logs web`, `restart` y `deploy`. El ejecutable local `t3-roadmap render` reconstruye el Markdown a partir de la cola y los reportes. Los archivos de tareas, la cola, la URL de tailnet, los datos SQLite y las credenciales permanecen fuera del repositorio.

Para verificar después de un despliegue, comprobar el estado de ambos servicios, contrastar `/version` con el SHA de `origin/main`, leer `/roadmap` y confirmar que la API responde a través del proxy web.
