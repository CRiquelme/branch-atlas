#Requires -Version 5.1
#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'

$distro = 'Ubuntu-24.04'
$sshPort = 2224
$firewallRuleName = 'BranchAtlas-WSL-Ubuntu2404-SSH-2224'
$firewallDisplayName = 'Branch Atlas Ubuntu-24.04 SSH 2224'

if (-not (Get-Command wsl.exe -ErrorAction SilentlyContinue)) { throw 'No se encontró wsl.exe.' }
if (-not (Get-Command netsh.exe -ErrorAction SilentlyContinue)) { throw 'No se encontró netsh.exe.' }
if (-not (Get-Command ssh.exe -ErrorAction SilentlyContinue)) { throw 'No se encontró OpenSSH ssh.exe.' }

# Lee la IP vigente de WSL; no instala ni modifica nada dentro de Linux.
$ipText = (& wsl.exe -d $distro -- hostname -I 2>&1 | Out-String).Trim()
if ($LASTEXITCODE -ne 0) { throw "No se pudo consultar la IP de ${distro}: $ipText" }
$wslIp = [regex]::Matches($ipText, '(?<![0-9.])(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?![0-9.])') |
    ForEach-Object { $_.Value } |
    Where-Object { $_ -ne '127.0.0.1' } |
    Select-Object -First 1
if (-not $wslIp) { throw "No se encontró IPv4 para $distro. Salida: $ipText" }
Write-Host "Ubuntu-24.04 IPv4: $wslIp"

# Mantiene una sola asignación IPv4 para 0.0.0.0:2224 y actualiza IP WSL si cambió.
$proxyOutput = @(& netsh.exe interface portproxy show v4tov4 2>&1)
if ($LASTEXITCODE -ne 0) { throw "No se pudo consultar netsh portproxy: $($proxyOutput -join ' ')" }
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
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear portproxy TCP/2224.' }
} elseif (
    $portRows.Count -eq 1 -and
    $portRows[0].ListenAddress -eq '0.0.0.0' -and
    $portRows[0].ConnectPort -eq $sshPort
) {
    if ($portRows[0].ConnectAddress -ne $wslIp) {
        if ($portRows[0].ConnectAddress -notmatch '^172\.(1[6-9]|2[0-9]|3[01])\.') {
            throw "El portproxy 2224 apunta a $($portRows[0].ConnectAddress), no a una IP WSL reconocible; no se cambia."
        }
        & netsh.exe interface portproxy delete v4tov4 listenaddress=0.0.0.0 listenport=$sshPort
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo retirar el portproxy WSL anterior de TCP/2224.' }
        & netsh.exe interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=$sshPort connectaddress=$wslIp connectport=$sshPort
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo actualizar el portproxy TCP/2224.' }
    } else {
        Write-Host 'Portproxy TCP/2224 ya apunta a la IP actual.'
    }
} else {
    throw 'Existe una asignación portproxy conflictiva para TCP/2224; no se modifica.'
}

# Regla inbound idempotente, limitada a equipos de la subred local.
$rules = @(Get-NetFirewallRule -Name $firewallRuleName -ErrorAction SilentlyContinue)
if ($rules.Count -gt 1) { throw "Hay varias reglas con el nombre $firewallRuleName; no se modifican." }
if ($rules.Count -eq 1) {
    $rule = $rules[0]
    $portFilter = @($rule | Get-NetFirewallPortFilter)
    $addressFilter = @($rule | Get-NetFirewallAddressFilter)
    if (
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

# Prueba SSH por la IP LAN sin contraseña. Se usa la clave privada local si existe.
$route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' |
    Sort-Object RouteMetric |
    Select-Object -First 1
if (-not $route) { throw 'No se encontró la ruta IPv4 predeterminada para identificar la IP LAN.' }
$lanIp = Get-NetIPAddress -InterfaceIndex $route.InterfaceIndex -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' } |
    Select-Object -First 1 -ExpandProperty IPAddress
if (-not $lanIp) { throw 'No se encontró la IP LAN de Nitro.' }
Write-Host "Nitro LAN IPv4: $lanIp"
Write-Host "=== SSH prueba por LAN: carlos@${lanIp}:$sshPort ==="
$remoteCommand = 'hostname; cat /etc/os-release | head -2; ls ~/code/branch-atlas'
$sshOptions = @(
    '-o', 'BatchMode=yes',
    '-o', 'NumberOfPasswordPrompts=0',
    '-o', 'ConnectTimeout=5',
    '-o', 'PreferredAuthentications=publickey',
    '-o', 'PasswordAuthentication=no',
    '-o', 'KbdInteractiveAuthentication=no',
    '-o', 'StrictHostKeyChecking=accept-new',
    '-p', "$sshPort"
)
$identityFile = Join-Path $env:USERPROFILE '.ssh\id_ed25519'
if (Test-Path -LiteralPath $identityFile) {
    $sshOptions += @('-i', $identityFile, '-o', 'IdentitiesOnly=yes')
}
& ssh.exe @sshOptions "carlos@$lanIp" $remoteCommand
$sshExit = $LASTEXITCODE
Write-Host "Exit code=$sshExit"
if ($sshExit -ne 0) {
    throw 'La prueba SSH por la IP LAN falló; revisa la salida y confirma la identidad pública local.'
}
Write-Host 'Portproxy y firewall listos; la prueba SSH por LAN terminó correctamente.'
