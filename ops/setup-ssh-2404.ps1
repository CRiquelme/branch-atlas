#Requires -Version 5.1
#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'

$distro = 'Ubuntu-24.04'
$sshPort = 2224
$firewallRuleName = 'BranchAtlas-WSL-Ubuntu2404-SSH-2224'
$firewallDisplayName = 'Branch Atlas Ubuntu-24.04 SSH 2224'

function Invoke-SshProbe {
    param([Parameter(Mandatory = $true)][string]$Target)

    Write-Host ""
    Write-Host "=== SSH prueba: carlos@${Target}:${sshPort} ==="
    $remoteCommand = 'hostname; cat /etc/os-release | head -2; ls ~/code/branch-atlas'
    $sshOptions = @(
        '-o', 'BatchMode=yes',
        '-o', 'NumberOfPasswordPrompts=0',
        '-o', 'ConnectTimeout=5',
        '-o', 'PreferredAuthentications=publickey',
        '-o', 'PasswordAuthentication=no',
        '-o', 'KbdInteractiveAuthentication=no',
        '-p', "$sshPort"
    )
    & ssh.exe @sshOptions "carlos@$Target" $remoteCommand
    $code = $LASTEXITCODE
    Write-Host "Exit code=$code"
    if ($code -ne 0) {
        $script:ProbeFailures++
    }
}

if (-not (Get-Command wsl.exe -ErrorAction SilentlyContinue)) {
    throw 'No se encontró wsl.exe.'
}
if (-not (Get-Command ssh.exe -ErrorAction SilentlyContinue)) {
    throw 'No se encontró OpenSSH ssh.exe de Windows.'
}

# Resuelve la IP actual de la distro en cada ejecución.
$ipText = (& wsl.exe -d $distro -- hostname -I 2>&1 | Out-String).Trim()
if ($LASTEXITCODE -ne 0) {
    throw "No se pudo consultar la IP de ${distro}: $ipText"
}
$wslIp = [regex]::Matches($ipText, '(?<![0-9.])(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?![0-9.])') |
    ForEach-Object { $_.Value } |
    Where-Object { $_ -ne '127.0.0.1' } |
    Select-Object -First 1
if (-not $wslIp) {
    throw "No se encontró una IPv4 para $distro. Salida: $ipText"
}
Write-Host "Ubuntu-24.04 IPv4: $wslIp"

# Instala y valida la configuración SSH dentro de WSL como root.
# La clave pública ya debe estar en /home/carlos/.ssh/authorized_keys.
$linuxScript = @'
set -euo pipefail

test -s /home/carlos/.ssh/authorized_keys || {
  echo "Falta /home/carlos/.ssh/authorized_keys; no se inicia sshd." >&2
  exit 10
}
install -d -o carlos -g carlos -m 700 /home/carlos/.ssh
chown carlos:carlos /home/carlos/.ssh/authorized_keys
chmod 600 /home/carlos/.ssh/authorized_keys

apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y openssh-server

config=/etc/ssh/sshd_config.d/60-branch-atlas-ssh-2404.conf
desired=$(cat <<'EOF'
Port 2224
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AuthenticationMethods publickey
EOF
)
if [ -e "$config" ] && [ "$(cat "$config")" != "$desired" ]; then
  echo "Configuración existente y distinta en $config; no se sobrescribe." >&2
  exit 11
fi
printf '%s\n' "$desired" > "$config"
chmod 644 "$config"

sshd -t
systemctl enable --now ssh
systemctl restart ssh
systemctl is-active --quiet ssh
sshd -T | grep -E '^(port|permitrootlogin|passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|authenticationmethods) '
'@

$linuxBase64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($linuxScript))
& wsl.exe -d $distro -u root -- bash -c "echo '$linuxBase64' | base64 -d | bash"
if ($LASTEXITCODE -ne 0) {
    throw "La configuración de Ubuntu-24.04 falló (código $LASTEXITCODE)."
}

