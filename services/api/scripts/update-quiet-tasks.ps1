# Change only the actions of the two existing local tasks, never disable them.
# Run under the same Windows user who installed the tasks.
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'quiet-task-action.ps1')
$api = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$specs = @(
    @{ Name='Tokea-Identity-Cleanup'; Mode='cleanup'; Args='--env-file=.env.local scripts/run-monitored-cleanup.mjs' },
    @{ Name='Tokea-Health-Monitor'; Mode='monitor'; Args='--env-file=.env.local scripts/run-health-monitor.mjs --run' }
)
$changes = @()
foreach ($spec in $specs) {
    $task = Get-ScheduledTask -TaskName $spec.Name -TaskPath '\'
    if ($task.State -ne 'Ready') {
        throw "$($spec.Name) is not Ready. Do not stop it; rerun after the current execution."
    }
    $actions = @($task.Actions)
    if ($actions.Count -ne 1) { throw "Unexpected actions for $($spec.Name)." }
    $old = $actions[0]
    if ($old.WorkingDirectory.TrimEnd('\') -ine $api.TrimEnd('\')) {
        throw "Unexpected working directory for $($spec.Name)."
    }
    if ($old.Arguments -eq $spec.Args -and [IO.Path]::GetFileName($old.Execute) -ieq 'bun.exe') {
        $new = New-TokeaQuietTaskAction -BunPath $old.Execute -ApiPath $api -Mode $spec.Mode
        $changes += @{Name=$spec.Name;Old=$old;New=$new}
    } elseif ([IO.Path]::GetFileName($old.Execute) -ieq 'wscript.exe' -and
        $old.Arguments -match '^//B //NoLogo "([^"]+)" "([^"]+)" (cleanup|monitor)$') {
        $existingBun = $Matches[2]
        $expected = New-TokeaQuietTaskAction -BunPath $existingBun -ApiPath $api -Mode $spec.Mode
        if ($old.Execute -ine $expected.Execute -or $old.Arguments -cne $expected.Arguments) {
            throw "Unexpected quiet action for $($spec.Name)."
        }
        Write-Host "$($spec.Name): already configured for quiet execution."
    } else {
        throw "Unexpected action for $($spec.Name); no changes made."
    }
}
$applied = @()
try {
    foreach ($change in $changes) {
        $current = Get-ScheduledTask -TaskName $change.Name -TaskPath '\'
        if ($current.State -ne 'Ready') { throw "$($change.Name) started running; rerun after completion." }
        Set-ScheduledTask -TaskName $change.Name -TaskPath '\' -Action $change.New | Out-Null
        $applied += $change
        Write-Host "$($change.Name): quiet action installed."
    }
} catch {
    foreach ($change in $applied) {
        try { Set-ScheduledTask -TaskName $change.Name -TaskPath '\' -Action $change.Old | Out-Null }
        catch { Write-Warning "Could not restore action for $($change.Name); inspect task manually." }
    }
    throw
}
Write-Host 'PASS: both task actions configured for quiet execution. Verify next scheduled runs and heartbeats.'
