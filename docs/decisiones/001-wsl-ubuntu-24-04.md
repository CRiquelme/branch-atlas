# Entorno de desarrollo en WSL Ubuntu-24.04

## Estado

Aceptada (2026-12-06; decisión del CTO aprobada por Carlos el 2026-12-06 00:58).

## Contexto

Ubuntu 20.04, la distro WSL actual de Nitro, salió del soporte estándar en abril de 2025. Su Python 3.8 limita el uso de herramientas modernas. Allí también corren Orion, OpenClaw, Trading Lab y sus servicios systemd.

## Decisión

Crear la distro WSL Ubuntu-24.04 en `D:\apps\wsl\ubuntu-24.04`, en paralelo con la actual y dedicada solo al desarrollo. Mantener el usuario `carlos` y el mismo `HOME` (`/home/carlos`), de modo que las rutas absolutas de repositorios y worktrees sigan siendo válidas.

Migrar `~/code`, el kit de T3 y la configuración de git, gh y gitleaks. Copiar los `.env` directamente de una distro a otra, nunca a un repositorio. Instalar desde cero git 2.43, gitleaks 8.30.1, gh, Python 3.12, Node 24 LTS, pnpm mediante corepack y PHP 8.4 herd-lite.

Mantener Orion y sus servicios en Ubuntu 20.04, que seguirá como distro predeterminada. T3 usará siempre `wsl.exe -d Ubuntu-24.04` de forma explícita. Configurar Docker Desktop con integración para ambas distros. Roadmap no se movio: tiene una copia en `D:\proyectos\roadmap` y la copia de trabajo activa en la 20.04 (`/home/carlos/proyectos/branch-atlas`); su migracion a la 24.04 se decide aparte.

## Alternativas descartadas

- Ejecutar `do-release-upgrade` en dos saltos (20.04 → 22.04 → 24.04) sobre la distro de Orion: riesgo alto para servicios en producción y sin una vuelta atrás simple.
- Migrar Orion ahora: fuera de alcance; se evaluará aparte.

## Verificación

2026-12-06, en Ubuntu-24.04:

- Roadmap: typecheck, lint y test OK (4 + 6 + 1 tests).
- Propuestas: `corepack pnpm check` con encoding, API (56 tests) y web (format, lint, typecheck, 370 tests) OK; e2e con Docker 32/34 en la primera corrida (2 fallos por timeout en e2e/home.spec.ts) y la segunda corrida agoto el timeout de 180 s del webServer, con la maquina cargada por otra suite de Playwright. Pendiente repetir e2e con la maquina libre.
- `docker run --rm hello-world` OK.
- El hook pre-commit de gitleaks bloqueó un secreto falso.
- El hilo T3 de prueba `mcp:8d07e417-5366-4df4-a157-6be1ab12b9e5` ejecutó `cat /etc/os-release && pwd && git status` en Roadmap mediante `-d Ubuntu-24.04`.
- Orion en Ubuntu 20.04 quedó sin cambios: servicios, crontab de Orion y puertos iguales antes y después.

## Consecuencias

Las copias de `~/code` en Ubuntu 20.04 quedan como respaldo desactualizado. El vigía de cuota corre ahora en Ubuntu-24.04.
