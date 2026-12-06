# Contrato del backlog de roadmap en la API

El endpoint `GET /api/projects/:projectId/roadmap/tasks` lista las tareas del
proyecto que tienen una `taskKey` estable. `PUT
/api/projects/:projectId/roadmap/tasks/:taskKey` crea o actualiza una tarea de
forma idempotente. La clave se limita al proyecto; el identificador interno de
la tarea sigue siendo opaco para el cliente.

Cada escritura debe indicar una rama de árbol del mismo proyecto, una rama Git,
título, estado válido, perfil y proveedor. Los perfiles son `impl` y `mecanico`;
los proveedores son `auto`, `codex`, `opencode` y `cursor`. `auto` deja la
selección al plan determinista local de t3-cola. Las tareas creadas desde la
app reciben una clave estable y una rama Git `tarea/<clave>` automáticamente.

La escritura incluye una lista de claves de dependencias. Las claves de dependencia son
referencias de roadmap, no claves foráneas: se aceptan y guardan aunque la tarea
referida todavía no exista. Esto permite cargar el backlog en cualquier orden.
El consumidor debe tratar una dependencia no resuelta como pendiente y no
lanzar la tarea dependiente. Las dependencias repetidas y la autorreferencia se
rechazan.

Los seis estados son `pending`, `working`, `blocked`, `in_review`, `completed`
y `discarded`. Las rutas anteriores de árbol, creación de tareas y cambio de
estado siguen disponibles. Las tareas creadas por la ruta anterior conservan
compatibilidad y no aparecen en el listado de roadmap hasta que se les asigne
una `taskKey` mediante el endpoint nuevo.

El contrato remoto no admite identificadores de hilos T3, rutas de prompts ni
rutas de checkout o worktree. Esos datos pertenecen al estado local del
despachador; el snapshot local puede conservarlos para recuperar la cola.
