# Native startup stabilization — baseline gate

## Scope and precautions
Use the existing accepted Samsung development APK (com.tokea.social) and original working checkout, not the candidate worktree. Do not install, upgrade, prebuild, uninstall, clear app data or run a different Metro dependency graph yet. Existing API and Metro must be running; keep the phone unlocked. A force-stop terminates app processes but does not clear app storage. Finish any unsent user action before testing. This is a local development test only. No production credentials or real identity submissions.

## Cold-start test (PowerShell)
Use a separate terminal. Check adb devices -l locally; exactly one authorized device should be connected (disconnect emulator or select serial locally if more than one). Verify http://127.0.0.1:8081/status returns packager-status:running and API healthz responds before proceeding.

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb reverse tcp:8081 tcp:8081
& $adb reverse tcp:4400 tcp:4400
1..5 | ForEach-Object {
    Write-Host "Cold start $_ of 5"
    & $adb shell am force-stop com.tokea.social
    & $adb shell am start -W -a android.intent.action.VIEW -d "tokea://?__expo_url=http%3A%2F%2F127.0.0.1%3A8081" -p com.tokea.social
    if ($LASTEXITCODE -ne 0) { throw "Launch command failed" }
    Read-Host "Wait for the actual Tokea screen; enter PASS or FAIL" | ForEach-Object {
        if ($_ -ne "PASS") { throw "Stop: record the failed launch" }
    }
}
```
PASS means real Tokea screen renders without white screen, crash, red error or Dev Client stuck loading. Activity launch status alone does not prove readiness. Record number passed. On failure, stop testing and inspect adb logcat -b crash -d -t 200 locally, looking for a new com.tokea.social FATAL EXCEPTION / WorkletsModule / JavaScript context error from the failed launch. Share only relevant stack trace, excluding unrelated apps, personal data, tokens or credentials. Do not clear global logs.

## After baseline
The accepted APK's repeated startup test is not proof of a locked native rebuild. Build with exact lockfiles from a separate clean worktree, capture Android SDK/JDK/Gradle details, preserve the existing development APK and avoid overwriting device state until the new artifact and installation plan are checked. Compare new cold-start results to baseline; test foreground/background resume, sign-in, message composer and location permission. Investigate genuine crash evidence instead of guessing or upgrading packages. No production release until native runtime, security, privacy and operational checks pass.
