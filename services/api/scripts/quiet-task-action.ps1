# Shared action factory; no task registration or configuration changes on import.
function New-TokeaQuietTaskAction {
    param(
        [Parameter(Mandatory=$true)][string]$BunPath,
        [Parameter(Mandatory=$true)][string]$ApiPath,
        [Parameter(Mandatory=$true)][ValidateSet('cleanup','monitor')][string]$Mode
    )
    $ErrorActionPreference = 'Stop'
    $bun = (Resolve-Path -LiteralPath $BunPath).Path
    $api = (Resolve-Path -LiteralPath $ApiPath).Path
    $launcher = Join-Path $api 'scripts\run-quiet-task.vbs'
    $wscript = Join-Path ([Environment]::SystemDirectory) 'wscript.exe'
    if ([IO.Path]::GetExtension($bun) -ine '.exe' -or
        -not (Test-Path -LiteralPath $bun -PathType Leaf) -or
        -not (Test-Path -LiteralPath $launcher -PathType Leaf) -or
        -not (Test-Path -LiteralPath $wscript -PathType Leaf)) {
        throw 'Bun executable or Windows Script Host launcher unavailable.'
    }
    if ($bun -match '["%]' -or $launcher -match '["%]') {
        throw 'Unsupported quote or percent character in launcher path.'
    }
    New-ScheduledTaskAction -Execute $wscript -Argument ('//B //NoLogo "{0}" "{1}" {2}' -f $launcher,$bun,$Mode) -WorkingDirectory $api
}
