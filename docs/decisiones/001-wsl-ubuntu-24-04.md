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
- Propuestas: `corepack pnpm check` con encoding, API (56 tests) y web (format, lint, typecheck, 370 tests) OK.
- Propuestas: e2e con Docker 34/34 OK el 2026-12-06, repetido con la máquina libre (la corrida anterior falló por carga de otra suite de Playwright en paralelo).
- `docker run --rm hello-world` OK.
- El hook pre-commit de gitleaks bloqueó un secreto falso.
- El hilo T3 de prueba `mcp:8d07e417-5366-4df4-a157-6be1ab12b9e5` ejecutó `cat /etc/os-release && pwd && git status` en Roadmap mediante `-d Ubuntu-24.04`.
- Orion en Ubuntu 20.04 quedó sin cambios: servicios, crontab de Orion y puertos iguales antes y después.

## Consecuencias

Las copias de `~/code` en Ubuntu 20.04 quedan como respaldo desactualizado. El vigía de cuota sigue corriendo en Ubuntu 20.04 (cron); pasa a la 24.04 como timer systemd de usuario cuando se compruebe el keepalive, y nunca corren los dos a la vez.


## Acceso SSH directo a Ubuntu-24.04 (2026-12-06)

### Decisión

El acceso desde el Mac usará TCP/2224 en Nitro y autenticará a carlos por clave pública. No habilitar autenticación por contraseña ni SSH de root. El portproxy apunta a la IP vigente de Ubuntu-24.04 y la regla de firewall se limita a TCP/2224.

### Evidencia y estado

Ubuntu-20.04 tiene ssh.service activo, sin directiva Port (predeterminado 22) y PasswordAuthentication no explícito. sshd -T no completó por falta de host keys. El portproxy existente es 0.0.0.0:4780 -> 172.27.167.115:4780; no se encontró regla de firewall habilitada de SSH ni tarea actualizadora de IP. No existen /home/carlos/.ssh/authorized_keys ni ~/.ssh/config en 20.04.

Ubuntu-24.04 tiene systemd, pero no openssh-server. sudo no está disponible sin contraseña y Windows no está elevado, así que SSH, portproxy y firewall siguen sin configurar. Ambas pruebas a 2224 devolvieron Connection refused. No se modificaron 20.04 ni tareas existentes. IP LAN de Nitro: 192.168.1.93; IP WSL observada: 172.27.167.115.

La clave pedida no existe en la ruta de origen. Hay que identificar una clave pública autorizada del Mac antes de habilitar acceso; no generar ni reemplazar claves por inferencia.

### Configuración de cliente Mac prevista

No se encontró configuración SSH del Mac ni IdentityFile de 20.04. La IP LAN observada se usa como HostName; actualizarla si cambia.

    Host nitro-2404
        HostName 192.168.1.93
        Port 2224
        User carlos
