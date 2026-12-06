# Entorno de desarrollo en WSL Ubuntu-24.04

## Estado

Aceptada (2026-12-06; decisión del CTO aprobada por Carlos el 2026-12-06 00:58).

## Contexto

Ubuntu 20.04, la distro WSL actual de Nitro, salió del soporte estándar en abril de 2025. Su Python 3.8 limita el uso de herramientas modernas. Allí también corren Orion, OpenClaw, Trading Lab y sus servicios systemd.

## Decisión

Crear la distro WSL Ubuntu-24.04 en `D:\apps\wsl\ubuntu-24.04`, en paralelo con la actual y dedicada solo al desarrollo. Mantener el usuario `carlos` y el mismo `HOME` (`/home/carlos`), de modo que las rutas absolutas de repositorios y worktrees sigan siendo válidas.

Migrar `~/code`, el kit de T3 y la configuración de git, gh y gitleaks. Copiar los `.env` directamente de una distro a otra, nunca a un repositorio. Instalar desde cero git 2.43, gitleaks 8.30.1, gh, Python 3.12, Node 24 LTS, pnpm mediante corepack y PHP 8.4 herd-lite.

Mantener Orion y sus servicios en Ubuntu 20.04, que seguirá como distro predeterminada. T3 usará siempre `wsl.exe -d Ubuntu-24.04` de forma explícita. Configurar Docker Desktop con integración para ambas distros. La ubicación de Roadmap se detalla en «Decisiones de operación».

## Decisiones de operación (2026-12-06)

1. Mantener viva la 24.04: tarea de Windows `T3-WSL2404-KeepAlive` (al iniciar sesión de criqu, oculta, `wsl.exe -d Ubuntu-24.04 --exec sleep infinity`, se reinicia si falla), systemd activo en la 24.04 y linger para `carlos`; el vigía de cuota pasa a ser un servicio y timer systemd de usuario (`t3-vigia-cuota.timer`) en la 24.04.
2. `GrokBotCompactWSL`: antes del `wsl --shutdown` revisa que no haya hilos T3 ni trabajo de Orion activos (si los hay, se salta esa noche), compacta los vhdx de las dos distros y al final relanza `T3-WSL2404-KeepAlive`, sin cambiar su horario. Queda como tarea pendiente de la cola.
3. Roadmap se mueve a `~/code/branch-atlas` en la 24.04; la copia de la 20.04 queda renombrada como `/home/carlos/proyectos/branch-atlas.bak-2004`, sin borrarse.

## Alternativas descartadas

- Ejecutar `do-release-upgrade` en dos saltos (20.04 → 22.04 → 24.04) sobre la distro de Orion: riesgo alto para servicios en producción y sin una vuelta atrás simple.
- Migrar Orion ahora: fuera de alcance; se evaluará aparte.

## Verificación

2026-12-06, en Ubuntu-24.04:

- Roadmap: typecheck, lint y test OK (4 + 6 + 1 tests).
- Propuestas: `corepack pnpm check` con encoding, API (56 tests) y web (format, lint, typecheck, 370 tests) OK; e2e con Docker 32/34 en la primera corrida (2 fallos por timeout en e2e/home.spec.ts) y la segunda corrida agotó el timeout de 180 s del webServer, con la máquina cargada por otra suite de Playwright. E2E con la máquina libre: PENDIENTE (se está repitiendo).
- `docker run --rm hello-world` OK.
- El hook pre-commit de gitleaks bloqueó un secreto falso.
- El hilo T3 de prueba `mcp:8d07e417-5366-4df4-a157-6be1ab12b9e5` ejecutó `cat /etc/os-release && pwd && git status` en Roadmap mediante `-d Ubuntu-24.04`.
- Orion en Ubuntu 20.04 quedó sin cambios: servicios, crontab de Orion y puertos iguales antes y después.

## Consecuencias

Las copias de `~/code` en Ubuntu 20.04 quedan como respaldo desactualizado. El vigía de cuota sigue corriendo en Ubuntu 20.04 (cron); pasa a la 24.04 como timer systemd de usuario cuando se compruebe el keepalive, y nunca corren los dos a la vez.
