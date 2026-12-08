# Local development only: runs as the current signed-in user, not SYSTEM.
# Run from services/api in ordinary PowerShell. No credentials copied to task.
param(
    [string]$BunPath
)
$ErrorActionPreference = 'Stop'
$name = 'Tokea-Health-Monitor'
$api = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
# Bun may be exposed as an npm/PowerShell shim rather than bun.exe on PATH.
# The caller can pass the actual process.execPath from a working Bun session.
if (-not $BunPath) {
    $command = Get-Command bun.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) {
        $BunPath = $command.Source
    } else {
        $command = Get-Command bun -ErrorAction SilentlyContinue
        if ($command) {
            $BunPath = (& bun -e 'console.log(process.execPath)' | Select-Object -Last 1)
            if ($LASTEXITCODE -ne 0) { throw 'Bun executable discovery failed.' }
        } else {
            throw 'Bun not found in this shell. In the working Bun terminal, resolve bun -e "console.log(process.execPath)" and pass -BunPath.'
        }
    }
}
if (-not $BunPath -or -not [System.IO.Path]::IsPathRooted($BunPath) -or -not (Test-Path -LiteralPath $BunPath -PathType Leaf)) {
    throw 'BunPath must be the full path to an existing Bun executable.'
}
$bun = (Resolve-Path -LiteralPath $BunPath).Path
if ([System.IO.Path]::GetExtension($bun) -ine '.exe') {
    throw 'BunPath must resolve to an .exe, not a shell shim.'
}
# Avoid embedded JavaScript quotes crossing Windows PowerShell 5.1 native argument parsing.
$version = & $bun --version
if ($LASTEXITCODE -ne 0 -or -not ($version -match '^\d+\.\d+\.\d+')) {
    throw 'The selected executable did not identify itself as Bun.'
}
if (-not (Test-Path (Join-Path $api '.env.local') -PathType Leaf)) {
    throw 'Missing services/api/.env.local.'
}
if (Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue) {
    throw 'Monitoring task already exists. Inspect it or explicitly unregister it before reinstalling.'
}
Push-Location $api
try {
    & $bun --env-file=.env.local scripts/run-health-monitor.mjs --check
    if ($LASTEXITCODE -ne 0) { throw 'Monitoring preflight failed; task not installed.' }
} finally { Pop-Location }

$action = New-ScheduledTaskAction -Execute $bun -Argument '--env-file=.env.local scripts/run-health-monitor.mjs --run' -WorkingDirectory $api
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 3) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal = New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $name -TaskPath '\' -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Tokea local health monitoring every five minutes while signed in. Email opt-in only.' | Out-Null
Start-ScheduledTask -TaskName $name -TaskPath '\'
Write-Host 'Installed and requested first monitoring run. Verify task result and monitor status; registration alone is not proof.' -ForegroundColor Green
