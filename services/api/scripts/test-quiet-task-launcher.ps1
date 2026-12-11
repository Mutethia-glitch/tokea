# Windows-only test, no scheduled tasks, credentials, DB or actual photos.
$ErrorActionPreference = 'Stop'
foreach ($name in @('quiet-task-action.ps1','update-quiet-tasks.ps1','install-cleanup-task.ps1','install-health-monitor-task.ps1')) {
    $tokens = $null
    $errors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $PSScriptRoot $name),[ref]$tokens,[ref]$errors)
    if ($errors.Count -gt 0) { throw "PowerShell syntax check failed: $name" }
}
$bun = (& bun -e 'console.log(process.execPath)' | Select-Object -Last 1)
if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $bun -PathType Leaf)) { throw 'Bun not found.' }
$root = Join-Path ([IO.Path]::GetTempPath()) ("Tokea quiet test " + [Guid]::NewGuid().ToString("N"))
try {
    New-Item -ItemType Directory -Path (Join-Path $root 'scripts') | Out-Null
    Copy-Item (Join-Path $PSScriptRoot 'run-quiet-task.vbs') (Join-Path $root 'scripts')
    Set-Content -LiteralPath (Join-Path $root '.env.local') -Value 'TOKEA_QUIET_FIXTURE=fictional'
    Set-Content -LiteralPath (Join-Path $root 'scripts\run-monitored-cleanup.mjs') -Value 'if(process.env.TOKEA_QUIET_FIXTURE!=="fictional" || !process.cwd().includes("Tokea quiet test")) process.exit(9); process.exit(0);'
    Set-Content -LiteralPath (Join-Path $root 'scripts\run-health-monitor.mjs') -Value 'if(process.env.TOKEA_QUIET_FIXTURE!=="fictional" || process.argv[2]!=="--run") process.exit(9); process.exit(7);'
    $hostExe = Join-Path ([Environment]::SystemDirectory) 'cscript.exe'
    $launcher = Join-Path $root 'scripts\run-quiet-task.vbs'
    & $hostExe //B //NoLogo $launcher $bun cleanup
    if ($LASTEXITCODE -ne 0) { throw 'Cleanup exit status not propagated.' }
    & $hostExe //B //NoLogo $launcher $bun monitor
    if ($LASTEXITCODE -ne 7) { throw 'Monitor failure exit status not propagated.' }
    & $hostExe //B //NoLogo $launcher $bun invalid
    if ($LASTEXITCODE -ne 2) { throw 'Invalid mode not rejected.' }
    $guiHost = Join-Path ([Environment]::SystemDirectory) 'wscript.exe'
    foreach ($case in @(@{Mode='cleanup';Code=0},@{Mode='monitor';Code=7},@{Mode='invalid';Code=2})) {
        $arguments = '//B //NoLogo "{0}" "{1}" {2}' -f $launcher,$bun,$case.Mode
        $process = Start-Process -FilePath $guiHost -ArgumentList $arguments -Wait -PassThru
        if ($process.ExitCode -ne $case.Code) { throw "GUI launcher exit status mismatch for $($case.Mode)." }
    }
    Write-Host 'PASS: quiet launcher loads local env, runs from correct directory and propagates success/failure through both hosts.'
} finally {
    Remove-Item -LiteralPath $root -Recurse -Force
}

# Expected nonzero native exit codes were asserted above; do not leak them to CI.
exit 0
