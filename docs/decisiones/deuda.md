# Deuda técnica y decisiones pendientes

- GitHub Actions está bloqueado por facturación; no se paga. La puerta de calidad es `pnpm ci:local`.
- Migrar los servicios `branchatlas-api` y `branchatlas-web` de Ubuntu 20.04 a Ubuntu 24.04 junto con Carlos; revisar el acceso SSH desde el Mac y el archivo SQLite de desarrollo.
- Resolver en el origen del paquete pstack la ausencia de `poteto-mode/worker.md` en la instalación global de Codex.
- Instalar o hacer disponible la skill `thermo-nuclear-code-quality-review` para Codex. No figura entre las 59 skills de `~/.agents/skills`; tarea 008 usó revisión manual equivalente y dejó constancia de que la auditoría pstack solicitada no pudo ejecutarse.
- Corregir la concordancia singular/plural de `messages.branchCount` y `messages.branchTaskCount` en `apps/web/src/i18n/es.ts` (líneas 8–9): la revisión visual mostró «1 ramas» y «1 tareas». Es anterior a tarea 008 y se difiere para mantener este cierre de calidad dentro del alcance aprobado.
- Quedó fuera del cierre: el cuelgue de WSL y el pulido visual completo según Doop.
