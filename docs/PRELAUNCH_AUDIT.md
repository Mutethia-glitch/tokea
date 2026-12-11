# Tokea pre-launch audit — pass 1 (2026-12-11)

Baseline: owner-accepted Samsung build at `525f4e8`, documentation acceptance at `bd7613b`. CI 48841009756 and documentation baseline run 48842592811 passed all four jobs; Vercel passed for the UI patch. Do not upgrade the accepted device's Expo/React Native dependencies before recording installed versions.

## Verified evidence and scope
- Read the root, native and API package manifests, root ignore rules, native README, CI job steps/logs, API Vitest configuration, mobile auth/request handling, avatar storage and presentation, API avatar configuration/storage, chat server and profile screen. This is a focused first pass, not an exhaustive all-file audit.
- Existing CI runs web typecheck/build/Vitest/browser smoke, native typecheck/source tests/Android JS export, API compile/PostgreSQL migrations/integration and operational tests, Windows task fixtures. It does **not** build a native APK, run a Samsung instrumentation test or show a root ESLint step.
- Neither mobile nor API has a committed Bun/npm/Yarn lockfile at the baseline. Mobile uses wildcard screens/safe-area dependencies; CI resolves screens 4.31.0 and Expo 58.0.26, Router 58.0.35, RN 0.88.1, safe-area 5.11.1. CI reports React peer mismatch. The root has bun.lock. This is a reproducibility risk, not proof of the Worklets root cause.

## Findings and status
| Severity | Finding | Status |
|---|---|---|
| High | Previously synced local avatar can be uploaded again after deletion on another device. | Fixed: reconcile confirmed copy; never retry it as draft; remove local copy when server confirms absence. |
| Medium | Synced local avatar is preferred even when a newer server photo is available. | Fixed: confirmed copy prefers server photo; pending draft remains visible; confirmed copy hidden when server says absent. |
| High | Native/API dependency graphs not locked; native startup crash intermittent. | Open: capture installed graph before pinning; do not modify installed dependencies yet. |
| High | Production OTP/push/identity and asset permissions not cleared by local QA. | Open. |
| Medium | API generation/credential rotation and cross-device writes require deeper concurrency review, including unsynced draft conflicting with remote replacement and sign-out/network failures. | Open; no blanket safety claim. |
| Medium | Chat block policy for guests in the same room and message access during concurrent revocation need review against product policy. | Open; don't silently redefine group moderation. |
| Medium | Native CI validates JS export, not device startup or keyboard layout. | Open: repeat cold starts, device logs, native build reproducibility and integration tests. |

## Capture without altering the accepted installation
From apps/mobile: `node scripts/native-baseline.mjs`. It prints only package versions, tool versions, commit and lockfile hashes; no environment or credentials. Compare actual installed versions to CI. Save existing local lockfiles before any install; inspect and commit verified lockfiles in a dedicated patch, then use frozen installs. Do not run expo install --fix, upgrade packages, clear native builds, or regenerate Android until a reproducible recovery baseline is captured. Exact Worklets cause is not established.

## Validation and next pass
New behavioral avatar-policy assertions run via existing native test:copy. Full replacement CI and two-device deletion/replacement/offline draft tests pending. No native or API runtime changes required for the policy patch; no dependency changes. Next: dependency pinning from real lockfiles, auth/session concurrency and API authorization audit, operational/security tests, production environment and closed beta. Complete repository inventory and full lint/dependency vulnerability scan remain outstanding; connector access is not equivalent to a local full checkout.

## Pass 2 — Owner-installed baseline and exact direct package pins
- Pass 1 CI 48843879037 passed all four jobs and Vercel. Physical cross-device avatar regression still unverified.
- Owner diagnostic at 9b12701 confirms Node v24.19.0, no mobile/API lockfiles, root lock SHA-256 recorded in apps/mobile/native-baseline.json; Bun subprocess probe returned null (not proof Bun is missing). Native package versions are recorded verbatim in that file.
- Pin 17 observed direct mobile dependencies/devDependencies to their already-installed versions. @types/react was not measured locally and remains unchanged. Reanimated 4.8.0, Worklets 0.14.0 and gesture-handler 3.5.0 were observed as installed peers, not explicitly added or overridden. This manifest is NOT a lockfile; transitive versions can still drift and fresh CI resolution may differ.
- CI previously resolved Expo Router 58.0.35, screens 4.31.0, notifications 58.1.11, file-system 58.0.17, secure-store 58.0.4 instead of owner's versions. Do not infer Worklets cause from version differences alone.
- Extended native-baseline.mjs with optional --full installed-package inventory (mobile/API/root, versions and relative package paths only; no environment or credentials). Run with Node after pulling this patch, without package installation. Save the report outside repository and provide it for comparison. Capture PowerShell bun --version separately. Actual lockfile generation and frozen install tests must occur in a disposable checkout or CI, NOT the accepted installation. Lockfile resolution and repeat native cold-start tests remain required before release.

## Pass 3 — Full installed inventory and isolated lockfile candidates
- Pass 2 CI 48844600023 and Vercel passed. Owner uploaded full inventory at 5b1f601; parsed 539 mobile records (472 names, 32 multi-version names), 73 API records (73 names), zero root records. Root install not assessed. Node 24.19.0, Bun 1.4.4 confirmed directly in PowerShell. Single observed React, Worklets and Reanimated package versions in mobile; actual native APK binary matching remains unverified. React 19.3.0 vs React DOM 19.3.1 warrants checking peer constraints, not automatic upgrade/downgrade. Metro 0.87.1 and select native tooling versions recorded.
- Pinned measured @types/react 19.3.0 and all 11 existing API direct dependencies/devDependencies. Added exact declarations for three already installed native peer packages: Reanimated 4.8.0, Worklets 0.14.0, Gesture Handler 3.5.0. No modifications to existing node_modules, native APK or API process. New manifest still needs CI and fresh install validation.
- Added compare-native-baseline.mjs to compare name/version sets across installed inventories and flag missing/changed/duplicate critical native versions; path reshuffling and platform-specific differences are not automatically treated as security failures. This is not a full dependency graph or vulnerability analysis.
- Generate authentic mobile and API bun.lock with Bun 1.4.4 in a separate git worktree, then frozen-install and compare the resulting --full report against the original. Do not fabricate integrity hashes or flatten multiple transitive versions into global overrides. Candidate lockfiles and full diff must be reviewed before commitment; use clean CI builds and verify cross-platform install. Keep the accepted checkout, APK, local credentials, database and Metro untouched. Do not run API database tests against owner data; use CI isolated PostgreSQL. No claim of Worklets root cause resolution.