# Crea o actualiza solo el portproxy IPv4 reservado para TCP/2224.
$proxyOutput = @(& netsh.exe interface portproxy show v4tov4 2>&1)
if ($LASTEXITCODE -ne 0) {
    throw "No se pudo consultar netsh portproxy: $($proxyOutput -join ' ')"
}
$rows = @(
    foreach ($line in $proxyOutput) {
        if ($line -match '^\s*(?<ListenAddress>(?:[0-9]{1,3}\.){3}[0-9]{1,3})\s+(?<ListenPort>[0-9]+)\s+(?<ConnectAddress>(?:[0-9]{1,3}\.){3}[0-9]{1,3})\s+(?<ConnectPort>[0-9]+)\s*$') {
            [pscustomobject]@{
                ListenAddress = $Matches.ListenAddress
                ListenPort = [int]$Matches.ListenPort
                ConnectAddress = $Matches.ConnectAddress
                ConnectPort = [int]$Matches.ConnectPort
            }
        }
    }
)
$portRows = @($rows | Where-Object { $_.ListenPort -eq $sshPort })
if ($portRows.Count -eq 0) {
    & netsh.exe interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$sshPort connectaddress=$wslIp connectport=$sshPort
    if ($LASTEXITCODE -ne 0) { throw 'netsh no pudo crear el portproxy TCP/2224.' }
} elseif (
    $portRows.Count -eq 1 -and
    $portRows[0].ListenAddress -eq '0.0.0.0' -and
    $portRows[0].ConnectPort -eq $sshPort
) {
    if ($portRows[0].ConnectAddress -ne $wslIp) {
        if ($portRows[0].ConnectAddress -notmatch '^172\.(1[6-9]|2[0-9]|3[01])\.') {
            throw "El portproxy 2224 ya apunta a $($portRows[0].ConnectAddress), no a una IP WSL reconocible; no se cambia."
        }
        & netsh.exe interface portproxy delete v4tov4 listenaddress=0.0.0.0 listenport=$sshPort
        if ($LASTEXITCODE -ne 0) { throw 'netsh no pudo retirar el portproxy WSL anterior de TCP/2224.' }
        & netsh.exe interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$sshPort connectaddress=$wslIp connectport=$sshPort
        if ($LASTEXITCODE -ne 0) { throw 'netsh no pudo actualizar el portproxy TCP/2224.' }
    } else {
        Write-Host 'Portproxy TCP/2224 ya apunta a la IP actual.'
    }
} else {
    throw 'Hay una asignación portproxy conflictiva para TCP/2224; no se modifica.'
}

# Instala una regla limitada a la subred local; una regla del mismo nombre debe coincidir.
$rule = Get-NetFirewallRule -Name $firewallRuleName -ErrorAction SilentlyContinue
if ($rule) {
    $portFilter = @($rule | Get-NetFirewallPortFilter)
    $addressFilter = @($rule | Get-NetFirewallAddressFilter)
    if (
        $rule.Count -gt 1 -or
        $rule.Direction -ne 'Inbound' -or
        $rule.Action -ne 'Allow' -or
        $portFilter.Count -ne 1 -or
        $portFilter[0].Protocol -ne 'TCP' -or
        "$($portFilter[0].LocalPort)" -ne "$sshPort" -or
        "$($addressFilter[0].RemoteAddress)" -notmatch 'LocalSubnet'
    ) {
        throw "La regla $firewallRuleName ya existe con parámetros distintos; no se modifica."
    }
    Set-NetFirewallRule -Name $firewallRuleName -Enabled True -Profile Any
} else {
    New-NetFirewallRule -Name $firewallRuleName -DisplayName $firewallDisplayName -Direction Inbound -Action Allow -Enabled True -Protocol TCP -LocalPort $sshPort -RemoteAddress LocalSubnet -Profile Any | Out-Null
}

# Pruebas no interactivas. PowerShell usará las identidades SSH locales disponibles.
$route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' |
    Sort-Object RouteMetric |
    Select-Object -First 1
if (-not $route) { throw 'No se encontró la ruta IPv4 predeterminada para obtener la IP LAN de Nitro.' }
$lanIp = Get-NetIPAddress -InterfaceIndex $route.InterfaceIndex -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' } |
    Select-Object -First 1 -ExpandProperty IPAddress
if (-not $lanIp) { throw 'No se encontró la IP LAN de Nitro en la interfaz de salida.' }
Write-Host "Nitro LAN IPv4: $lanIp"

$script:ProbeFailures = 0
Invoke-SshProbe -Target 'localhost'
Invoke-SshProbe -Target $lanIp
if ($script:ProbeFailures -gt 0) {
    throw "$($script:ProbeFailures) prueba(s) SSH fallaron. Revisa la salida anterior y la identidad pública disponible en Windows."
}
Write-Host 'SSH/2224 configurado y ambas pruebas terminaron correctamente.'
