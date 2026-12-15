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


### 2026-12-15 — Accepted APK cold-start baseline passed
- Owner's Samsung Galaxy A15 (SM-A155F), existing development APK and original Metro/API: 5/5 cold activity launches with Status ok and owner PASS after visible UI; Android TotalTime 1525, 1563, 1382, 1477, 1463 ms (mean 1482 ms, range 1382–1563). These measure activity launch, not JS/UI readiness. No Tokea fatal exception or Worklets string in supplied crash buffer. Older system audioserver SIGSEGV is not attributed to Tokea. USB authorization and local server connectivity recovered without installation changes. Intermittent Worklets cause remains unproven.
- Previous documentation commit 00ff5d2: both CI workflows completed successfully (48852188043, 48852187916), Vercel success. Next gate: build arm64 debug APK from committed lockfiles in a new detached worktree. Android directory is generated, not tracked; use Expo prebuild without install, inspect manifest/lock changes, stop on unexpected dependency changes. Keep original checkout, Metro, API and installed phone APK intact. Build only; no device install until APK/recovery/signing checks and separate candidate Metro plan. Full audit, vulnerability scan, production gates remain open.

## Locked native build — separate checkout, build only
From the original repository, fetch the audit branch and add a detached worktree at a new directory (e.g. C:\Users\promi\tokea-native-qa). Never use --force if it already exists. Verify Bun 1.4.4 and Node 24.19.0, Java and Android SDK. In the new worktree apps/mobile run `bun install --frozen-lockfile`, `bun run typecheck`, `bun run test:copy`, `bun run generate:icons`, `bunx --no-install expo prebuild --platform android --no-install`. Inspect git diff of package.json and bun.lock before building; do not accept dependency changes. Generated native project is not tracked. With ANDROID_HOME and ANDROID_SDK_ROOT pointing to local SDK, run Gradle wrapper from generated android directory: `./gradlew.bat :app:assembleDebug -PreactNativeArchitectures=arm64-v8a "-Dorg.gradle.jvmargs=-Xmx6g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8" --max-workers=1 --no-parallel --stacktrace`. Check success, APK path and SHA-256. Do not install until recovery/signing checks, candidate Metro and device test procedure are prepared. No claims of byte-for-byte reproducible native binaries; this is a locked-dependency build gate.
