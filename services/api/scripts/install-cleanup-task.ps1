# Local development only: runs as the current signed-in user, not SYSTEM.
# Run from services/api in ordinary PowerShell. No credentials copied to task.
$ErrorActionPreference = 'Stop'
$name = 'Tokea-Identity-Cleanup'
$api = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$bun = (Get-Command bun.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
if (-not (Test-Path (Join-Path $api '.env.local') -PathType Leaf)) {
    throw 'Missing services/api/.env.local.'
}
if (Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue) {
    throw 'Cleanup task already exists. Inspect it or explicitly unregister it before reinstalling.'
}
Push-Location $api
try {
    & $bun --env-file=.env.local scripts/run-monitored-cleanup.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Cleanup preflight failed; task not installed.' }
} finally { Pop-Location }

$action = New-ScheduledTaskAction -Execute $bun -Argument '--env-file=.env.local scripts/run-monitored-cleanup.mjs' -WorkingDirectory $api
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 3) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$principal = New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $name -TaskPath '\' -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Tokea local identity retention, every five minutes while signed in. No real ID intake.' | Out-Null
Start-ScheduledTask -TaskName $name -TaskPath '\'
Write-Host 'Installed and requested first scheduled run. Verify task result and heartbeat; registration alone is not proof.' -ForegroundColor Green
