<#
    Inbound firewall rules and network profile for the UEPDATES LAN test.

    Why this exists:
    - lan-up.sh binds the frontend (4173) and WordPress (8080) to 0.0.0.0, and
      npm run dev -- --host 0.0.0.0 binds the Vite dev server (5173), but
      Windows Firewall drops inbound TCP unless a rule allows it. The one-off
      "allow access" prompt Windows shows is tied to the php.exe / node.exe path
      and can be lost when those change; a port rule survives a restart.
    - On a Public-profile network Windows applies its strictest rules. A trusted
      LAN test should run on a Private-profile network.

    Run elevated (Administrator):
      powershell.exe -NoProfile -ExecutionPolicy Bypass -File deploy\windows-lan\firewall.ps1

    Re-run after joining a network Windows has not seen before (phone hotspot,
    second laptop over cable): each network gets its own profile setting.

    Safe to re-run: the rules are replaced, not duplicated.
#>

$ErrorActionPreference = 'Stop'

# --- Inbound rules ----------------------------------------------------------
# Profile Any on purpose: the rules must keep working if a network is (or
# stays) Public. Scope is limited by port, and both ports are only bound while
# lan-up.sh is running.
$rules = @(
    @{ DisplayName = 'UEPDATES frontend (TCP 4173)'; Port = 4173 },
    @{ DisplayName = 'UEPDATES dev server (TCP 5173)'; Port = 5173 },
    @{ DisplayName = 'UEPDATES WordPress (TCP 8080)'; Port = 8080 }
)

foreach ($rule in $rules) {
    Get-NetFirewallRule -DisplayName $rule.DisplayName -ErrorAction SilentlyContinue |
        Remove-NetFirewallRule

    New-NetFirewallRule `
        -DisplayName $rule.DisplayName `
        -Description 'UEPDATES LAN test: allows other devices to reach the dev stack. Remove when the test ends.' `
        -Direction Inbound `
        -Action Allow `
        -Protocol TCP `
        -LocalPort $rule.Port `
        -Profile Any `
        -Enabled True | Out-Null

    Write-Host ("rule: {0} -> inbound TCP {1} allowed (any profile)" -f $rule.DisplayName, $rule.Port)
}

# --- Network profile --------------------------------------------------------
# Every connected network that is not a domain network and not already Private
# is switched to Private. Windows remembers the choice per network (SSID).
$pending = Get-NetConnectionProfile |
    Where-Object { $_.NetworkCategory -ne 'DomainAuthenticated' -and $_.NetworkCategory -ne 'Private' }

if ($pending) {
    foreach ($profile in $pending) {
        Write-Host ("profile: {0} ({1}) was {2}, setting Private" -f $profile.Name, $profile.InterfaceAlias, $profile.NetworkCategory)
        Set-NetConnectionProfile -InterfaceIndex $profile.InterfaceIndex -NetworkCategory Private
    }
}
else {
    Write-Host 'profile: all connected networks are already Private'
}

Write-Host ''
Write-Host 'Current state:'
Get-NetConnectionProfile | Format-Table Name, InterfaceAlias, NetworkCategory -AutoSize
Get-NetFirewallRule -DisplayName 'UEPDATES*' |
    Get-NetFirewallPortFilter |
    ForEach-Object {
        $rule = $_ | Get-NetFirewallRule
        [pscustomobject]@{
            Rule    = $rule.DisplayName
            Port    = $_.LocalPort
            Enabled = $rule.Enabled
            Action  = $rule.Action
            Profile = $rule.Profile
        }
    } | Format-Table -AutoSize
