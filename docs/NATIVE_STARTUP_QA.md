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


### 2026-12-15 — Isolated locked native debug APK built
- Owner reports Java Temurin 17.0.20.1+1, successful Expo Android prebuild with no package.json changes and no reported lockfile diff; warning that expo-system-ui is needed for userInterfaceStyle. Record appearance warning; do not add dependencies during this validation gate.
- Gradle :app:assembleDebug completed successfully in 24m 14s, all 486 tasks executed, using requested arm64-v8a build settings in separate tokea-native-qa worktree. Owner-reported artifact app/build/outputs/apk/debug/app-debug.apk, 94106475 bytes, SHA-256 6795301537d821167af1aea3616977142965191ceaaed96d5aa2a014d53e58cb. Artifact bytes, ABI, manifest, signer and post-build lock hashes not yet independently verified; this is not proof of bitwise reproducibility or runtime compatibility. Both prior CI runs at b104ce9 passed (49576565188, 49576565231).
- Next: read-only ADB pull of every installed APK path into a unique local backup directory; verify original and candidate APK signatures and package/version/ABI metadata with SDK tools; verify candidate lock hashes and source revision. APK backup is not an app-data backup. No uninstall, clear data, downgrade, or install yet. After compatible signer/version checks, plan candidate Metro on separate port and in-place upgrade preserving app data, with rollback limitations documented. Worklets root cause, device QA, dependency/security/source audits and production gates remain open.


### 2026-12-15 — Recovery APK and signing compatibility verified; line endings reconciled
- Owner pulled one installed base.apk (94,106,455 bytes), SHA-256 8ed0c304a4e71e041c4706843340a05c5770611e9f93aa21ba7e31495ecfd68c, to local recovery directory. Both original and candidate apksigner outputs show the same V2 Android Debug signer SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. APK backup does not preserve app data or guarantee rollback of data-format changes. Keep backup private and intact.
- Owner build HEAD b104ce9aae042a6e15c136a5be4269d92cc6535c, no package.json or bun.lock diff. Reported local mobile lock SHA-256 c9de3c442f5f1967cd8156e01794d0895fd05eff608fa168ace05d5bec538adb initially differed from original uploaded LF bytes (5be2b7b988728fc857ca74bf844813241aa1fe0cb766084dd7ea3e27a3c67a98). Independently converted the authentic uploaded LF lockfile to CRLF and calculated exactly the owner-reported hash. No evidence of dependency content drift; no need to rewrite lockfile or rebuild on that account. Prior documentation commit f85e14b both CI workflows succeeded (49584065936, 49584065986).
- Next: confirm both APK package/versionCode metadata match and candidate includes arm64-v8a using SDK aapt; recheck artifact hashes. Start candidate Metro in separate worktree on port 8082 with loopback API 4400 and retain original Metro 8081. Only after metadata and candidate server checks succeed, use adb install -r on authorized test device (no uninstall, no -d, no app-data clear); test candidate against candidate Metro explicitly. Five cold starts, then functional checks. No install yet observed; Worklets root cause remains unknown. If install fails or behavior regresses, stop and inspect; recovery APK can restore code only if Android permits replacement, and does not restore data. Comprehensive audit and release gates remain open.


### 2026-12-15 — APK metadata compatibility and candidate connectivity confirmed
- Owner reports matching aapt metadata for backed-up original and candidate APKs: package com.tokea.social, versionCode 1, versionName 0.1.0, compile SDK 37 (platform 17), minimum SDK 24, target SDK 36, arm64-v8a. Previously reported signer certificates match. Candidate Metro on 8082 reports packager-status:running; API 4400 reports healthy; authorized Samsung A15 connected, 8082 reverse successful. Prior documentation commit a2e2a97 both CI workflows passed (49584742719, 49584742675).
- Next: recheck both artifact SHA-256 values, verify 8082 and 4400 forwarding and server health, then owner may install the candidate via adb install -r (no uninstall, downgrade or data clear). Confirm Success and run five cold starts explicitly connecting to candidate Metro 8082; check actual visible UI and candidate bundler activity. Test foreground resume and existing development functionality. Keep original APK and Metro 8081 for recovery; APK backup does not back up app data. No candidate installation or runtime result observed yet. Worklets root cause, comprehensive code and vulnerability audits and release readiness remain open.


### 2026-12-15 — Candidate APK functional device QA: 9/9 owner-reported passes
- Owner reports PASS for all nine candidate APK checks on Samsung Galaxy A15: app opens without white screen or Worklets error; profile picture displays correctly; Discover cards and drink banners load; Host a drink screen works; Requests and chat screens open; chat keyboard does not cover composer; Send current location works; resume after minimizing works; scrolling and navigation remain smooth.
- This is functional acceptance of the tested screens and actions, not independent verification of cross-device avatar synchronization, message delivery, location privacy, full end-to-end flows or repeated startup reliability. Separate adb installation success output, installed artifact identity check, five candidate cold-start results and candidate Metro bundling evidence have not yet been provided. Original APK 5/5 baseline remains distinct. Intermittent Worklets root cause is unconfirmed; no claim of permanent fix.
- Prior documentation commit fede94c passed both CI workflows (49585970535 and 49585970566) and Vercel. Next gate: capture five candidate cold starts against Metro 8082, verify actual visible UI and candidate bundling, compare Android activity timings to original baseline, and inspect Tokea-specific crash evidence on failure. Retain recovery APK and original checkout. Comprehensive source/dependency/security audit and production gates remain outstanding.


### 2026-12-15 — Candidate startup checkpoint accepted
Owner reports 5/5 candidate launches passed, final Android activity TotalTime 1583 ms / WaitTime 1588 ms, plus 9/9 functional checks. No Worklets recurrence reported. Only final timing available; no independent candidate APK digest from device or candidate bundler log. Existing recovery backup remains required. This accepts the tested native baseline, not permanent resolution of Worklets or full release QA.
