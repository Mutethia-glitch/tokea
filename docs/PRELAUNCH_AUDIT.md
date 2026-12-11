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
