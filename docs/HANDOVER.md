# Tokea technical handover — 2026-12-15

Repository: https://github.com/Mutethia-glitch/tokea
Active branch: feat/kenya-otp-gmail-photos-push-local
Current checkpoint: Pass 13, API/web dependency remediation promotion. Read PROGRESS.md, docs/PRELAUNCH_AUDIT.md, docs/DEPENDENCY_REMEDIATION.md and docs/NATIVE_STARTUP_QA.md before changing dependencies.

## Accepted baseline
- Windows original checkout C:\Users\promi\tokea; isolated native QA worktree C:\Users\promi\tokea-native-qa; Bun 1.4.4, Node 24.19.0, Java Temurin 17.0.20.1. Samsung Galaxy A15 SM-A155F.
- Tested native APK built at b104ce9 using locked dependencies. SHA-256 6795301537d821167af1aea3616977142965191ceaaed96d5aa2a014d53e58cb. Owner reports original and candidate 5/5 cold starts each, candidate functional QA 9/9, no Worklets recurrence. Root cause not established.
- Original recovery APK retained privately at C:\Users\promi\tokea-apk-backup-20261215-190408\base.apk; same debug signing certificate. Backup does not preserve app data. Keep it. Original Metro 8081, candidate Metro 8082, loopback API 4400. Do not uninstall, clear data, upgrade native stack or touch the local DB/secrets without a separate plan.

## Completed and verified
- All existing prototype and cross-platform frozen checks passed at a9cb44d. SMTP hardening and tests added at 44cf011; no live SMTP delivery tested.
- Audit baseline 58 advisory entries: web 33, API 23, mobile 2. ESLint 6408 errors/18 warnings originally. Targeted source fixes at a9cb44d cleared non-format errors; 6393 auto-fixable errors/18 warnings remain.
- Candidate run 49589480597: API candidate 0 advisories/152 packages, 14 test files passed. Web-followup 12 residual entries, zero critical, build/typecheck/20 tests passed. Exact artifact manifest/lock bytes verified using Git blob IDs and SHA-256. Promoted only the API and web candidates; no automatic fixes/ignored advisories.
- API now targets Nodemailer 10.1.4 and Sharp 0.35.6. Web Vite 8.1.6/Vitest 4.1.12 plus eight targeted overrides. See remediation doc for full list and hashes. Root CI aligned to Bun 1.4.4. Fresh post-promotion CI must pass before these changes are considered integrated. Production release remains blocked.

## Next engineer's tasks, in order
1. Verify all workflow jobs for the latest branch tip, not merely the green deployment. Confirm API advisory scan zero and web 12 residual. Inspect CI browser smoke, API integration/operational tests and Windows/Linux frozen install. Do not report success based on the candidate runs alone.
2. Web: remediate brace-expansion 1.x and 5.x, minimatch 3.x/10.x, and Zod 3.x/4.x with parent-specific compatible updates. Confirm registry availability, lock diff, peer compatibility, typecheck/build/tests/browser smoke. Avoid global major overrides.
3. Mobile: experimental minimatch 11.0.8 replaced two moderate advisories with one low; do not merge this experiment. Investigate patched compatible Expo fingerprint resolution or 11.0.10+ in isolated worktree, audit and compare native dependency inventory, test locked APK on phone before adoption.
4. Formatting: layout-only candidate failed native source-string regression check after root checks passed. Modernize whitespace-sensitive checks (starting with signOut welcome route) without weakening assertions; rerun formatting candidate, lint, native tests and full CI. Preserve intentional retry and static asset requires.
5. Complete file-by-file audit: mobile auth generation/session races and timeouts; API authentication, refresh tokens, authorization, DB transaction boundaries, identity/avatar/banner uploads, moderation, location privacy and error paths. Add behavioral regression tests, verify performance, and capture all findings in PROGRESS.md.
6. Production gates: live Kenyan OTP, SMTP delivery, production push project configuration, DB backup/retention/access controls, monitoring, privacy policy, asset/model-release rights, closed beta and Google Play compliance. No launch yet.

## Workflow and safety
Every meaningful change updates PROGRESS.md in the same commit; use atomic non-force updates and check branch head. Keep CI/advisory gates enabled, never invent package hashes or claim a scan is clean when it failed. Use isolated candidate checkouts and authentic Bun lockfiles. No secrets, private identity documents or production credentials in handover or GitHub logs. Current audit and device test results are bounded evidence, not full security assurance.
