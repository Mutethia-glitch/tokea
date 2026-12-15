# Tokea — Development Progress

**Project:** Tokea (formerly named Explore in early blueprint)  
**Last updated:** 2026-12-15  
**Current milestone:** Pass 23: end-of-session handover; all 58 original dependency advisory entries cleared in committed scans, functional CI passed. Windows and Linux frozen validation passed; Windows log includes unchanged-lock check. Next: syntax-aware native regression assertions, formatting and full audit.
**Repository:** https://github.com/Mutethia-glitch/tokea  
**Design source:** GitHub native app remains the implementation authority. Owner approved the Tokea Mobile UI Concept in Lovable (project fe9b6fa2-db40-4266-b91e-32d8324444b1) as the exact visual reference for welcome, request-to-join and shared action styling; retain real API and gates, not prototype data.

## Working agreement

**Update this file as part of every major feature, architectural change, milestone, deployment, security/privacy decision, or significant bug fix.** Update its date, status, checklist, outstanding blockers, and a dated changelog entry in the *same commit* as the change. Do not claim features tested unless they actually passed.

## Current status

| Area | Status | Notes |
| --- | --- | --- |
| Blueprint and scope | Reviewed | Adults-only Kenya social discovery; no dating, alcohol commerce, payments, or AI matching |
| Visual design | **M8 native redesign code + CI passed; owner emulator approval pending** | React Native/Expo implementation is authoritative. Original paired-glasses logo, purple palette, one-line adult age card and all real app behaviors preserved; Lovable is a separate optional, fictional-data concept only |
| Discover + filters | **M3 verified** | 14 drink categories including Muratina and spirits; grouped hosting/filter controls, themed card banners and mobile browser checks passed |
| Onboarding + profile | **Age-verification screen visually accepted by owner on emulator (2026-12-07)** | Owner confirmed screen is fine after UI fixes; no claim about actual ID review, photo upload, or age approval. First-run welcome and OS launcher icon still need device checks |
| Host/create session | **M5 native + API source tested** | Real signed-JWT host endpoint and native form; account provider not yet configured |
| Join requests | **M5 native + API source tested** | Authenticated requests and server-only host decisions, durable inbox events; no live users yet |
| Session chats | **M5 native + API source tested** | PostgreSQL messages restricted to accepted members; live realtime and phone notifications pending |
| Profile + appearance | **M2 photo UX verified** | Browser-local cropped profile photo choose/change/remove, photo persistence and avatar rendering; no server upload |
| Safety | **M6 source in review** | Signed-in unverified accounts can browse, but server blocks hosting, joining and chats; ID+selfie encrypted at rest and deletions attempted on review/expiry |
| React web build | **Verified in CI** | Bun install, TypeScript, Vite/Nitro production build and 16 Vitest tests passed in GitHub Actions run #8 (2026-11-17) |
| Hosted web demo | **Vercel deployment READY** | https://tokea-demo.vercel.app · SSO protection enabled · browser routes not yet independently smoke-tested |
| Production backend | **M7 sandbox OTP/login verified locally** | PostgreSQL 18, 13 migrations, API health ok; SMS received in AT sandbox and OTP verified to JWT; ageVerified=false. Not production |
| Native push notifications | **In-app UI and OS consent implemented; OS delivery unverified** | One-time native OS permission prompt, in-app inbox opens Profile age reminder, read-all clears bell. Push delivery still needs EAS ID, APNs/FCM, secure backend and device test |
| Native iOS/Android | **M8 redesign source checks passed; recheck on owner's emulator** | Redesigned Discover, Profile, Requests, Chats, Notifications, welcome/login, Host, session, manual age-review and privacy screens. Requires `bun install` for Ionicons + Expo font, Metro restart, screen screenshots and owner visual acceptance |
| Kenya legal review | **Pre-launch blocker** | Updated draft privacy notice for ID/selfie, restricted admin review, metadata and deletion; mandatory DPIA/ODPC legal review and 24h deletion assurance before live collection |

## Immediate next steps

- [x] Single Add place input with allowlisted public area; host location chooser supports explicit one-time GPS, saved venue, or full Google Maps link/name pasted after external selection; replace latest pinned location without exposing old coordinates. No background tracking, paid Maps API, new native dependency or migration.
- [ ] CI and emulator QA pending; Google Maps short links are not imported automatically. Verify foreground permission, denial, full link selection, replacement, guest access and expiry.

- [x] Harden native chat refresh versus sends, retain history during transient failures, fence stale mutation responses, expose retry, disable unavailable location actions, and add HTTP host-before-approval/reopen/idempotent-location regression assertions. No native dependencies or migrations changed.
- [ ] CI and owner emulator validation pending; original device failure root cause not confirmed. Full repository audit remains open.

- [x] Repair owned chat visibility, private location pre-share, request eligibility/expiry, chat keyboard and obsolete photo credit. Exact owner photo now committed. Correct previous FlatList header type error.
- [ ] Verify CI, rebuild API and reload Metro; test existing hosted meetups and a separate approved test guest through requests/accept/decline/cancel, earlier history, shared location and keyboard. No live device QA yet.

- [x] Received correct owner Muratina photograph, prepared local JPEG source patch with metadata omitted, updated local preparation/credit wiring; actual asset installation and rendering pending. Confirm publication rights before release.
- [ ] Verify host/guest history and persistent location controls on emulator, including legacy posts and late joiners. CI pending.

- [x] Native host location control stays visible before guest approval and after sharing, with legacy venue input, pinned shared location and earlier message pagination. Regression assertions added; device QA pending.

- [x] Add backend host location state, legacy venue-on-send and cursor history; regression tests for late approved guests and >50 messages.
- [ ] Wire native persistent location action, pinned link/history and supplied photo; CI/device QA pending.

- [x] Standardize spacing, card padding, input and button sizes, chip gaps and metadata wrapping across native screens.
- [ ] Verify CI and emulator on small screen/large text, keyboard and bottom navigation; receive correct Muratina photo before bundling replacement.

- [x] Implement host-entered venue/area, free named Maps link after accepted guest, existing chat directions, and remove paid Places routes and UI. No Google configuration required.
- [ ] Verify CI, apply 0019/0020 if not applied, restart API and reload Android, test named venue approval/sharing and optional approximate area. Confirm no provider billing or search dependence.

- [x] Replace external Maps search with in-app Google Places type-ahead and selected-result details; keep server-only credentials, age-gated endpoints and provider disabled by default.
- [ ] Verify CI and emulator; review provider terms, permitted venue-data retention and distance calculation/other map use, configure restricted Google Cloud key, quotas and billing only with owner authorization. No live lookup yet.

- [x] Remove manual latitude/longitude fields, state and instructions; hosts select venues from search results with Add place +. Maps remains a reference for venue names; no automatic external Maps import. CI/device validation pending.

- [x] Implement owner-requested central Host (+) action between Requests and Chats and remove Discover promotion; retain age-verification gate and profile meetup management.
- [ ] Verify latest CI and emulator five-tab layout; verify Host opens form for approved users, routes unverified users to age verification, and leaves Discover uncluttered.

- [x] Owner reported migration 0018 applied locally. Both final feature/documentation CI workflows passed (48312614190/48312599563).
- [ ] Complete local API typecheck/build/health checks, rebuild Android with new Expo Location module and verify requested UI/behaviour on emulator.

- [x] Owner reported Android bundle completed, app opens and age-verification buttons work (2026-12-09). Native upload/submit not yet reported. Inspect local package/lockfile diff to reconcile any development client install.
- [ ] Use clearly fictional images for mobile upload and decline test, then verify file/reference/deletion queue cleanup and unverified account gating. Never approve real accounts based on fictional photos; synthetic approval/eligibility tested separately in isolated fixtures.

- [x] Owner confirmed local monitor recovery after API outage, all checks healthy at 18:42:06.921Z, no email delivered. Corrected quiet launcher CI passed all eight jobs (48132861409/48132847082).
- [ ] Confirm absence of desktop popups and post-recovery automatic scheduler exit results. Resume Android Metro and synthetic-only identity upload/review/deletion QA.

- [x] Owner confirmed both quiet task actions installed, Ready, using system wscript.exe after resolving access denied and active-task guard.
- [ ] Verify next automatic runs, exit codes and current heartbeats under quiet launcher; confirm no recurring console popups. Resume Metro troubleshooting and synthetic-only mobile QA thereafter.

- [ ] Quiet task upgrade owner attempt: cleanup action update reported success, health monitor `Set-ScheduledTask` denied (0x80070005). Script attempts rollback; owner to rerun using elevated PowerShell under same account and verify actual actions, automatic results and no popups. No task disablement reported; rollback not independently verified.

- [x] Owner confirmed emulator detected by adb and Tokea package installed; Metro connection still pending. Reported periodic console popups consistent with scheduled cleanup/monitor jobs.
- [x] Quiet task source: synchronous windowless launcher propagates Bun exit code; independent cleanup child uses windowsHide; new installers use quiet action. Upgrade validates both existing tasks and changes only actions, preserving schedule and principal. No task disabled or credentials changed.
- [ ] Owner pulls and runs quiet action upgrade; verify both automatic task results/heartbeats and no popup over subsequent cycles. Windows launcher CI pending; then resume Metro and synthetic Android QA.

- [x] Enabled-state scheduled cleanup and monitoring passed: 17:16:23 and 17:17:23 EAT respectively, both exit 0, zero missed runs, fresh cleanup/monitor heartbeats; mail disabled. Owner-reported results, no actual photos processed.
- [ ] Synthetic-only Android end-to-end upload, admin review, encrypted file deletion and eligibility QA. Use fictional fixtures, no actual identity documents; pause intake after controlled testing until applicable production gates resolved.

- [x] Owner confirmed enabled-state standalone cleanup and read-only monitor: `PASS: independent identity cleanup finished.` and `PASS: all local operational checks healthy.` No alert sent. No actual identity uploads reported.
- [x] Both automatic scheduled tasks and persisted healthy status verified after activation.
- [ ] Synthetic mobile upload/review/deletion pending; pause intake if controls fail while keeping retention running.

- [x] Owner confirmed local API runtime identity intake enabled (`identityIntakeDisabled=False`, `identityIntakeMode=enabled`). No actual identity upload reported. This is controlled local test mode only, not production authorization.
- [x] Enabled-state independent cleanup and read-only health monitor passed.
- [ ] Automatic scheduled execution under enabled intake and synthetic mobile upload/review/deletion pending. Backup exclusion, key custody, applicable regulatory requirements and production controls remain open.

- [x] Owner supplied Windows ACL output and Git ignore matches for private verification directory and `.env.local`; private directory has current account and SYSTEM only; env file inherits current account, SYSTEM and Administrators. No secret values or real documents supplied.
- [ ] Owner confirms backup/sync exclusion and key custody; perform controlled local enabled-state test with fictional materials only, verify runtime intake mode, both scheduled worker/monitor results and rollback. No actual data processing or public production rollout authorized by this test; applicable legal/ODPC requirements and external alerting remain outstanding.

- [x] Owner confirmed all eight local activation preflight checks PASS after directory/key provisioning; no key or document content shared. Intake remains disabled and audit purge disabled/hold ON.
- [x] Listed private directory and `.env.local` NTFS permissions and Git ignore matches verified from owner output.
- [ ] Backup/sync exclusions, key custody, synthetic-only enabled-state test and applicable regulatory/production controls remain open.

- [x] Activation preparation `2443f81` passed all six CI jobs in runs 48069097856 and 48069073515. Owner preflight confirmed six of eight checks passed; private storage directory and separate encryption key NOT READY. No open cases or pending deletion jobs; both independent heartbeats healthy, API intake disabled and audit hold ON.
- [ ] Provision a dedicated private local folder and separate 32-byte key without exposing or overwriting existing secrets; restrict Windows ACLs, verify backup/sync exclusion, rerun preflight while intake OFF. No live collection until applicable regulatory and operational gates are confirmed.

- [x] Owner reported privacy adviser approval of supplied M11 documents and requested identity collection activation on 2026-12-08. Recorded as reported approval, not independent legal/ODPC verification. No actual environment changed.
- [x] Activation preparation source: independent cleanup no longer depends on disabled intake; explicit expected monitor mode compares actual config and runtime mode; enabled expectation demands directory/key; read-only activation check added. CI pending. Keep local flag OFF until checks/authorization confirmed.
- [ ] CI, local rebuild/restart with intake OFF, run activation readiness check, verify private storage ACL/key and external/operational alert readiness, establish applicable regulatory filing/lead time and controlled pilot scope. Do not assume approved documents alone authorize live collection. M12 rights intake code not committed in interrupted turn; continue separately.

- [x] M11 phase 6 draft privacy/DPIA readiness package committed under `docs/privacy-readiness/`, updated draft privacy policy and technical launch checklist. No legal conclusion, filing, risk acceptance or production activation. Legal sources checked 2026-12-08; some direct source pages inaccessible, counsel must verify current rules and procedures.
- [ ] Owner confirms legal entity, registration applicability, turnover/headcount, privacy lead/contact and vendor/hosting details; qualified Kenyan adviser reviews lawful basis, DPIA necessity/60-day submission, child handling, transfer conditions and retention. No filing or approval yet.
- [ ] Resolve NO-GO gates: minimal age-assurance choice, pre-collection child screening, versioned consent and withdrawal, rights/appeals/restriction/scoped erasure and retention sweeps; production storage/role/MFA, independent monitoring/alert delivery, incident drill and physical-device QA. Do not enable intake or purge.

- [x] M11 phase 5 local automatic recurrence verified: owner reported 16:02:23 EAT automatic run after 15:57:22 EAT, exit 0, zero missed runs, healthy updated monitor completion 13:02:24.435Z and email disabled. Local monitoring phase complete; no production monitoring or live email delivery claimed.
- [x] M11 phase 6 draft privacy/DPIA readiness documentation prepared; owner/legal review and all production gates remain open. No compliance claim or real intake.

- [x] Owner confirmed first observed scheduled monitoring execution: LastRunTime 2026-12-08 15:57:22 EAT, LastTaskResult 0, next 16:02:22 EAT, zero missed runs; monitor healthy at 12:57:23.537Z, email disabled; cleanup heartbeat healthy at 12:56:24.817Z.
- [x] Later automatic monitoring run confirmed; completion timestamp advanced and monitor healthy. Independent cleanup heartbeat confirmed on the preceding check. Close phase 5 locally; proceed to phase 6 privacy/DPIA readiness.

- [x] Owner confirmed stateful API outage ALERT and RECOVERY previews with email disabled; recovery returned all local operational checks healthy. Installer preflight passed, `Tokea-Health-Monitor` installed, and both monitoring/identity cleanup tasks listed Ready.
- [x] Corrected status, scheduled execution, independent cleanup heartbeat and later automatic monitoring recurrence verified.

- [x] Owner verified deliberate local API outage detection (`api_unavailable`) and recovery (all checks healthy) using read-only monitor; no alert sent.
- [x] Local alert/recovery previews and separate task installation confirmed; both tasks Ready.
- [x] Scheduled result/status and automatic recurrence confirmed.

- [x] M11 phase 5 CI: all six jobs passed (48062587474/48062577318), including synthetic monitor outage/alert transitions and prior regressions. Owner confirmed `--check` reports all local operational checks healthy, no alert sent.
- [x] Owner verified read-only API-down detection and recovery.
- [ ] Local stateful alert previews, separate monitoring scheduled task and automatic recurrence still pending; no live email during drill.

- [x] M11 phase 5 source: independent read-only API/runtime policy, PostgreSQL, retention queue, private store/key configuration and heartbeat checks; coarse state, stale status, deduplicated incident/recovery previews and explicitly opt-in Gmail transport; separate Windows task and synthetic CI failure/recovery regression. No live email or actual production infrastructure provisioned.
- [x] CI and owner read-only local monitor passed. API runtime policy endpoint reached; individual rebuild logs not separately supplied.
- [x] Deliberate API-offline detection and recovery passed read-only monitor.
- [ ] Stateful alert previews, separate monitoring task and recurrence pending. External always-on monitoring and actual email delivery still require separate approval and verification.

- [x] M11 phase 4 corrected CI: all six jobs passed on `7221017` (48061309105/48061298801). Owner completed six manual dashboard checks and reported read-only session readiness after sign-out: zero active staff sessions, two security events, intake OFF, audit deletion disabled/hold ON. Local phase verified; individual security event types not separately queried.
- [x] M11 phase 5 monitoring source and regression tests implemented; verification pending. External always-on service and actual alert delivery remain deployment gates.

- [x] Owner verified migration 0017/read-only readiness: zero active sessions/events, intake OFF, audit deletion disabled and global hold ON.
- [x] Initial CI: signed HTTP tests including revocation/expiry passed; 42 of 44 API tests passed, two old direct integration assertions expected 403 for mismatched email/session and received 401. Corrected assertions and separately tested a genuine valid Google session addressed to another email is denied 403. No authentication checks weakened.
- [x] Corrected CI passed and owner confirmed Google login, owner dashboard and sign-out readiness. Local API served dashboard; individual rebuild output not separately supplied.

- [x] M11 phase 4 source: staff-specific 15-minute signed tokens linked to active database sessions and Google subject, server-side logout, owner-only reviewer revocation, invalidation on membership changes, invitation acceptance bound to Google session, sensitive decision transaction recheck, minimal security event audit and browser image cleanup. No new staff grants or real intake. Synthetic HTTP regressions added.
- [x] CI and owner migration 0017/readiness/Google sign-in and sign-out checks passed. Production MFA/SSO policy, event retention, selective holds and incident response remain open.

- [x] Corrected audit retention source `bbcbd9f` passed all six CI jobs (47923061810/47923045828), including restricted operator, disabled policy, global hold, batch cap, transactional evidence and replay tests. Owner previously confirmed dormant local schema and subsequently API health; corrected local migration/build output not separately reported.
- [x] M11 phase 4 reviewer access hardening locally verified; real intake OFF and audit policy dormant.

- [x] Owner confirmed migration 0016 and read-only retention readiness passed: intake OFF, no approved period, global hold ON, zero audit records/runs.
- [x] Initial CI runs 47922143891 and 47922128803 failed because SQL boolean expression planning evaluated the protected policy subquery for a direct unprivileged DELETE, returning 42501 instead of expected 23514. No deletion succeeded. Separated role gate and policy lookup into nested PL/pgSQL IF statements without granting extra access.
- [x] Corrected CI passed and owner reported API health after rollout instructions; individual corrected replay/build terminal output not separately supplied. No policy activation or operator grant.

- [x] M11 phase 3 source: migration 0016 adds disabled retention policy (no period, global hold ON), restricted bounded purge function and immutable aggregate evidence; separate operator permission and owner-context checks preserve ordinary UPDATE/DELETE/TRUNCATE protection. No global role/grant or deletion during migration. Synthetic disposable database/roles regression and read-only local readiness check added.
- [ ] Verify GitHub CI; owner applies migration 0016 with intake disabled, confirms read-only audit retention check, build/cleanup/health. Do not enable policy or grant retention operator. Legal policy approval, individual rights/holds, retention evidence lifecycle and production role separation remain open.

- [x] M11 phase 2 CI run 47893016398: all three jobs passed, including synthetic crypto/filesystem and offline cleanup regression. Owner confirmed local configuration check, typecheck/build, zero cleanup counters, fresh heartbeat, and API health after port conflict. No actual document storage or key configured; Windows ACL and production key lifecycle remain unverified. Health endpoint does not independently identify build revision.
- [ ] M11 phase 3: design approved audit retention/erasure policy and narrowly scoped controlled purge mechanism; keep append-only protections for ordinary application roles. No real identity uploads or production changes without sign-off.

- [x] Adjusted synthetic offline/recovery test fixtures to use the newly enforced private POSIX modes (0700 directory/0600 files); added legacy blank-folder guard that refuses switching if UUID-named encrypted files remain in the former API working directory. No actual data moved.

- [x] M11 phase 2 source: versioned AES-GCM envelopes authenticate the photo UUID; legacy files remain readable. Strict key format and distinct write keys, private path isolation, link/hardlink refusal, POSIX owner/mode checks, bounded reads and synthetic crypto/filesystem regression. Read-only local configuration command and storage/key lifecycle runbook added. No key changed, no data moved, no real uploads enabled.
- [x] New CI and owner local storage/build/cleanup/heartbeat/health checks passed. Windows ACL/mount identity and production secret manager/rotation/recovery remain separate unverified launch gates.

- [x] Owner confirmed normal API restart health check `ok=True, service=tokea-api` after successful automatic independent cleanup recurrence. M11 phase 1 local rollout complete; scheduled cleanup remains configured, with no production uptime guarantee.
- [ ] M11 phase 2: review private storage path isolation, least-privilege file permissions, encryption key custody and rotation/recovery design, and synthetic regression tests before production storage or real intake activation.

- [x] Owner verified automatic five-minute scheduled cleanup recurrence on 2026-12-07: LastRunTime 21:31:23 EAT, LastTaskResult 0, NextRunTime 21:36:22 EAT, fresh heartbeat 18:31:24.822Z. No manual trigger reported; independent local scheduler recurrence verified.
- [x] Owner confirmed normal API /healthz passed after independent scheduler validation. Proceed to M11 phase 2; production always-on monitoring and real ID intake remain blocked.

- [x] Owner confirmed Windows cleanup installer compatibility fixes and successful scheduled execution: LastRunTime 21:26:22 EAT, LastTaskResult 0, NumberOfMissedRuns 0, NextRunTime 21:31:22, heartbeat 18:26:24.842Z (2026-12-07), advanced from initial 18:25:25Z. No task installation failure remains.
- [x] Actual next automatic five-minute execution and fresh heartbeat confirmed by owner. Normal API restart/health still pending; do not claim production 24-hour assurance.

- [x] Owner retry reached Bun v1.4.4 via explicit executable but Windows PowerShell stripped embedded double quotes in the `-e` version probe. Replaced it with `--version` (no embedded quoting); prior invocation stopped before preflight/registration. No database or PATH changes.
- [ ] Pull installer quoting fix and verify registration, scheduled run result and recurring heartbeat while API stopped. Windows validation remains pending.

- [x] M11 source commit `82ccea8` passed all six CI jobs (runs 47888160098 and 47888148238), including monitored cleanup with API offline, storage outage recovery and stale heartbeat checks.
- [x] Owner Windows installer reported `Get-Command bun.exe` not found. No task was registered by that failed invocation. Added optional `-BunPath` using the actual `process.execPath` from the working Bun shell, fallback discovery and executable/version validation. Documented retry; no PATH or global execution policy changes.
- [ ] Owner pull and retry installer using explicit Bun path. Confirm scheduled task result and recurring heartbeat with API stopped. Windows task installation remains unverified.

- [x] M11 phase 1 source: guarded local monitored cleanup runner, user-level Windows Task Scheduler installer (5-minute cadence, no overlapping task runs), minimal heartbeat with last success preserved and stale/failure exit status; strict standalone cleanup reports outstanding deletions and orphan failures. CI-only encrypted synthetic offline/outage/recovery regression added. No real data, cloud resources or upload activation.
- [ ] Verify new CI, then owner installs local scheduler, verifies actual scheduled result/heartbeat twice while API stopped, and restarts API. Interactive user must be signed in and awake; local heartbeat is not external alerting. Production always-on independent scheduler and monitoring remain open.

- [x] **Owner Windows rollout verified 2026-12-07:** all 15 migrations applied, API typecheck/build passed, standalone identity cleanup reported disabled intake and zero expired cases, processed jobs, remaining/overdue jobs and expired-but-open cases. Owner confirmed health check passed, temporary DB cleaned up and dashboard loads successfully.
- [x] Migration replay patch `7fbc916` passed all three push CI jobs including populated database regression (https://github.com/Mutethia-glitch/tokea/actions/runs/47885027247).
- [x] Owner confirmed all temporary synthetic data removed (temporary database and synthetic images).
- [x] Owner confirmed Review activity panel is visible in the upgraded local dashboard; contents not separately reported or independently inspected.
- [ ] Next engineering focus (M11 preparation): independent monitored deletion, private storage/key handling and audit retention design per `services/api/AGE_VERIFICATION_READINESS.md`; keep uploads disabled, no production deployment without explicit approval.

- [x] Owner Windows reported `0001` and `0002` applied, then PostgreSQL `23514` on `notifications_kind_check`. Migration 0003 replays an older notification allowlist that excludes 0014's `age_verification_required` reminder. Updated 0003 to preserve that valid kind, kept the allowlist and existing notification rows, and added failing-file diagnostics plus a populated isolated CI database migration-replay regression. No member data deletion, permission change or upload activation.
- [x] GitHub CI regression and all three push jobs passed; owner successfully migrated all 15 files, built API, ran cleanup and confirmed health/dashboard load. Synthetic data cleanup and audit panel visibility subsequently confirmed (see current steps above).

- [x] **All six GitHub Actions CI checks green on code/doc commit `7c2edba` (2026-12-07).** Native typecheck/Expo export, API migrations/integration, synthetic create-review-delete tests, UI audit checks and web build passed. Prior CI intermittent orphan-file test was corrected with a deterministically aged synthetic fixture, not a change to production deletion behavior.
- [ ] Owner Windows deployment: verify synthetic demo cleanup messages (temporary database + images removed), stop API on port 4400, `git pull --ff-only`, `cd services/api`, `bun --env-file=.env.local scripts/migrate.mjs`, `bun run typecheck`, `bun run build`, `bun --env-file=.env.local scripts/cleanup-verification.mjs`, `bun --env-file=.env.local dist/server.js`. Verify linked Google owner sees new Review activity panel; blank list expected without real submissions. Real `VERIFICATION_UPLOADS_ENABLED=false` remains unchanged.

- [x] Added `services/api/AGE_VERIFICATION_READINESS.md` as a **go/no-go technical and Kenya privacy checklist** grounded in official ODPC legislative/DPIA/rights references. Explicitly notes two unresolved issues: 24-hour deletion cannot be assured on a sleeping PC, and minimal audit UUID records need an approved lawful retention/purge schedule (current DB trigger blocks normal deletes).
- [ ] With CI green, owner must cleanly stop the earlier synthetic demo, pull branch, run `bun --env-file=.env.local scripts/migrate.mjs` to add migration 0015, `bun run typecheck`, `bun run build`, `bun --env-file=.env.local scripts/cleanup-verification.mjs`, restart normal API. Owner-only Review activity should be empty in real DB unless any *actual* reviews occurred.

- [x] M10 CI found a flaky synthetic orphan cleanup fixture (FS mtime in future due sub-millisecond clock skew). Set the *test-only* orphan file mtime 60 seconds in the past before invoking cleanup; production deletion logic unchanged. Rerun full CI after this targeted correction.

- [x] **Full signed-HTTP age gate test green in CI:** actual synthetic image POST, review queue and photo read with signed owner test token, approve one/decline other, same token can host/join only after approval; rejected identity remains blocked; encrypted files deleted and owner audit actions retrievable. API, mobile, and web checks all passed on `b50248b`.
- [x] Added elegant owner-only **Review activity** section in approved localhost staff dashboard. Uses authenticated owner-only endpoint, displays 20 timestamped action summaries with shortened identifiers, hides for reviewer, avoids photo/PII content and `innerHTML`. New admin UI regression tests added, pending CI.
- [ ] Run M10 final CI and Windows rollout: stop API, pull branch, migrate `0015_review_audit_events.sql` via `bun --env-file=.env.local scripts/migrate.mjs`, typecheck/build, restart API, authenticate Google owner, verify Review activity panel. Keep real `VERIFICATION_UPLOADS_ENABLED=false`.

- [x] **M10 safety changes underway:** New `0015_review_audit_events.sql` stores minimal staff audit metadata for real ID/selfie views and approve/decline decisions. Owner-only `GET /v1/admin/review-audit` exposes limited event records. Successful review reads and final decisions must be auditable. Migration/test CI pending.
- [x] **Pause new intake without stranding pending reviews:** Encryption key validation for authorized existing photo reads is now separate from `VERIFICATION_UPLOADS_ENABLED` new-upload gate. Secure test asserts a pending review can still be completed with intake OFF, while new submissions remain blocked.
- [x] Retention CLI monitors both overdue deletion jobs and expired cases that are still awaiting review; operational always-on cleanup and Kenya DPIA/privacy/legal approval still required before real ID collection.
- [ ] Run/fix full GitHub CI, apply migration `0015` via the repository's migration command on local member DB only after tests green, and verify owner audit endpoint. **Do not enable actual ID upload**.

- [x] **Owner reports interactive sandbox PASS (2026-12-07):** After initially approving both fake applications, user reran correctly and the localhost reviewer terminal printed `PASS: Both admin decisions saved, age verified only on approval, encrypted test photos deleted. Ctrl+C to clean up.` This confirms real dashboard buttons reached the fake sandbox API, correct final decisions, synthetic user age flag and encrypted case photo file deletion. Do not overclaim actual production identity verification, live mobile host/join user experience, or independent 24-hour cleanup.
- [ ] **Immediate cleanup:** Owner presses `Ctrl+C` in demo PowerShell terminal; verify output `Removed temporary synthetic review database.` and `Removed temporary synthetic review images.`. If either fails, inspect before restarting. Then restart normal `bun --env-file=.env.local dist/server.js` from `services/api`; do not change `.env.local` or enable real uploads. The developer demo temporarily occupied port 4400.
- [ ] Next launch-security milestone: data protection/privacy notice and DPIA decision, production private photo storage, monitored always-on deletion worker and retention evidence, audit logging and reviewer access policies, secure server deployment, and explicit review of collection criteria before allowing real member IDs. Test mobile host/join unlocking with isolated accounts before production.

- [x] Code commit `1e16351` passed **all six GitHub Actions jobs**, including CI execution of `run-interactive-review-demo.mjs --smoke-test` using isolated PostgreSQL and fake photo fixtures. Synthetic owner/reviewer queue, two final outcomes, age status and encrypted photo deletion passed. **Browser Google OAuth click-through not yet run on owner's PC**, and CI didn't access the owner's data.
- [ ] Owner interactive dashboard QA: stop ordinary port-4400 Tokea API, pull branch, privately enter prior verified Google owner email and PostgreSQL DBA password via documented PowerShell, run `bun --env-file=.env.local scripts/run-interactive-review-demo.mjs`, sign in at local `/admin`, Approve labeled synthetic case and Decline other with reason, watch PASS, Ctrl+C to clean scratch DB/files. Restart real API afterward. Never change real `VERIFICATION_UPLOADS_ENABLED=false`.

- [x] **Owner confirmed Windows synthetic runner PASS**: "PASS: synthetic review, permission boundaries, expiry and private-photo deletion." Followed by "Removed the temporary test database." This validates local CRUD/expiry/case tests while preserving original Tokea DB.
- [x] Added `services/api/scripts/run-interactive-review-demo.mjs` for the *next step*: stop normal API, temporarily run real localhost Google staff console on port 4400 connected only to a newly created random `tokea_review_demo_<hex>` scratch database. It seeds two distinct **synthetic** pending users and encrypted generated photos (no real ID), and polls approval/decline/verified-age/deletion outcomes. Cleanup on Ctrl+C closes child server, drops only created database, deletes temporary images. Original Google OAuth client/owner email used only for browser sign-in, with no real owner record copied. CI smoke test added; **not validated on owner's Windows yet**.
- [ ] Check CI synthetic GUI harness smoke-test result; owner demo after CI green. Requires stop real API on port 4400 and supply local DBA password privately. Do **not** edit `.env.local` or enable real identity uploads.

- [x] **CI green:** all six GitHub Actions native/API/web checks passed for `d07cda8`, including the CI step that creates a restricted non-CREATEDB PostgreSQL login, uses separate temporary DBA credentials to create an owned scratch database, migrates and runs synthetic verification tests, then drops the scratch DB. This validates the exact code-path needed for the owner's Windows error without modifying member data.

- [x] Owner confirmed GitHub branch up to date but local isolated synthetic test stopped with `permission denied to create database`. No scratch DB was created and existing `tokea_dev` remained untouched. Root cause: app DB role has no CREATEDB privilege; not a verification-code defect.
- [x] Added `TOKEA_TEST_ADMIN_PASSWORD` optional local-only DBA connection for scratch CREATE/DROP; scratch DB `OWNER` set to ordinary app DB role. Removed DBA and other real credentials from test-child environment. No global ALTER ROLE/GRANT, no app DB mutation, real ID uploads remain OFF. Documented secure PowerShell Read-Host credentials flow in `services/api/README.md`; never ask for password in chat.
- [ ] CI exercises both ordinary and restricted non-CREATEDB app user path on isolated Docker PostgreSQL, followed by owner pull and safe Windows retry. Actual DBA password not known to assistant; no owner-side test success yet.

- [x] **CI 2026-12-07:** source commit `4bd2f55` passed all six GitHub Actions checks, including the new PostgreSQL ephemeral database create/migrate/synthetic test/drop runner on both API jobs. This confirms the runner executed successfully in CI, not on the owner's Windows installation. Existing active `tokea_dev` and Google owner account were never used by CI.
- [ ] Owner after pull: run `cd services/api; bun --env-file=.env.local scripts/run-synthetic-age-review.mjs`, review the PASS status and ensure temporary DB cleanup. This requires local postgres role with `CREATEDB`; if denied, report rather than changing active database privileges recklessly. No API/server restart or live intake flag change needed.

- [x] **Owner screenshot 2026-12-07** confirms Profile → Verify your age shows `Document uploads are unavailable`, no camera/gallery controls, and correct Back to Discover/Privacy affordances. M9 fail-closed native UI accepted; no real ID has been collected.
- [x] **Isolated synthetic test runner:** `services/api/scripts/run-synthetic-age-review.mjs` strictly requires local source `tokea_dev`, creates a randomized `tokea_review_test_<12 hex>` disposable DB via PostgreSQL's maintenance database, applies migrations, runs synthetic ID/selfie and signed-HTTP test suites, then drops only the DB the script created. Test suites themselves now reject `tokea_dev` or any non-sandbox destination before writes. Does not read existing member rows, copy private photos, authenticate as live Google owner or change active API flags.
- [ ] Verify GitHub API/native/web CI, including the CI-only fresh temporary DB create-test-drop exercise, on the final harness commit. Owner optionally runs `bun --env-file=.env.local scripts/run-synthetic-age-review.mjs` from `services/api` after pull. Requires PostgreSQL `CREATEDB` privilege; report explicit error if absent, do not modify active production DB. Full admin browser walkthrough with generated fixtures remains a separate later step.
- [ ] Only after isolated tests: design monitored private-document production storage, retention, privacy and legal readiness. Keep live `VERIFICATION_UPLOADS_ENABLED=false`; current development workstation not suited to guaranteed 24h deletion.

- [x] GitHub CI for secure M9 code commit `482bf8e` passed **all six** native/API/web jobs (two workflow runs, 2026-12-07). API CI used isolated PostgreSQL `tokea_ci`, disposable synthetic photos, admin roles, expiry/deletion tests; native CI confirmed the upload-unavailable screen source check. Not a live ID/photo test or local browser authentication round-trip.

- [x] **M9 safety fix (2026-12-07):** Verified API status now reports `canUpload=false` while `VERIFICATION_UPLOADS_ENABLED=false`; native Profile → Verify my age no longer offers camera/gallery submission when intake is off, instead showing a clear safe state and privacy link. No blanket 18+ approval or backend gate bypass.
- [x] **Retained-photo cleanup fix:** Retention/deletion worker and standalone cleanup command now run even after turning new intake off. If deletion jobs remain and the encrypted photo folder is absent, jobs are preserved with an error, not silently marked deleted. CI synthetic tests explicitly simulate turning off intake while an encrypted pending case expires; native copy tests enforce form gating.
- [ ] Confirm GitHub CI results, then owner pulls feature branch, rebuilds/restarts local API and reloads Metro. Check Profile → Verify my age shows **Document uploads are unavailable** while `VERIFICATION_UPLOADS_ENABLED=false`; existing Google owner dashboard remains accessible with no new cases.
- [ ] Next: use a **separate disposable PostgreSQL test database and synthetic ID/selfie images** for an interactive owner-console verification demonstration. Do not enable real uploads in `tokea_dev` or collect any real private identity photos until compliance/security/retention audit readiness.

- [x] Category banner patch commit `de88d51` passed all six GitHub Actions jobs on 2026-12-07 (native-foundation, api-foundation, build-and-test across both runs). Regression test verifies 14 categories, 14 unique URLs, wine multi-glass source, category-reactive Host preview and shared Discover/details helper. Network image display on user's emulator still pending.

- [x] **M8 Phase 1 category banners (2026-12-07):** User approved one automatic real photo per category and requested full terminal-ready patch. Curated 14 distinct drink-appropriate realistic image URLs; wine uses Julie Sd's actual multi-glass tasting photo. Host displays a live `ImageBackground` banner preview tied to category. Both Discover/session detail now use one `getDrinkBanner(category)` helper, so the category photo stays the same everywhere (no random selections, no server/db field). Source list and license considerations in `apps/mobile/BANNER_PHOTO_SOURCES.md`. Network image load and emulator visuals not yet owner-confirmed.
- [ ] Owner pull feature branch; `cd apps/mobile && bun install && bun run test:copy && bun run typecheck`. Restart Metro using `bunx expo start --dev-client --localhost -c`. On a verified test account, open Host and switch Wine → Beer → Muratina, visually check banner preview; publishing post requires actual age approval (never bypass). Discover and detail should show the matching category banner for existing sessions.
- [ ] Before production: confirm Muratina Wikimedia license/attribution, validate actual remote photo load and crop on device, consider bundling offline category photos. Phase 2 user-selectable variants NOT requested yet.

- [x] Final M8 code/regression commit `77c3b71` passed **all six** GitHub Actions jobs (native-foundation, api-foundation, build-and-test across both runs) on 2026-12-07. Source-level UI tests passed, not a visual emulator screenshot or physical push test.
- [ ] Owner pull branch, `cd apps/mobile`, run `bun install`, `bun run test:copy`, `bun run typecheck`, then restart Expo Metro using `bunx expo start --dev-client --localhost -c` (API still running). If dynamic icon font fails because old APK lacks native ExpoFont, do a safe native rebuild without deleting Android project or stash. Send Discover/Profile emulator screenshots for visual review and fine-tuning.

- [x] Owner approved the professional Trust & Safety *admin* UI and requested a similarly professional, easy-to-use **consumer mobile** UI before continuing with age-review functional testing. Completed M8 native code redesign: new design tokens, icon-based tab nav, premium Discover hero/session cards, OTP and welcome, Profile, Requests, Chats and private thread, inbox, Host, meetup detail and age verification/privacy. Existing API/data/auth permissions unchanged.
- [x] Created Lovable sandbox `fe9b6fa2-db40-4266-b91e-32d8324444b1` as interactive design reference, not production. Generated 25 changed files, but agent stopped with **out_of_credits/needs_attention**; preview availability and complete cross-screen QA unconfirmed.
- [x] Wrote `apps/mobile/DESIGN_M8.md` as native design handover with screen matrix, source-of-truth, security and emulator checklist. Added icon/flow regression checks in `apps/mobile/scripts/check-display-copy.mjs`.
- [ ] On final M8 patch, confirm native, API and web GitHub Actions green; owner pulls feature branch, `cd apps/mobile && bun install && bun run test:copy && bun run typecheck`, restarts Expo Metro `-c`, and visually checks all screens in Android emulator. No claim of actual device approval yet.
- [ ] Next **after M8 visual acceptance**: synthetic age-review flow in disposable local test DB; ID+selfie upload → pending Google reviewer → approve/decline → deleted encrypted files → server-side host/join unlock. Keep live ID uploads OFF until compliance and operational safeguards.

- [x] GitHub CI for redesigned admin portal: commits `9e6ad63` and `3cffa2a` each passed all six `native-foundation`, `api-foundation` and `build-and-test` jobs across two Actions runs (2026-12-07). Includes new `services/api/src/admin-ui.test.ts` and previously established synthetic age verification security regression suites. No browser pixel screenshot or actual user refresh recorded yet.

- [x] Owner screenshot shows Google-authenticated Tokea age-review workspace with empty waiting queue and visible owner-only invite form. Owner's local readiness confirms owner role prepared, Google sign-in VERIFIED & LINKED, credentials present, and `VERIFICATION_UPLOADS_ENABLED=false`. **Owner admin login is now complete**, but no document submission or approval was exercised.
- [x] Redesign local `services/api/admin/index.html` and `admin.css`: dark purple workspace sidebar, branded Trust & Safety hero, truthful status overview, review queue/empty state, case review document cards, reviewer checklist, responsive team access panel, accessible touch/keyboard labels and reduced motion. Preserve functional IDs and existing Google OIDC/ID security behavior. `admin.js` updates actual counts, queue rows, owner role and visibility.
- [ ] Owner pulls feature branch, API does not require a new migration for this HTML/CSS/JS change. Restart API after `bun run build` and refresh `http://127.0.0.1:4400/admin`; Google login again if page was reloaded (staff JWT is intentionally in memory only). Verify empty dashboard desktop/mobile, owner team invitation form, and that reviewer users cannot see the invite panel.
- [ ] Next age-verification milestone: validate fully synthetic ID/selfie upload → pending → admin approval/decline → deletion → user status update and server-side host/join gate on a disposable local test DB. Do NOT turn on live uploads in the existing member database or submit real images until reviewer audit/independent cleanup/privacy readiness are completed.

- [x] **Owner report 2026-12-07:** Safe readiness check returned local PostgreSQL READY, Google OAuth redirect READY, Google credentials PRESENT, local JWT signer READY, identity uploads OFF, owner initially not bootstrapped. One-time `bootstrap-owner.mjs` then returned **"Owner email prepared. Sign in using Google with the same email."** This confirms local owner role preparation, not Google subject linkage or end-to-end admin login. Do not store the personal owner email, OAuth secrets or tokens in this progress file.
- [ ] **Immediate next test:** Restart existing local API so it reads new OAuth variables; on the same Windows PC open `http://127.0.0.1:4400/admin`, click **Sign in with your work account**, and use the same verified Google account chosen for bootstrap. If Google Cloud OAuth is in Testing status, verify that account is listed under test users. Successful browser login must display reviewer queue (possibly empty) and owner-only invite section. Re-run `bun --env-file=.env.local scripts/check-admin-readiness.mjs`; expect owner role PREPARED and owner Google login VERIFIED & LINKED. Never run owner bootstrap again.
- [ ] After Google owner login passes, validate reviewer workflow with CI synthetic images on isolated disposable database; do not enable real uploads on the active `tokea_dev` instance or supply real ID/selfie until privacy, security, deletion auditing and independent always-on cleanup are operational.

- [x] CI result (2026-12-07): both code commits `7f106d7` and `618e71c` passed six GitHub Actions checks each: native-foundation, API/PostgreSQL/synthetic age-review and reference web. This is not a completed Google admin login or Android badge retest.

- [x] Added secure local-only owner bootstrap guard, `admin:check` readiness utility and Google OAuth owner/reviewer configuration runbook to `services/api/README.md`. No owner email or credentials were supplied, so **no actual staff account has been created or logged in**.
- [ ] Next owner action: configure local Google OAuth client ID/secret and redirect privately, check readiness, choose their real verified Google email, bootstrap only if no owner exists, test Google console at `http://127.0.0.1:4400/admin` with synthetic review fixtures. Real IDs remain forbidden until privacy, deletion and access auditing are validated.

- [x] Auto-acknowledge existing unread notifications upon opening Notifications using account-scoped PATCH /v1/notifications/read-all. Discover reloads the unread count on return; newly arrived notices remain unread.
- [x] Age-document reviewers now require Google-verified email claim, a matching linked Google subject, and owner/reviewer membership; phone-only OTP never grants admin rights. Updated synthetic reviewer and inbox isolation tests.
- [ ] Apply latest backend, local tests, CI and emulator validation; confirm bell clears after the user views Notifications.
- [ ] Owner chooses the real verified Google account and configures local Google OAuth web client. Only then bootstrap owner and test /admin with synthetic ID/selfie fixtures on isolated DB. No live ID uploads until privacy/security/24h-retention review.

- [x] Owner reported (2026-12-07) successful OTP → Discover and existence of the age-verification notification. These no longer need to be diagnosed; the **Notifications icon cannot be tapped** on the owner's app and manual Profile push opt-in should be removed.
- [x] Updated native Discover to show a 52×52 clickable bell (with unread badge and expanded hitSlop), routing into in-app Notifications; standard OS permission requested **once** after signed-in Discover focus. Decline never re-prompts; if granted later through the phone's app settings, foreground sync can register when infrastructure is ready. Removed Profile's manual "Enable phone notifications" section while retaining "See in-app notifications". Profile sign-out now attempts device deregistration with signed-in access.
- [x] GitHub CI for code commit `48ea55c`: all native-foundation, api-foundation and build-and-test jobs green in runs `47841922925` and `47841934626`.
- [ ] Owner pull + Metro reload, confirm bell opens the age-verification notice and tap opens Profile; confirm native OS notification dialog appears only when permission status is undetermined, no repeat after denial. **Permission granted is not remote-delivery validation.**
- [ ] **Push delivery infrastructure still needed:** actual EAS project UUID (not `SET_REAL_EAS_PROJECT_ID_BEFORE_PUSH_TESTING`), working Android FCM / iOS APNs, HTTPS backend, `EXPO_ACCESS_TOKEN`, push worker/receipts and real device verification. Current Android emulator HTTP backend cannot register a remote push token. Do not mark OS delivery functional.

- [x] **New requested post-OTP UX (2026-12-07):** Successful six-digit login now always lands on **Discover**. For unverified members, the server writes ONE durable inbox item telling them **Profile → Verify my age**; unread count appears on Discover's Notifications button and tapping the reminder opens Profile. No modal or forced age-review route. Re-sign-ins do not spam reminders; approval marks the reminder read.
- [x] Code commit `0c2541b` passed native, API and design-reference CI in both GitHub Actions runs `47839685318` and `47839704437` (2026-12-07).
- [ ] Rebuild/restart local M7 API *after* applying migration `0014_age_verification_signin_notice.sql`; reload Metro. Test a new sandbox OTP login: Discover opens, Notifications (1 new) appears, inbox item opens Profile, host/join remain age-restricted. This has NOT yet been tested on owner's Android emulator.
- [ ] Next user-requested milestone: finish age-verification functionality, then configure a real authorized **owner/admin Google identity** for reviewing encrypted ID/selfie submissions and approve/decline decisions. Confirm exact authorized Google email only when ready; do not invent account, embed credentials, or allow real user uploads until access, privacy, deletion and operational security checks pass.

- [x] Owner replied **"its working"** after native unverified Host a drink age-gate and sign-out → welcome → Get started onboarding QA instructions (2026-12-07). Record as owner-reported success of the visible journey; no screenshot, local logs, or actual fresh SMS receipt were supplied for this round.
- [ ] **Priority — age-verification functional readiness:** Manual-review backend exists in `services/api/src/verification.ts`, encrypted photo storage in `private-photos.ts`, reviewer Google sign-in in `admin-login.ts`, admin UI in `services/api/admin/` and the mobile upload UI in `apps/mobile/app/verification.tsx`. Check `VERIFICATION_UPLOADS_ENABLED` is intentionally off by default, review controlled local test-only setup, encryption key/private storage permissions, and verified owner reviewer Google identity; never paste keys, expose the private directory or use real personal ID images for exploratory tests.
- [ ] Exercise **synthetic fixtures on an isolated test database**: successful ID+selfie submission → pending, owner/reviewer approval or decline, repeated-decision rejection, unverified session-host/join denial, verified-account ability to host/join, notification, encrypted files removed after decision, failed-deletion retry and 24-hour expiry cleanup after service downtime. Capture actual test evidence before marking complete.
- [ ] Production-only blockers after local tests: independent always-on purge monitoring, secure operations and audits of restricted reviewer access, legal/privacy/ODPC assessment, authentic user ID/selfie collection safeguards, real phone + production provider/device tests and push notification delivery; no age-verification service is operational in production.

- [ ] **Resume onboarding test:** Pull latest M7 feature-branch commit; on emulator tap Discover → **Host a drink** while unverified and confirm it opens age verification rather than publishing. Return to Profile → Sign out; after confirmation app should open preview-style **Welcome** (new change). Verify purple paired-glass brand and sole “For adults 18+ only” line in notice card. “Get started” goes to real phone code login. User must sign back in using Africa's Talking **sandbox** simulator; do not test real ID uploads or bypass verified-age authorization.
- [ ] Visual check of Tokea purple/white **OS launcher icon** remains separate from logo at upper left in Discover. No claim of native APK recompile or original icon match until owner confirms.

- [x] Owner's 2026-12-07 Android emulator screenshot confirms Discover rendered and local backend connection failure disappeared; live `/v1/sessions` screen produces empty-result state, not fetch failure. Account displays unverified-age browse guidance. Do not infer database is globally empty from this one result.
- [x] Owner verbally confirmed Profile → **Verify my age** UI is fine in the Android emulator after the newline/bullet and branding fixes (2026-12-07); verification workflow and image upload were **not** tested.
- [ ] If Discover still shows zero sessions, inspect local session data and account verification constraints; don't insert fake production sessions or bypass age approval.
- [ ] Next: confirm the exact OS launcher icon and first-run welcome screen on device, then inspect host/join age gate without bypass; session creation requires approved age verification. For safe end-to-end review use test-specific synthetic identities/media and a controlled reviewer workflow only after legal/privacy readiness.
- [ ] Test signed-out welcome presentation, exact supplied launcher artwork in OS launcher (not just top-left brand mark), and full phone OTP on an Android device/emulator separately. Existing screenshots do not establish those.

- [x] **RESUMED BY OWNER (2026-12-07):** Safely fast-forwarded feature branch to `63cfafa` after backing up edited files and icons and creating an unpopped stash. Original pause history retained below.
- [x] Local tracked edits backed up to `C:\Users\promi\tokea-local-backup\resume-20261207-161755`; stash `tokea-resume-20261207-161755` retained as `stash@{0}` at the time. Fast-forward succeeded. Untracked `apps/mobile/bun.lock` and `services/api/bun.lock` remain; DO NOT stash pop or discard.
- [x] On 2026-12-07, owner ran `bun install` (added `sharp@0.35.6`), `bun run generate:icons`, `bun run test:copy`, and `bun run typecheck` under `apps/mobile`; all passed. Generated launcher assets have NOT yet been rebuilt into installed APK.
- [ ] Repair local Android SDK location with `ANDROID_HOME`/`android/local.properties`; run Expo prebuild **without `--clean`** and Android Gradle `app:assembleDebug --no-daemon --max-workers=1`; install rebuilt APK on emulator.
- [ ] Inspect launcher icon against owner-provided purple/white artwork, welcome layout/paired-glass logo, standalone `For adults 18+ only` notice, age-photo bullet rows, formatted API copy, and native Africa's Talking sandbox OTP to age review.

- [x] Owner tested Africa's Talking sandbox OTP end-to-end via **M7** local API, with SMS delivered to simulator and JWT issued after verification (`ageVerified=false`).
- [x] Owner reported **BUILD SUCCESSFUL** of Android debug APK and provided emulator screenshot of age screen, prior to these UI changes.
- [x] Fix literal backslash-n on ID/selfie guidance using proper bullet rows; restore paired-glass icon and preview welcome; adult card contains **only** "For adults 18+ only".
- [x] Feature-branch UI commit `122e8f2` passed all three GitHub CI jobs (native Expo Android JS export/typecheck, API integration checks, design-reference web tests): https://github.com/Mutethia-glitch/tokea/actions/runs/44660227149 and https://github.com/Mutethia-glitch/tokea/actions/runs/44660233793.
- [ ] User regenerates icons and rebuilds installed Android APK, confirms app launcher and updated native screens (CI cannot verify emulator rendering or physical SMS).
- [x] Final icon SVG checked in with deterministic icon generator; original and adaptive PNGs reproduced and visually inspected in development container. Full CI native/API/web passed on commit `d87103c`: https://github.com/Mutethia-glitch/tokea/actions/runs/44662846043 and https://github.com/Mutethia-glitch/tokea/actions/runs/44662853420. [ ] Rebuild on owner's emulator and check launcher.
- [ ] Compare feature branch with divergent main before any merge; preserve local changes.

- [x] Verify Bun dependency install, TypeScript check, production build and automated tests in CI (16/16 tests passed).
- [x] Verify TanStack Router routes (`/requests`, `/chats`, `/chats/$id`, `/profile`) with smoke tests.
- [x] Perform Chromium E2E checks for onboarding, navigation, chat, profile and hosting; passed on 2026-11-17 (CI run #14).
- [x] Verify Discover has 16px card gaps, stable widths, uncluttered metadata, no floating Host CTA and responsive category backgrounds (Chromium CI #18 passed).
- [x] Publish a limited-scope hosted web demo through Vercel; deployment reached READY state (original merged commit `bbf0a6e`).
- [x] Chromium successfully checked the integrated React app at 320, 390, 448 and 768px without page-level horizontal overflow.
- [ ] Check the protected Vercel domain directly in a browser; CI E2E verified a local dev server, not the deployed URL.
- [ ] Decide photo storage, consent/moderation and deletion for production accounts; demo photos remain on the user's browser only.
- [x] Add regression tests for capacity, approval restrictions, blocking and private chat access.
- [ ] Confirm hosting/managed PostgreSQL provider, production URLs, OTP/age assurance vendor and EAS project/Apple/Google developer accounts before deployment.
- [ ] Provision and migrate a private PostgreSQL database; deploy the independent API with a trusted JWT issuer.
- [ ] Integrate trusted OTP sign-in with verified identity claims. Manual ID+selfie review is being implemented locally; no real uploads until privacy/legal/security readiness.
- [ ] Configure an owner reviewer identity and SMTP invitation provider securely, test email invitations and one-decision-only protection.
- [ ] Before any live ID collection: test production-independent 24h deletion including downtime, storage backup exclusion, monitoring, incident handling, human reviewer staffing and Kenya ODPC compliance.
- [ ] Replace short-interval chat refresh with authenticated realtime transport and controls.
- [ ] Configure FCM/APNs credentials, build/install Tokea on Android and iOS devices, and verify accepted/declined requests generate OS + in-app notifications.
- [ ] Implement push receipt checks, delivery monitoring, preferences, user blocking, moderation and safe sign-out/device revocation.

## Important architectural decisions

- The checked-in web project is **only an editable prototype**, not a shipped native app.
- Planned production architecture: **React Native + Expo + TypeScript**, independent **Node.js/TypeScript** API, **PostgreSQL/PostGIS** and appropriately selected storage/notifications.
- **Do not enable Supabase as backend/database.**
- **Sandbox phone possession was verified** via owner's M7 local backend + Africa's Talking simulator (JWT issued, `ageVerified=false`). This is not production phone service or proof of age/identity/location; adult verification, production uploads, physical-device OTP and push delivery are unverified.
- The **approved GitHub checked-in** preview (`src/components/tokea/`, `src/styles.css`) is the design source of truth; Lovable is historical and may not override it.
- Draft privacy and terms effective date: **November 16, 2026**; no public support email yet.

## AGE-VERIFICATION SCREEN ACCEPTED — 2026-12-07

Owner followed up after opening the updated age-verification screen in the Android emulator and replied **"yes its fine now"**. Record this as **user visual acceptance of the screen only**, following the escaped-text bullet and branding fix. No new screenshot, automated instrumented UI test, real-ID upload, reviewer decision or age-approval status was supplied; those remain unverified. The native screen is no longer a current visual blocker. Next focus is reviewing first-run welcome / launcher icon, age-gated session flows and suitable synthetic test-data and reviewer processes without falsely marking age approval complete. Preserve existing backend settings, local stash and backups.

## VERIFIED EMULATOR DISCOVER — 2026-12-07

Owner supplied a second Android emulator screenshot of **Discover** after starting/reconnecting the local API. Unlike the previous screenshot with `java.net.ConnectException ... /10.0.2.2:4400`, the new screenshot shows the normal browse state: Tokea paired-glass mark beside wordmark, Notifications, "Who's out nearby?", Host button, unverified-age browse warning, category pills, and bottom navigation. Discover renders `No sessions match this filter yet. You can create one.` for All, with no connection-error banner. This is **evidence that app/API requests are working well enough to render a normal response**, not proof that tables have no rows globally, nor proof of native OTP or full host flow. Signed-in token remains present (Discover screen would redirect to welcome otherwise). User has not yet shown Profile verification guidance, launcher on OS homescreen, or new APK build output. Next: tap Profile → Verify my age, review real bullet rows and test navigation **without uploading real identity images**. Preserve previously stashed local config. Do not start a new simulator/production auth flow merely to validate this screenshot.

## RESUMED — local Git recovery + successful source validation (2026-12-07)

**Newest confirmed owner evidence (supersedes the older PAUSED history below):**

- Windows repo `C:\Users\promi\tokea`, feature branch `feat/kenya-otp-gmail-photos-push-local`. Owner's backup was created at `C:\Users\promi\tokea-local-backup\resume-20261207-161755`; tracked edits were stashed as `stash@{0}: tokea-resume-20261207-161755`. The script did **not** pop the stash or reset files. Git `pull --ff-only` succeeded, advancing local HEAD from `df617e2` to `63cfafa`, and reported local/remote feature branch synchronized. At that moment only two untracked lockfiles remained: `apps/mobile/bun.lock` and `services/api/bun.lock`. Generated `android/` and PNG assets are now ignored by repository rules, **not deleted**.
- Owner then ran `cd apps/mobile; bun install; bun run generate:icons; bun run test:copy; bun run typecheck`. Each command succeeded. Bun 1.4.4 installed `sharp@0.35.6`, icon generation printed success, copy/adult-only welcome regressions passed, and `tsc --noEmit` completed without error.
- **Still unverified:** Android SDK path fix on user's computer, the **new** Android Gradle build, APK installation/new launcher icon appearance, actual welcome/verification display, and native OTP sign-in (earlier sandbox OTP was proven via PowerShell only). GitHub CI previously passed but does not substitute for local emulator testing.
- **Next action:** Fix local SDK: `$sdk="$env:LOCALAPPDATA\Android\Sdk"; $env:ANDROID_HOME=$sdk; $env:ANDROID_SDK_ROOT=$sdk`; verify `$sdk\platform-tools\adb.exe`, then write `sdk.dir=` plus `$sdk.Replace("\","/")` to ignored `apps/mobile/android/local.properties`. From `apps/mobile`, use `bunx expo prebuild --platform android --no-install` (NOT `--clean`); then reassert `local.properties`, and `cd android; .\gradlew.bat app:assembleDebug --no-daemon --max-workers=1 --console=plain -PreactNativeDevServerPort=8081 -PreactNativeArchitectures=x86_64`. Keep CMake 3.31.6 / Ninja 1.12.1 memory/path fixes and Java 17.
- Install new debug APK with local `adb install -r`, launch emulator's Tokea icon, and start Metro `bunx expo start --dev-client --localhost -c`. Preserve private `.env.local` and check `http://127.0.0.1:4400/healthz` only if testing sandbox OTP.
- **Git caution:** This new progress-only GitHub commit means owner may need one more simple `git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local` to refresh `PROGRESS.md`. Worktree was clean except untracked lock files after recovery; no tracked local edits should be overwritten. Do **not** pop historical stash or overwrite new `app.json` with old stashed configuration. Evaluate preserved diffs only when explicitly needed. No local passwords, IDs, tokens, or photos belong in Git.
- Project remains native-only, 18+ Kenya, with approved GitHub preview as design authority. Original purple icon + two glasses, plus one-line-only adult notice. No live age verification, no public deployment or production SMS.

## PAUSED — local Git synchronization (2026-11-20)

**Owner's explicit instruction:** Pause active Tokea development now; preserve all local work. This documentation-only update is made directly to the **M7 feature branch** so future AIs can resume. Do not attempt additional code, Gradle, deployment, or physical-device testing until owner asks to continue.

**Blocking error:** A scripted `git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local` aborted with `Git pull failed. Preserve local changes before proceeding.` The original Git diagnostic lines immediately above “Aborting” were not supplied. The owner subsequently ran safe inspection commands from `C:\Users\promi\tokea`; `git status -sb` showed:

```text
## feat/kenya-otp-gmail-photos-push-local...origin/feat/kenya-otp-gmail-photos-push-local [behind 2]
 M PROGRESS.md
 M apps/mobile/app.json
 M apps/mobile/tsconfig.json
 M services/api/compose.local.yml
?? apps/mobile/android/
?? apps/mobile/assets/
?? apps/mobile/bun.lock
?? services/api/bun.lock
```

This status is **the owner's reported local snapshot, before this GitHub documentation commit**; the remote therefore has at least one additional commit that their PC has not fetched. **GitHub and the owner's Windows checkout are NOT in sync.** The tracked edits include a locally modified `PROGRESS.md` (which may contain additional notes), manually modified Expo `app.json`, Expo-generated `tsconfig.json`, and a potentially sensitive `compose.local.yml`. Untracked `apps/mobile/android/` contains actual generated native Android project and existing native build resources; `apps/mobile/assets/` may contain owner-supplied icon/other assets that overlap incoming tracked source `assets/tokea-app-icon.svg`. Both Bun lock files are untracked. **Do not assume any are disposable**. `git stash list` was empty. CRLF conversion warnings are informational, not proof of cause.

**Likely cause (unconfirmed until original Git error is seen):** The pull conflicts with tracked local changes to `PROGRESS.md`/`app.json` and/or local untracked `apps/mobile/assets/` files that the incoming commit would create; do not state a definitive cause. The GitHub feature branch currently includes `apps/mobile/assets/tokea-app-icon.svg`, generated-icon script, native copy formatter and docs, and ignores generated Android/PNG resources. Local files are still older or locally modified.

**Safe resume plan — do not execute while paused:**
1. Confirm `git branch --show-current`, `git status -sb`, `git log -1 --oneline`; separately inspect `git diff -- PROGRESS.md apps/mobile/app.json apps/mobile/tsconfig.json services/api/compose.local.yml` and list local `apps/mobile/assets/` **filenames only**. Do not share secrets from Compose/other files.
2. Create a timestamped backup **outside the repo** (e.g. `$HOME\tokea-local-backup\resume-...`) with copies of all four modified tracked files, relevant original/derived icon assets, both Bun locks and any unique local notes. Keep the generated `android/` project intact in place (or back it up if a risky operation is proposed). Sensitive configs are never uploaded to GitHub.
3. Only after backup, preserve the four tracked edits via a **pathspec-limited stash** (no `-u`; it could include a very large generated `android/` tree or sensitive files). Before pulling, check for filename collisions against the incoming tracked `apps/mobile/assets/tokea-app-icon.svg`; move only the colliding untracked file to the private backup if necessary, not the entire directory. Prefer a reviewed, manual process; never blanket `git clean -fd`, `git reset --hard`, or `expo prebuild --clean`.
4. `git fetch origin`, then `git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local` when the worktree is safe. **Do not automatically `git stash pop`**: inspect the saved diffs and selectively reapply legitimate local settings without overwriting the newer `PROGRESS.md`, `app.json` icons or Expo generated files.
5. Verify `apps/mobile/.env.local` is private and remains unchanged. With backend still available and local SDK configured, `cd apps/mobile; bun install; bun run generate:icons; bun run test:copy; bun run typecheck`. Fix Android SDK location via `$env:ANDROID_HOME=$env:LOCALAPPDATA+'\\Android\\Sdk'` and `apps/mobile/android/local.properties` `sdk.dir=...` (use forward slashes). **Do not commit local.properties**.
6. Rebuild Android resources for launcher image only after sync and SDK fix, using earlier successful Gradle settings (`--no-daemon --max-workers=1`). Confirm emulator launcher shows intended purple icon, welcome matches checked-in preview, card shows **only “For adults 18+ only”**, age tips have no raw `\\n`, and complete real native OTP sign-in before marking M7 mobile E2E passed. Rendered icon SVG/PNG should be visually compared with the owner's supplied original PNG; equivalence is not yet verified.
7. Continue age-security/verification review only after these basics; **never enable live ID uploads before legal, privacy, data-retention, reviewer-role and deletion controls are verified**. Keep `PROGRESS.md` current in each substantive commit. No branch switches, destructive operations or production deployments without explicit need.

**Evidence before pause:** On owner's PC earlier, local PostgreSQL 18 migrations 0001–0013 and API health check passed; Africa's Talking sandbox OTP was delivered, verified, and returned an auth token with `ageVerified=false`. Android build succeeded once after Java OOM/CMake Windows-long-path issues, and emulator showed the older age-review screen. More recent local build hit `SDK location not found`. GitHub **M7 feature commit `9497a4f`** passed native, API and web/reference jobs: https://github.com/Mutethia-glitch/tokea/actions/runs/44663118120 and https://github.com/Mutethia-glitch/tokea/actions/runs/44663123621. None of those CI results proves the new app icon or latest welcome screen has been validated on the owner's emulator.

## HANDOVER — read first (2026-11-20)

**LATEST 2026-12-07 M10 SECURITY PATCH PENDING CI:** After owner reported full synthetic-admin Approve/Decline PASS, work moved to host/join unlock verification plus minimal staff audit. Added `db/0015_review_audit_events.sql` with immutable review audit event metadata (case id, staff user id, action and time; no documents/names/reasons), audit on photo view (fail closed if insert fails) and transactionally committed final review decisions; owner-only `GET /v1/admin/review-audit`. `readPhoto` now keeps authorized pending case review possible when new intake is switched off (still needs real encryption key, staff Google role) and prevents *new* uploads as before. Cleanup CLI now detects expired-but-open cases. CI pending, real IDs OFF, test fixtures only. Note owner's Ctrl+C sandbox DB cleanup not yet explicitly reported; do not assume it happened. After green CI, local migration step required. Production operations/retention/privacy remain blockers.


**LATEST 2026-12-07 — OWNER COMPLETED INTERACTIVE SYNTHETIC AGE REVIEW:** User successfully used the Google-authenticated local Tokea admin UI on the temporary synthetic test DB to approve the first fabricated application and decline the other, after first mistakenly approving both. The sandbox terminal reported exactly `PASS: Both admin decisions saved, age verified only on approval, encrypted test photos deleted. Ctrl+C to clean up.` This is an end-to-end UI decision and encrypted fixture lifecycle pass. Temp DB and photo directory are **not yet confirmed removed**; owner must press Ctrl+C and confirm both cleanup lines, then relaunch normal API on port 4400. Do not change `.env.local` or collect real ID/selfies. Real owner role and active `tokea_dev` were not mutated; production upload flag stays OFF. Next work: production privacy/ODPC requirements, secure photo storage and audited retention worker, verify mobile 18+ host/join effects using isolated test data.


**2026-12-07 LATEST — LOCAL SYNTHETIC REVIEW PASS, GUI DEMO SCRIPT:** Owner reports `PASS: synthetic review, permission boundaries, expiry and private-photo deletion.` and `Removed the temporary test database.` on Windows after DBA-assisted local runner. Local temporary DB cleanup confirmed; no real ID documents collected. User next goal is interactive Google-owned admin page testing Approve and Decline. Created `services/api/scripts/run-interactive-review-demo.mjs`, a separate disposable localhost demo with new randomly named `tokea_review_demo_<12 hex>` DB; generated 2 fictional pending applications and synthetic images via actual encrypted upload, uses same real Google OAuth sign-in on loopback `127.0.0.1:4400/admin`, and tests decisions by polling sandbox only. NORMAL API MUST BE STOPPED FIRST; script refuses occupied port. Real `tokea_dev` untouched, `.env.local` unchanged, real upload flag OFF. On Ctrl+C, best effort remove scratch DB and generated files; note forced shutdown risk. CI smoke-test added with dummy owner, synthetic photos and real review functions; CI + owner's interactive browser QA pending. README has safe PowerShell command. Do not use real ID/selfies or share secrets.


**LATEST 2026-12-07 M9 WINDOWS PERMISSIONS FIX:** Owner ran `bun --env-file=.env.local scripts/run-synthetic-age-review.mjs` successfully past branch pull but received `permission denied to create database`, because local app PostgreSQL role lacks global CREATEDB. This is expected for restricted app role; no verification flow/DB data bug. Rather than risky `ALTER USER ... CREATEDB`, patched sandbox runner with ephemeral `TOKEA_TEST_ADMIN_PASSWORD` (default DBA role postgres) used ONLY on maintenance `postgres` database to CREATE/DROP a random `tokea_review_test_<hex>` with `OWNER` the ordinary Tokea app role. Test children inherit original app DATABASE_URL targeting scratch DB; DBA secret and live app credentials are stripped from child environment. DBA password must be entered privately with PowerShell `Read-Host -AsSecureString` and temporary env var, erased in finally; no secrets in GitHub/progress/chat. Added CI restricted login to exercise admin-assisted mode and README commands. No original database, permanent role grants, real Google owner or ID/photo intake changed. Local owner Windows retry pending.


**NEWEST 2026-12-07 — NATIVE ID-UPLOAD BLOCK CONFIRMED + SAFE SYNTHETIC RUNNER:** Owner provided Android screen screenshot showing `Document uploads are unavailable`, no ID/selfie photo capture controls, working approved purple Tokea styling. This confirms `canUpload=false` UX as intended; still no actual document collection. Since owner has linked Google OAuth admin, next step is synthetic-only verification testing in an isolated DB, avoiding pollution of existing `tokea_dev` member data. Added `services/api/scripts/run-synthetic-age-review.mjs` and npm alias `test:synthetic-age-review`, which requires source local `tokea_dev`, creates *new random* `tokea_review_test_<hex>`, migrates it, runs only synthetic encrypted ID/review/deletion plus signed HTTP integration suites in a child process, then drops *only newly created DB*. Tests include strict local test DB guard via `services/api/src/test-db-safety.ts`; they refuse to touch `tokea_dev`. No real Google owner login or document uploads triggered. CI/user local runner success pending. Docs in `services/api/README.md`. Existing live backend remains unchanged, uploads OFF; safe demo is not production validation.


**LATEST 2026-12-07 — M9 AGE-REVIEW FAIL-CLOSED UI + RETENTION:** After finishing phase-1 drink banners, owner requested to proceed with age-verification/admin review. Owner's Google identity is linked (previously verified); reviewer admin panel works but the real user ID/photo upload flag is OFF. Found an important bug: `getVerificationStatus()` previously reported `canUpload:true` even when intake disabled, and mobile `app/verification.tsx` showed camera/gallery controls anyway. Patched status and UI to **not collect any photos** if backend returns canUpload:false; screen shows an honest unavailable state, with no age gate bypass. Also found deletion/expiry worker was tied to the upload flag, so turning off intake could suspend photo cleanup. Removed that coupling, kept cleanup running and added missing-photo-folder protection against silently discarding queued deletes; synthetic verification suite tests this shutdown scenario. No new DB migration and **no real IDs collected**. CI and owner local visual recheck pending; next meaningful feature test uses disposable PostgreSQL with synthetic photo fixtures and Google staff role, not active database. See `services/api/README.md`. Preserve local credential secrets/OneDrive backup, lockfiles and stash.


**MOST RECENT 2026-12-07 — AUTOMATIC CATEGORY BANNER PHOTOS PHASE 1:** Owner requested realistic *different* banner image per drink category, with wine explicitly depicting several real wine glasses, and a full terminal-ready patch. A new curated map `apps/mobile/src/drink-photos.ts` assigns **14 unique** remote images (Wine photo `photo-1690986535140-dc095e75b726`, a confirmed multi-glass wine tasting). `getDrinkBanner(category)` is used identically in **Host live preview**, **Discover session cards**, and **session detail**, without post/database/API changes. `apps/mobile/BANNER_PHOTO_SOURCES.md` lists photo/author license links; Muratina remains genuine Kenyan Commons calabash photo, Commons attribution must be verified preproduction. Native source tests require category coverage, distinct stable URLs and matching source bindings. Pending GitHub CI and owner device QA. Run `git pull --ff-only` on feature branch, `bun install`, `bun run test:copy`, `bun run typecheck`, then clear/restart Metro. Age enforcement remains untouched, real-ID uploads remain OFF.


**LATEST 2026-12-07 M8 MOBILE APP REDESIGN:** User loved redesigned *admin* UI and explicitly requested polished professional, intuitive consumer app. GitHub Expo app updated (M8 series commits `be4e173`, `b485b78`, `9291a3d`, `de3324b`, `58bcd41`, `1428a53`, `f8ceaf2`, `76be7ed`) with full UX refresh across welcome, real phone OTP, Discover, Requests, Chats, Profile, notifications, Host, session details, age review and policy. New dynamic icon font: `@react-native-vector-icons/ionicons@14` + `expo-font@58`; run `bun install` on owner's PC. Preserve actual OTP→Discover, saved in-app age notice & read state, unapproved host/join/chat lock, staff Google permissions, encrypted review photos, cleanup. Lovable concept project `fe9b6fa2-db40-4266-b91e-32d8324444b1` was created as **separate fictional-data design reference**; it generated prototype code but hit out-of-credits/needs-attention, so no guaranteed preview/live deployment. Details: `apps/mobile/DESIGN_M8.md`. **Final CI and device screenshot acceptance needed; real uploads are OFF.** Owner should pull, install dependencies, test scripts, restart Metro and verify UI; DO NOT delete stash, lockfiles or generated Android folder. After user approves design, finish synthetic age verification workflow and review/age gating.

**2026-12-07 MOST RECENT OWNER ADMIN CONFIRMATION + DASHBOARD DESIGN (CI PASS):** User screenshot of local `http://127.0.0.1:4400/admin` shows authenticated reviewer queue and owner-only team invite card; local readiness now says Google credentials PRESENT, owner role PREPARED, owner Google login VERIFIED & LINKED, uploads OFF. **Google owner login successfully completed locally**. User strongly disliked primitive UI, so the self-hosted admin frontend is redesigned in `services/api/admin/{index.html,admin.css,admin.js}` (dark sidebar, branded gradient Trust & Safety hero, three truthful overview tiles, polished pending queue and empty state, mobile-responsive split layout, enhanced photo-review cards, owner-only team-invite form, accessible labels/keyboard). Existing secure Google OIDC code and real-ID upload flag unchanged. New `services/api/src/admin-ui.test.ts` tests structure/no remote assets. Next: pull/reload browser, check cosmetic UI, then functional age-review with synthetic images on isolated database. Do not access/collect real identity photos or confuse empty queue with verified upload flow.


**2026-12-07 NEWEST OWNER BOOTSTRAP RESULT:** Owner privately configured Google OAuth credentials in `.env.local`. Their local `check-admin-readiness.mjs` output showed all infrastructure ready, including Google credentials, but owner role initially not bootstrapped. Owner then executed `bun --env-file=.env.local scripts/bootstrap-owner.mjs` with their chosen verified Google email, and tool output was **"Owner email prepared. Sign in using Google with the same email."** Therefore a local owner role was inserted successfully, **but Google sign-in has not yet happened**, and `staff_google_identities.google_subject` remains unconfirmed. DO NOT bootstrap twice or print/retrieve/persist the email or secrets. Next: restart local API and visit `http://127.0.0.1:4400/admin` to sign in with the same Google account, then rerun readiness check and confirm owner Google login `VERIFIED & LINKED`. If redirect fails check consent test user and callback exact match. Real ID upload stays OFF. Google staff login and reviewer photo access need real on-device owner confirmation before declaring done.


**2026-12-07 OWNER ACCOUNT SETUP STATUS:** Added `services/api/scripts/check-admin-readiness.mjs` (script alias `bun run admin:check`) that prints only safe config and owner-role statuses, and hardened one-time `scripts/bootstrap-owner.mjs` against nonlocal/non-Tokea databases and missing Google sign-in configuration. Detailed runbook in `services/api/README.md`. Actual verified Google owner email, OAuth client ID/secret, OIDC consent setup and staff browser login are still user-specific and **not configured by this GitHub update**. The owner must do those locally; do not invent email or secrets. Keep real ID uploads off. Once Google staff reviewer access is established, use only isolated synthetic photos to test submission, approval/rejection, encrypted deletion and host/join enforcement. Never modify other local PostgreSQL databases.


**LATEST 2026-12-07:** Owner confirms OTP, bell navigation and OS permission UX are good; wants bell badge cleared on viewing inbox and secure owner/admin age-review work. Implemented authenticated PATCH /v1/notifications/read-all, native focus-based acknowledge, and owner-only per-user status refresh on Discover. Tightened requireAdmin to demand verified Google email, matching staff_google_identities google_subject, and admin_memberships role, preventing phone-only JWT access even with misassigned role. Added synthetic server tests. Real Google client/owner email is NOT provided, owner is NOT created. Verification uploads remain disabled; do not collect real identity images until legal/private-storage/cleanup review. CI and emulator evidence not yet established; next steps are secure owner bootstrap and local synthetic review testing.


**2026-12-07 LATEST PUSH UX / INBOX FIX:** Owner confirmed OTP → Discover works and age reminder exists, but top-right Notifications icon was not tappable. Changed Discover to a fixed 52x52 Pressable bell with 12px hitSlop, unread badge and explicit `router.navigate("/notifications")`. Android / iOS push permissions are now requested by the **native OS only once**, on the first signed-in Discover visit with undetermined permission; persisted `tokea_notification_permission_asked_v1` prevents repeat prompts after decline. AppState foreground listener rechecks phone Settings and attempts secure registration if/when project is configured. Removed the manual opt-in UI from Profile; in-app inbox remains available without OS permission. `src/notification-policy.ts` and `scripts/check-display-copy.mjs` test prompt policy and clickable bell. `src/push.ts` no longer blocks displaying the permission dialog merely because EAS/HTTPS are not set, but it still **does not attempt remote registration without real Expo project ID and HTTPS**. No device OS push can be delivered with the current `app.json` placeholder and local HTTP API. CI passed for code commit `48ea55c` in runs `47841922925` and `47841934626`; owner's device bell and permission prompt test remain pending. Owner wants age verification/admin flow after this. Offline token deregistration is an unresolved release-hardening case.


**2026-12-07 LATEST USER UX REQUIREMENT / CODE UPDATE:** Phone OTP login must NOT route straight into age-document upload. It now goes to `/(tabs)` Discover for ALL authenticated users. During `verifyPhoneCode` (within DB transaction) an unverified user receives a persistent `age_verification_required` notification with `app_route='/profile'`, instructing `Profile → Verify my age`. SQL migration `services/api/db/0014_age_verification_signin_notice.sql` adds the notification kind and partial unique index (one reminder per account). Readable in `/v1/notifications`; Discover fetches inbox unread count and marks new notices, and tapping Profile-route notifications goes to `/(tabs)/profile`. No OS push is sent by this notice. Staff approval marks the old notice read and host/join server guards are not relaxed. Modified `phone-auth.integration.test.ts`, `verification.integration.test.ts`, and native `check-display-copy.mjs` to test the behavior. **CI evidence:** code commit `0c2541b` passed all six GitHub jobs (native-foundation, api-foundation, build-and-test in both workflow runs), but the owner's local database migration, API restart and emulator OTP/inbox path have **not** been tested yet. See runs https://github.com/Mutethia-glitch/tokea/actions/runs/47839685318 and https://github.com/Mutethia-glitch/tokea/actions/runs/47839704437. Owner must pull, run migrations, rebuild and restart API, reload Metro, and retest OTP on emulator. NEXT after confirming this: functional age verification with approved real Google owner/admin account plus private encrypted ID+selfie review. Do not accept real ID photos until legal/compliance/retention safeguards and restricted reviewer access are verified. The old sign-in → `/verification` flow is intentionally superseded; never restore it.


**LATEST (2026-12-07) — START AGE REVIEW VALIDATION:** Owner reported the previously instructed app navigation/onboarding tests are working and believes age verification is the remaining major product gate. This is an owner report, not independently captured emulator/OTP logs. Source inspection found age-review building blocks already implemented: `services/api/src/verification.ts` (get status, upload, submit, staff queue/photos, decide, deletion/expiry), `src/private-photos.ts` (AES-256-GCM, metadata stripping, image checks, private storage), `src/admin-login.ts` and `admin/admin.js` (Google staff sign-in + restricted queue/decisions); `services/api/.env.example` defaults to `VERIFICATION_UPLOADS_ENABLED=false`. The approval path updates `users.age_verified_at`; `requireVerifiedAdult` protects actual writes. **Next AI must test with synthetic documents in isolated local environment, not production or personal IDs**, validate deletion even after interruptions, reviewer permissions, declined/expired paths, duplicate decisions, approval unlocking host/join, and legal/privacy readiness. Do not simply set `VERIFICATION_UPLOADS_ENABLED=true` in the active dev database or ask for real ID/selfie. Other production push, EAS, iOS, moderation and compliance tasks remain; do not call Tokea launch-ready.


**2026-12-07 LATEST NAVIGATION FIX:** `apps/mobile/app/(tabs)/profile.tsx` now routes successful sign-out to `/welcome` (previously `/sign-in`), so unauthenticated users see the approved preview first. `apps/mobile/scripts/check-display-copy.mjs` checks the route to prevent regression. Owner's account is signed in but age-unverified on Android emulator. On next test, first tap Host a drink to confirm age gate; then Profile → Sign out and verify welcome. This revokes current login token: to continue authenticated tests, configure local M7 backend and access the Africa's Talking sandbox simulator for another OTP. Never weaken server age checks or use real ID during local UX testing. Previous icon generation, copy and TypeScript checks were already green; CI/device confirmation of this latest small change still pending. Preserve local stash/backups.


**NEWEST HANDOVER / 2026-12-07:** Development has resumed and the Git pull blocker is RESOLVED. Read `RESUMED — local Git recovery + successful source validation (2026-12-07)` above first. Do NOT follow any historical instructions that describe the checkout as still blocked or paused. Preserve `stash@{0}`, the external backup, and any untracked Bun lockfiles. Source tests and icon generation passed locally; next is SDK-path fix and on-device Android rebuild/QA. This is a GitHub-only status update; it does not alter the owner's Windows files.


**MOST RECENT — PAUSED:** Read `PAUSED — local Git synchronization (2026-11-20)` above **before** following the historical handover. The owner specifically asked to stop building and document the blocker. The latest local status has four tracked edits + three untracked directories/filesets; Git pull is aborted. Older advice below to immediately pull or prebuild is **superseded** until the conflict is safely resolved. This is a GitHub-only documentation commit; it does not alter the owner's Windows files. Keep original local design, assets, files, branch, database and API secrets safe.


**Latest update:** The exact Tokea icon IS now available: source `apps/mobile/assets/tokea-app-icon.svg`, from user's purple square with two white glasses. `scripts/generate-icons.mjs` uses development-only `sharp` to generate 4 gitignored PNG outputs (`icon.png`, `adaptive-icon.png`, `monochrome-icon.png`, `brand-mark.png`). `app.json` wires Expo/iOS/Android icons; `src/branding.tsx` renders the same derived glass mark. Run `cd apps/mobile; bun install; bun run generate:icons; bun run test:copy; bun run typecheck` before prebuild. CI also generates icons before Expo export. Source PNG as provided by user is visually equivalent to vector, but device raster result still needs visual verification. Any older handover sentence claiming icon missing is historical and superseded.
**Escaped copy:** `src/display-copy.ts` fixes literal escaped newlines/tabs in native Text presentation including request/session/chat/notification content; age instructions have individual bullets. Test script `bun run test:copy` guards against regressions. Do not display raw code/JSON or substitute web mock data in native.
**Latest owner blocker:** After earlier successful Android debug APK, Gradle now reports Android `SDK location not found`. Windows user SDK previously confirmed at `$env:LOCALAPPDATA\\Android\\Sdk`; write ignored `apps/mobile/android/local.properties` with forward slashes, set session `ANDROID_HOME` and `ANDROID_SDK_ROOT` to that folder. Do not commit absolute user paths. Preserve local `android/` and secrets, avoid `expo prebuild --clean` or deletion. Re-run icon generation/prebuild, then low-worker Gradle build. **Build/test checks passed on commit `d87103c` (GitHub Actions runs `44662846043` and `44662853420`)**; emulator has not validated the update.


**Repository/branch:** `Mutethia-glitch/tokea`; active working branch `feat/kenya-otp-gmail-photos-push-local` (old head `cea3767`), NOT divergent `main` (feature ahead 29, behind 10 at last compare). User has Windows checkout `C:\\Users\\promi\\tokea`; keep using M7 branch. `main` has different OTP endpoints and migrations. Do not reset or merge blindly. User's local changes: `services/api/compose.local.yml` modified by one line, `services/api/bun.lock` untracked and private `.env.local` ignored; do not overwrite them. `AGENTS.md` requires updating `PROGRESS.md` in each major commit.

**Product/visual authority:** native Android/iOS Kenya social discovery for 18+ only; NO customer website, Supabase, demo sign-in or mock native accounts. User requires native UI closely follow the **GitHub checked-in approved preview**. Reference `src/components/tokea/onboarding.tsx` for landing hero ("Find your people. Share a drink."), rounded adult notice and purple Get started; `src/components/tokea/bits.tsx` for two-glass icon beside lowercase `tokea`; `src/styles.css` for actual Instrument fonts and design tokens. Older Lovable is NOT authority. User screenshot exposed literal `\\n` in age-verification instructions; this commit replaces the broken string with proper line-separated bullets. User explicitly said the **adult notice card must contain ONLY "For adults 18+ only"**, with nothing below that line within the card. New `apps/mobile/app/welcome.tsx`, `src/branding.tsx`, updates sign-in/age/Discover. Platform serif fallback is still not exact Instrument Serif; check licensed font bundling and actual emulator spacing. The exact paired-glass **launcher icon** was subsequently provided as the matching 1024px PNG and SVG. The checked-in SVG and `generate-icons.mjs` now generate icon PNGs and configure `apps/mobile/app.json`; the actual updated launcher **still requires device build/visual check**.

**Verified local stack:** Windows 11 Intel i5 ~16GB RAM, Bun 1.4.4, Temurin Java 17, Android emulator running. Native build first failed confirmed JVM native OOM in `android/hs_err_pid2944.log`; second failed Ninja mkdir on long reanimated C++ build path. User installed Android SDK CMake 3.31.6 / Ninja 1.12.1, ran Gradle `--no-daemon --max-workers=1`, reported `BUILD SUCCESSFUL` and shared age-form screenshot. Source changes in current commit have NOT been device-validated; iOS and pushes not tested. Avoid unnecessary Gradle rebuilds: JS UI changes can update via Metro restart/reload on dev APK.

**Local backend:** PostgreSQL 18 127.0.0.1:5432, database `tokea_dev`, role `tokea_app`; 13 migrations applied. M7 API healthz `http://127.0.0.1:4400/healthz` ok, server started `bun --env-file=.env.local dist/server.js` from `services/api`. M7 auth `POST /v1/auth/request-code`, `POST /v1/auth/verify-code`, `OTP_AUTH_ENABLED=true`, `AT_MODE=sandbox`, `AT_USERNAME=sandbox`, private `AT_API_KEY` and `OTP_HMAC_SECRET`. Tokea backend successfully sent OTP to Africa's Talking sandbox simulator, verified user's six digits and returned auth token plus `ageVerified=false`. Not production SMS, age or ID validation. Do not enable private ID upload or expose keys. User previously pasted real-looking DB password: encourage rotation privately; never repeat/commit secrets. Do not touch separate SentinelX school databases.

**CI result:** Commit `122e8f2` completed both push and PR workflows; all native-foundation, API-foundation and build-and-test jobs were successful (runs 44660227149 / 44660233793). These checks do NOT confirm pixel-perfect matching or in-app OTP on an emulator. **Next actions:** User should pull the committed update on same branch (`git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local`; only if local state still compatible), `cd apps/mobile; bun run typecheck`, restart Metro `bunx expo start --dev-client --localhost -c`. Emulator `.env.local`: `EXPO_PUBLIC_API_URL=http://10.0.2.2:4400` and `EXPO_PUBLIC_ALLOW_LOOPBACK_HTTP=true` (local emulator only, NEVER physical/production). Check welcome route from signed-out Discover, logo parity, adult notice and bullets. Actual native OTP login and restricted unverified account flow still require emulator checks. Don't treat an API 200 or push enqueue as actual age verification or device delivery. Continue recording milestone status and handover in this file.

## Changelog

### 2026-12-09 — audit pass: mobile authentication and account isolation
- Serialize rotating refresh requests; reuse a newer token when a delayed 401 arrives, fence stale account operations, preserve refresh on transient errors, bound fetch, use shared authenticated transport for profile and verification, reject invalid token responses. Guard avatar fetch and device registration against stale account changes. Initial auth/storage CI passed; final verification pending.

### 2026-12-09 — audit pass: push isolation and API safety
- Fixed cross-account queued push delivery after token rebind, stale leases/exhausted jobs, overlapping poll callbacks and late receipt disabling re-registered device. Added mocked provider regression, stricter chat read membership and notice recipients, UUID routing and coarse API error logging. At-least-once provider delivery still possible after ambiguous network outcome. CI/device QA pending.

### 2026-12-09 — audit pass: authentication, storage and test safety
- Serialized OTP issuance on missing rows, preserved cooldown while removing consumed HMAC, rejected inactive accounts, added mocked concurrency/replay checks. Serialized initial identity uploads, fixed profile cleanup on connection failure and RSA cache validation. Globally gated Vitest to isolated DB. Baseline CI green; new checks pending. No production or member DB tests.

### 2026-12-09 — composer typecheck correction
- API integration/build passed for host conversation/request changes. Native typecheck found TextInputType ref mismatch; use React ComponentRef<typeof TextInput> to match native input instance. Final CI and Android keyboard behavior pending.

### 2026-12-09 — supplied photo committed and obsolete credit removed
- Recovered exact owner-supplied local JPEG TypeScript patch (43,998 bytes), committed it and removed Wikimedia fallback/credit from all three banner surfaces. Publication rights confirmation and device QA pending. No new schema or native dependency.

### 2026-12-09 — native chat and keyboard repair
- Chats uses authorized conversation API rather than accepted requests. Requests refresh on focus/poll/pull and reflect eligibility flags. Composer focuses once on active chat entry; tapping remains available, closed chats read-only. Location action above message list, host can pre-share privately. Fixed prior TS2322 FlatList header null. CI/device QA pending.

### 2026-12-09 — host conversation and request repair
- Backend chat list now includes active hosted and approved guest conversations, closed history read-only; host can pre-share privately before approval. Acceptance checks expiry and eligibility, request lists expose action availability. Signed HTTP and service regressions added; native wiring and CI/device QA pending.

### 2026-12-09 — complete native spacing pass
- Aligned verification, privacy, welcome, login and bottom tabs with shared layout tokens. Added source-level spacing checks. Actual device visual and CI verification pending. No new dependencies, migrations or backend behavior changes.

### 2026-12-09 — profile and communication spacing
- Aligned profile editor, meetup rows, preference cards, request segment tabs, chat rows and bubbles, message composer and notifications with shared spacing/field/control tokens. Preserved existing private place sharing and age checks. CI/device rendering pending. Owner requested a replacement Muratina photo, but received attachment is the previous host badge screenshot; no photo replacement made.

### 2026-12-09 — shared native spacing system
- Added shared spacing tokens and field style, aligned core cards/Host/Discover/detail, standardized controls and chip gaps, allowed metadata wrapping. CI/device QA pending; remaining screen-specific spacing follow-up. No backend or authorization changes.

### 2026-12-09 — free host-entered venue sharing
- Owner selected manual public venue name and general area with private Google Maps search link after approval and directions in existing chat. Removed paid Places routes/module and mobile autocomplete; no credentials/billing. Migration 0020 permits name-only venue record (coordinates both null or both present), retains legacy pins. Public area geocoding best-effort, no distance if unavailable. Private venue remains gated until host explicitly sends and expires on end/takedown. Added synthetic regression and URL tests; CI and emulator pending. Name-based link can have multiple results, not a verified pin.

### 2026-12-09 — Google Places configuration and privacy notes
- Documented disabled-by-default opt-in, restricted server credential, local request cap versus provider quota/budget, no member ID/device GPS sent in venue search, third-party terms and retained/derived location review. Updated privacy copy and data register. Production use and live activation remain pending. No native rebuild or additional migration required for this change.

### 2026-12-09 — native Google Places picker
- Removed Search in Maps, Check selected pin on Maps, legacy venue geocoder and explicit search button. Added 350ms type-ahead, stale response guard, serialized API calls, selectable venue/address suggestions, selected place details and Google Maps text attribution. Device location remains only for nearby discovery. API disabled by default; key, billing, quotas, permitted storage/derived distance and map interoperability review remain open. No new native dependencies or database migration. Native/CI validation pending.

### 2026-12-09 — Google Places backend
- Owner requested native type-ahead suggestions, replacing external Maps search. Added server-only API key, disabled default, authenticated/age-gated endpoints, Kenya-only queries, selected prediction validation, short-lived session tokens, request caps and synthetic tests. Live Google key/billing/terms review not configured. No provider calls made. Mobile wiring pending.

### 2026-12-09 — simplify venue picker
- Owner rejected manual coordinate inputs. Removed both fields and manual pin handler, replaced fallback instructions with human-readable name/neighbourhood search, added Add place + to mapped results, and prevented edits during lookup. Exact selected venue still stored privately. No new native dependencies, migration or backend changes. Regression assertions added; CI and emulator validation pending. Device geocoder coverage remains a limitation.

### 2026-12-09 — Muratina local image preparation
- Owner reports remote thumbnail still blank. Verified original image and license on Wikimedia, original checksum 574fbbe386f17c612a803ee0a9afa0162ce05dab, size 2063459. Assistant runtime download failed, so did not claim bundled bytes. Switched fallback to original source and added local preparation command that verifies size/SHA-1/dimensions and strips metadata/resizes into data URI; user run and device rendering pending.

### 2026-12-09 — private pin chat and bio cards
- Host receives a Send location button in chat when accepted participants exist and a saved place is available; native pin card offers map links. Requests routes host to chat. Short bio rendered on card and detail; badge placed next to flexible-width host name. Regression assertions updated for automatic nearby and scroll guards. CI/device QA and Muratina asset pending.

### 2026-12-09 — app-wide scrolling stability
- Owner reports forced scroll-to-top across all pages. Set scrollsChildToFocus=false and removeClippedSubviews=false on native ScrollView/FlatList across Discover, Profile, Requests, Chats, Host, verification, privacy, detail, sign-in, welcome and notifications. Keyboard taps handled; existing Discover cards retained during refresh. This targets automatic Android focus scrolling and clipping; actual root cause and emulator regression still unverified.

### 2026-12-09 — automatic nearby discovery and venue picker
- Native Discover automatically requests foreground permission once after sign-in, updates on foreground, falls back on denial. Removed location button. Host searches OS geocoder, confirms public area and exact pin; Maps search/manual pin fallback if geocoder unavailable. No paid maps provider provisioned. Added 240-character bio input and retained existing cards during refresh. Remaining chat/card and asset updates pending; app-wide scroll controls added in subsequent commit.

### 2026-12-09 — private venue and meetup bio backend
- Added migration 0019, optional 240-character bio, separate private venue pin, server-controlled chat location projection and host-only explicit send after accepted verified guest exists. Venue remains out of discovery DTO/notifications; pin removed on takedown or end cleanup, chat keeps neutral text. Public mapped distance uses coarser area cell; no raw viewer point persistence. Regression coverage added; CI and mobile changes pending.

### 2026-12-09 — central Host navigation action
- Owner requested plus sign with Host label between Requests and Chats; removed Discover promotional host banner and hosting suggestion in empty state. Added nonpersistent action tab with fresh authentication/age check and duplicate-tap guard. Direct host route now independently checks approval before showing form; API remains authoritative. Native regression checks added. New CI/device rendering pending; no additional native dependencies or database changes.

### 2026-12-09 — local meetup area migration applied
- Owner reported `Applied 0018_meetup_area_cells.sql`. Both final feature/documentation CI workflows passed (48312614190/48312599563). Local API build/runtime and new Android build/device QA remain pending. No push delivery or production approval inferred.

### 2026-12-09 — rollout and location privacy documentation
- Updated native privacy notice, draft policy, data register and API/mobile rollout instructions for foreground-only approximate locations, optional host cell, body-only viewer query, expiry while API runs, cancellation and server-derived badge. New feature privacy/provider review, independent expiry uptime/anti-triangulation and real push delivery remain production blockers. CI and local migration/rebuild pending.

### 2026-12-09 — feature regression and approval push checks
- Added native same-day time boundary and feature wiring assertions; verified Muratina source/licensing and direct thumbnail in browser. Approval inbox/push copy now links to Profile and states age-verified badge; synthetic regression asserts enabled-device queue only and exactly one final decision. Host may take down their own post even if eligibility later revoked; no other host privileges changed. Earlier implementation CI run 48312136386 passed; final CI and device testing pending.

### 2026-12-09 — profile, verification badge and meetup management
- Redesigned native profile into a compact header and collapsible editor, active My meetups with confirmed host-only take-down, and verified badge on profile/cards/detail based on server status. Added direct 500px Muratina thumbnail (source Re-sendings, CC BY-SA 4.0, verified source URL in browser) with attribution. Existing approval notice is atomically queued for push-enabled devices; real remote delivery unconfigured. Native/CI verification pending.

### 2026-12-09 — native same-day hosting and nearby controls
- Added custom place input, optional public-area geocoding/current-location attachment, EAT time and duration only, Discover opt-in foreground location and nearby API call. Added Expo Location/development client dependencies and no background permissions. CI and emulator checks pending.

### 2026-12-09 — hosting/discovery backend phase
- Owner reports age verified and requests custom places, same-day timing, nearby cards, Muratina photo, takedown, profile redesign, verification badge and phone approval notifications. Added migration 0018, API distance bands/ordering, same-day start, host-only takedown with participant cancellation notices and server-derived verified flag. CI and local QA pending; mobile changes next. Real push already enqueued on review but external delivery unconfigured.

### 2026-12-09 — Android development build and verification UI working
- Owner reports Android bundling successful, app opened and verification panel buttons working. No upload, review or deletion yet reported; exact dependency changes not inspected. Next synthetic-only mobile upload/decline/deletion, and reconcile local development client dependencies.
- No production or real identity processing authorization inferred. Existing quiet launcher local popup absence and scheduled post-recovery exit results still unconfirmed.

### 2026-12-08 — local monitor recovery verified
- Owner reported local RECOVERY alert at 18:42:06.919Z and healthy monitor completion 18:42:06.921Z after API unavailable alert. Mail remains disabled. Corrected launcher CI runs 48132861409/48132847082 passed all eight jobs. Actual absence of popups and post-recovery scheduled exit results still not confirmed.

### 2026-12-08 — quiet launcher heartbeat evidence
- Owner reported fresh cleanup success 18:36:39.092Z and monitoring completion 18:37:30.385Z with `api_unavailable`, mail disabled. Monitoring correctly reports API reachability failure; healthy API recovery, scheduler exit codes and popup absence still pending. Corrected launcher CI runs 48132861409/48132847082 passed.

### 2026-12-08 — quiet launcher CI harness correction
- Both original Windows CI jobs printed PASS for synthetic launcher checks but failed the workflow step because the last intentional nonzero native exit code remained set. Other six jobs passed. Explicit successful test exit now follows all assertions; added actual wscript.exe exit-code assertions via Start-Process -Wait -PassThru. New CI pending. Runtime task launcher unchanged.

### 2026-12-08 — quiet task actions installed locally
- Owner confirmed both existing tasks Ready and launching system wscript.exe. Upgrade permission and running-task guard obstacles resolved. Actual automatic execution and absence of popups remain pending verification; no production or real identity processing inferred.

### 2026-12-08 — quiet task upgrade permission issue
- Owner reported cleanup action update succeeded, second task update denied by Windows (HRESULT 0x80070005). Script attempts rollback; actual resulting actions not yet inspected. Recommend elevated PowerShell under same account and verify both actions and later scheduled runs. No task disabled or credentials changed by intended upgrade.

### 2026-12-08 — quiet local scheduled task actions
- Owner reports periodic CMD popups interrupt work. Added visible/inspectable scheduled-task action upgrade to invoke the same Bun checks via Windows Script Host without console windows, wait for exit and propagate status. Cleanup child also requests windowsHide. Existing principals/triggers/settings retained; no task disabled, no real intake or secret changes.
- Added Windows synthetic launcher regression for exit codes and working directory; CI and actual scheduled runs/popup verification pending. Owner confirmed emulator installed; Metro connection and mobile synthetic QA pending.

### 2026-12-08 — enabled-state scheduled security services verified
- Owner reported cleanup run 17:16:23 EAT and health monitor run 17:17:23 EAT, both exit 0 with zero missed runs and next runs scheduled. Cleanup heartbeat 14:16:25.364Z; monitor completion 14:17:24.853Z, healthy, email disabled.
- Enabled-state operational backend checks complete locally. Synthetic Android upload/review/deletion and eligibility QA remain pending. No real document collection or production/regulatory clearance inferred.

### 2026-12-08 — enabled-state cleanup and monitoring verified
- Owner confirmed independent cleanup finished successfully and read-only monitoring reported all local operational checks healthy after enabling local identity intake; no alert sent. No real or synthetic photo upload reported in this test.
- Automatic scheduled execution with intake enabled and synthetic mobile end-to-end QA remain pending. No production or legal processing authorization inferred.

### 2026-12-08 — controlled local intake runtime enabled
- Owner confirmed API health security response: service tokea-api, identityIntakeDisabled False, identityIntakeMode enabled. No actual photo collection or enabled-state worker success reported yet.
- Next verify independent cleanup and monitoring under enabled mode and controlled fictional-only end-to-end testing. No production activation or regulatory approval inferred.

### 2026-12-08 — local storage ACL and Git exclusion evidence
- Owner supplied `icacls` output: private directory current account and SYSTEM only, non-inherited; `.env.local` inherited current account, SYSTEM and Administrators. Git ignore rules matched both paths. No actual key or account data copied. Effective administrator isolation, backup/sync exclusion, historical tracking and key custody not established by these outputs.
- Controlled local enabled-state test with fictional data is next; no actual flag change yet confirmed, no production or real ID processing approved by these checks.

### 2026-12-08 — local activation prerequisites all pass
- Owner reported all eight read-only activation checks PASS: private directory/path policy, independent 32-byte key, dormant audit hold, linked owner, empty open-case/deletion queues, cleanup and monitoring heartbeats, and runtime disabled intake. No secrets or real identity content shared.
- NTFS ACL evidence, backup/sync exclusion, key custody, external delivery and applicable regulatory processing requirements remain open; no live activation authorized by preflight.

### 2026-12-08 — activation preflight and CI verified
- All six jobs passed for `2443f81` (48069097856/48069073515), including enabled-intake cleanup and monitor regression. Owner read-only local preflight reported six PASS and two NOT READY (private directory and independent key). No open cases/deletion jobs; owner linked, cleanup and monitor fresh, audit purge disabled/hold ON, runtime intake OFF.
- Secure local storage/key provisioning and ACL/backup review pending; no real ID processing, secret change or regulatory filing verified.

### 2026-12-08 — owner-reported adviser approval and intake activation preparation
- Owner reports adviser approval of supplied documents and requests enabling identity collection. Approval recorded as reported, no independent signed opinion or ODPC filing/registration verified. Actual intake remains OFF; no local configuration, key or directory changed.
- Fixed independent cleanup flag dependency; explicit monitoring expected mode and stricter enabled-mode storage/key checks, synthetic regressions and read-only prerequisite script added. No auto-activation or production rollout; new CI and owner checks pending. M12 request intake source not committed during interruption.

### 2026-12-08 — M11 phase 6 draft Kenya privacy and DPIA readiness
- Added draft DPIA (13 qualitative risks, all residual high/critical pending mitigation), processing/retention register, rights/breach/staff playbook and launch NO-GO approval checklist. Grounded in repository schema 0001–0017, existing API behavior and Kenya DPA/ODPC references. Identified gaps for minor screening, lawful basis, versioned consent/withdrawal, selective rights/erasure, expired OTP/refresh and other retention, provider contracts/transfer and external production controls.
- Corrected draft policy scope/status; no legal sign-off, controller identity, registration, DPIA filing, retention approval, live data processing, provider activation or code changes. No new CI claims; documentation-only update, owner/counsel review pending.

### 2026-12-08 — M11 phase 5 local completion
- Owner reported automatic monitoring execution at 16:02:23 EAT on December 8 following 15:57:22 EAT, exit 0, zero missed runs, next 16:07:22 EAT. Monitor completion advanced from 12:57:23.537Z to 13:02:24.435Z with healthy checks and email delivery disabled. Cleanup heartbeat separately verified on preceding check.
- Phase 5 local engineering verification complete. External always-on monitoring, actual email delivery, Windows/production storage controls, database role separation, approved retention and legal sign-off remain outstanding. Next phase privacy and Kenya DPIA readiness; real intake stays OFF and audit purge remains dormant.

### 2026-12-08 — M11 phase 5 scheduled execution verified
- Owner reported successful monitoring task run at 15:57:22 EAT, exit 0, no missed runs, next run 16:02:22 EAT; monitor completion 12:57:23.537Z healthy, email disabled. Independent cleanup heartbeat current at 12:56:24.817Z.
- A later automatically triggered run is still needed to verify recurrence; no live mail or external production monitoring tested.

### 2026-12-08 — M11 phase 5 preview delivery and task installation
- Owner confirmed local ALERT at 12:55:26Z and RECOVERY at 12:55:56Z; all checks healthy on recovery. No live email or member data in previews. Installer preflight passed; both Tokea scheduled tasks listed Ready.
- `--status3` was an invalid CLI argument. First scheduled result, corrected status check and automatic recurrence still require confirmation; task registration alone is not evidence of execution.

### 2026-12-08 — M11 phase 5 local outage and recovery verified
- Owner stopped the local API and the read-only monitor reported `ALERT: api_unavailable`; after restart the same check reported all local operational checks healthy. Both runs explicitly sent no alert.
- Stateful local incident/recovery previews and Windows monitoring task installation/recurrence remain pending. No live email, database mutation, production service or real identity intake authorized.

### 2026-12-08 — M11 phase 5 initial local monitor verified
- Both CI runs 48062587474 and 48062577318 passed all six jobs. Owner reported healthy read-only monitor, no alert sent. Next: local outage/recovery drill and separate scheduled monitoring recurrence. No external service or live mail tested.

### 2026-12-08 — M11 phase 5 local monitoring source
- Added independent read-only health/policy/retention/storage/heartbeat checks, coarse atomic local state and incident/recovery previews, optional explicitly gated Gmail delivery and separate Windows monitoring task. Tests use synthetic fixtures and a fake sender; no live emails, cloud services or real documents. CI and local verification pending.
- Defaults: five-minute monitoring, twelve-minute stale threshold, hourly reminder, no email until expressly configured. No production SLA; independent external monitoring and delivery verification remain open.

### 2026-12-08 — M11 phase 4 local verification passed
- Corrected CI runs 48061309105 and 48061298801 passed all six jobs. Owner confirmed six manual dashboard checks and read-only readiness after sign-out with zero active sessions and two security events, consistent with login/logout. No real documents or reviewer grants created; event types not separately inspected.
- Next phase monitoring and alerts. Production MFA, role separation, security-event retention and legal/privacy sign-off remain open.

### 2026-12-08 — M11 phase 4 local readiness and CI test correction
- Owner confirmed migration 0017 and dormant intake/audit policy. Initial CI runs failed two legacy expected-status assertions (401 invalid session vs 403 forbidden), while new signed HTTP security tests passed. Updated tests and added valid-but-wrong-recipient invitation denial, without changing production authorization logic. Fresh CI and local Google sign-in/sign-out verification pending.

### 2026-12-08 — M11 phase 4 staff sessions source
- Introduced short-lived Google-bound session records, live authorization, server sign-out, owner-only reviewer revocation and security event evidence; legacy staff tokens no longer authorize review, consumer sign-in unchanged. Added synthetic HTTP regression and updated demo fixtures. No real ID intake or production grants. CI and owner rollout pending.

### 2026-12-08 — M11 phase 3 CI and local readiness verified
- Both corrected CI runs 47923061810 and 47923045828 completed successfully (six jobs). Owner previously confirmed disabled policy/hold and zero counts, then reported API health after corrected rollout instructions. Corrected replay/build output not separately supplied; health alone does not establish the running source revision.
- Next phase reviewer access hardening. Production retention approval, distinct database ownership, selective holds/rights requests, evidence lifecycle and backups remain open. No real intake or live purge.

### 2026-12-08 — M11 phase 3 local readiness pass; CI trigger fix
- Owner confirmed dormant policy check, global hold ON and zero audit records/runs. Both initial CI runs failed the direct DELETE regression on SQLSTATE mismatch: restricted login denied policy-table SELECT before intended trigger refusal. No unauthorized deletion occurred.
- Changed trigger to gate protected policy lookup in a separate procedural branch after role authorization; no extra grants. Fresh CI and local replay pending.

### 2026-12-08 — M11 phase 3 dormant audit retention source
- Implemented migration 0016 with disabled policy, global hold, no retention period, bounded policy-derived purge restricted to a separate granted login and atomic aggregate evidence. Ordinary update/delete/truncate remains blocked. Migration neither deletes audit records nor creates operator roles/grants.
- Added read-only owner readiness check, synthetic CI disposable database/role regression and governance runbook. No live purge or policy approval; CI and local rollout pending. Production role ownership, selective holds/rights requests, evidence and backup erasure remain launch blockers.

### 2026-12-08 — M11 phase 2 local verification passed
- CI run https://github.com/Mutethia-glitch/tokea/actions/runs/47893016398 passed all three jobs. Owner reported disabled intake, location policy PASS, no created private directory or configured key, local typecheck/build/cleanup PASS, zero outstanding or overdue jobs, current independent heartbeat and API health after port 4400 conflict.
- Health check verifies API availability, not the precise running source revision. No production storage/NTFS ACL/key rotation or real identity processing verified. Next phase: controlled audit retention design.

### 2026-12-07 — M11 phase 2 private storage source hardening
- Added authenticated UUID binding for new AES-GCM envelopes, backward-compatible legacy decryption, strict key format, separate write key check, private directory isolation, link/hardlink and POSIX permission validation, bounded file reads, and synthetic regression coverage.
- Added read-only owner configuration check and key lifecycle/storage runbook. No changes to existing secrets or data, no hosted infrastructure, no migration and no real intake. Windows ACL, cloud storage and key rotation still require deployment validation. CI and Windows rollout pending.

### 2026-12-07 — M11 phase 1 local rollout complete
- Owner confirmed normal API health after automatic scheduled cleanup validation (`ok=True`, `service=tokea-api`). Local phase 1 complete; no production uptime, independent external alerting or real ID collection claimed.
- Next phase: private storage and encryption security, with uploads disabled.

### 2026-12-07 — Automatic independent Windows cleanup recurrence passed
- Owner confirmed automatic run at 21:31:23 EAT, result 0, next run 21:36:22, heartbeat 18:31:24.822Z, following earlier successful run at 21:26:22. Local five-minute recurrence verified.
- Restart normal API and confirm health before phase 2. Local scheduler does not establish production always-on operation or a guaranteed 24-hour deletion SLA. Intake remains disabled.

### 2026-12-07 — First independent Windows scheduled cleanup passed
- Owner reported successful scheduled task result 0, zero missed runs, next run five minutes later, and heartbeat advancing beyond initial preflight. Installer fixes are locally validated. Automatic recurrence and subsequent API restart remain pending; no new real ID data collected.

### 2026-12-07 — Windows installer version probe compatibility
- Owner confirmed executable discovery worked, but Windows PowerShell 5.1 native command argument handling produced an unterminated JavaScript string in the version probe. Replaced the inline JS with `bun --version`, preserving executable path validation and preflight. No task registered by failed attempt. Retry pending; no new Windows pass claimed.

### 2026-12-07 — M11 CI green; fix Windows Bun shim discovery
- All six GitHub CI jobs passed on `82ccea8`. Owner installation stopped at `Get-Command bun.exe`, before preflight or task registration. Existing Bun commands worked previously; likely shim or shell PATH difference.
- Installer now accepts an explicit absolute Bun executable path, validates the file and Bun runtime, and supports discovery via the `bun` command. README documents obtaining `process.execPath` in the working terminal. No permanent PATH changes or elevation.
- Pending new CI and Windows retry; real ID intake remains disabled.

### 2026-12-07 — M11 independent cleanup and local heartbeat
- Implemented standalone monitored retention runner guarded to local disabled-intake dev/CI databases, user-level Windows five-minute scheduler installer, status freshness check, sanitized heartbeat and strict cleanup failure reporting. No scheduler has been installed on the owner's PC by this commit.
- CI-only regression uses synthetic encrypted fixtures without HTTP API, checks expiration/orphan deletion, active-file preservation, unavailable-store failure with retained queue, recovery and stale status. CI and Windows installation/runtime verification pending.
- No hosting costs, external alerting, legal sign-off or real identity intake. Production 24-hour deletion assurance remains blocked until always-on independent monitoring, storage and retention governance are verified.

### 2026-12-07 — M10 local security rollout complete
- Owner explicitly confirmed Review activity panel visibility after successful local migration/build/health/cleanup and full synthetic data removal. All local rollout confirmations now recorded. Panel contents were not independently inspected; no production identity processing or legal/retention sign-off claimed.
- Next milestone M11: independent monitored cleanup, storage/key handling, retention governance and security readiness. Keep real intake OFF.

### 2026-12-07 — Owner confirms full synthetic data cleanup
- Owner confirms all temporary synthetic data removed. Temporary DB cleanup and synthetic image removal recorded as owner-reported PASS; no new test run claimed.
- M11 preparation: independently scheduled and monitored retention cleanup, followed by private storage and audit retention design. Local Review activity panel visibility was subsequently confirmed; real identity intake remains OFF.

### 2026-12-07 — Owner confirms M10 local migration, build, cleanup and health
- Owner terminal confirmed all 15 migrations, typecheck/build and identity cleanup PASS with new ID intake disabled and all cleanup counters zero. Owner subsequently confirmed health check, temporary database cleanup and successful dashboard load.
- Migration replay patch `7fbc916` passed all three push CI jobs, including the populated-schema regression. No local data reset or permission change required.
- Explicit Review activity panel visibility and synthetic image directory cleanup remain unconfirmed; production retention/privacy and security sign-off remain pending.

### 2026-12-07 — Repair migration replay on an existing notification database
- Owner's Windows PostgreSQL upgrade stopped after 0002 with `23514` on `notifications_kind_check`. The replayed 0003 allowlist lacked the age reminder introduced by 0014; corrected the earlier allowlist to accept all current kinds, without deleting notification data or removing constraint protection.
- Migrator reports the failing SQL filename. Added CI-only regression that inserts a synthetic age reminder, executes the actual migration runner on the populated isolated test database, verifies the original reminder survives and the audit table exists, checks an invalid notification kind is rejected, and cleans up the synthetic user/notification.
- **Pending:** new CI result and owner Windows migration/build/cleanup/dashboard verification. Real identity uploads stay OFF. No change to application age gates or database roles; no production data accessed.

### 2026-12-07 — Final M10 CI green and owner deployment pending
- Six GitHub CI jobs passed for `7c2edba`: signed-JWT age approval unlocks hosting/joining, rejection retains server locks, encrypted photo deletion, audit owner authorization and UI structural tests. Migration 0015 and production readiness checklist checked in; local migration and owner visual verification pending.
- Real ID collection remains disabled. Audit retention schedule, independent 24h deletion, privacy/DPIA and hosted security remain explicit P0 prelaunch blockers.


### 2026-12-07 — Technical identity-review launch checklist
- Added production go/no-go runbook and ODPC/DPIA source links, including storage and retention, incident response, staff security, launch restrictions and device QA. The checklist records measured test results vs unverified production assumptions without changing any upload flags.
- Audit retention/legal erasure procedures and monitored always-on 24h deletion remain blockers; no actual identity collection is approved.


### 2026-12-07 — Show minimal review actions to Google owners
- New responsive owner-only Review activity panel in trusted Tokea staff workspace, using protected metadata-only audit endpoint. Reviewer accounts cannot fetch log via API.
- CI validation pending for HTML, JS accessibility, CSS; no actual ID photos collected or backend intake enabled.


### 2026-12-07 — M10 secure audit/retention hardening
- Added minimal append-only review audit records for successful staff photo views and decisions, with owner-only API access. Decision and audit share transaction; owner/reviewer privilege tests added.
- Allowed pending case photos to be read by authorized staff when intake paused, without relaxing storage key or Google-linked admin requirements.
- Cleanup check now flags both overdue deletions and still-open expired cases. CI and local migration pending; real identity intake remains disabled.


### 2026-12-07 — Interactive admin Approve/Decline demo passed on Windows
- Owner successfully approved one fictional applicant, declined another with a reason, and saw the exact sandbox `PASS` confirmation that only approved synthetic account became age-verified and encrypted test photos were deleted.
- Demo temporary DB/photo-folder destruction upon Ctrl+C is still pending confirmation. Active Tokea member DB, real Google owner and ID intake OFF remain unchanged. CI also passed with synthetic fixtures; this does not authorize real identity collection.


### 2026-12-07 — Interactive synthetic reviewer harness verified in CI
- All six GitHub workflow jobs green on `1e16351`. The API smoke runner created a random local PostgreSQL database, seeded synthetic images, queried real owner-only review queue, decrypted fake ID, approved one, declined another, asserted only approved user became age-verified, confirmed encrypted photos deleted, and dropped scratch DB.
- Real owner's browser Google OAuth and button clicks remain pending; do not conflate CI simulated calls with UI sign-in success.

### 2026-12-07 — Windows synthetic review green; prepare interactive reviewer GUI demo
- User's local synthetic age-review suite passed and removed the temporary database. Prior CREATEDB permission issue resolved without changing normal app DB privileges.
- Added local-only disposable synthetic staff review workspace with two fake submissions, Google owner sign-in at existing loopback callback, live approval/rejection checks and best-effort cleanup; original uploads off and member data untouched.
- CI smoke test and owner GUI review have not yet been confirmed; next steps are validating demo harness then clicking both decisions.


### 2026-12-07 — Validate DBA-assisted isolated review runner
- All six GitHub checks passed for code commit `d07cda8` including deliberately restricted PostgreSQL app role and separate DBA-assisted synthetic review create/migrate/test/drop. Owner Windows test still pending; their local PostgreSQL administrator password is required privately and never goes to chat.

### 2026-12-07 — Resolve Windows CREATEDB error without broadening app privileges
- Owner local synthetic runner reported `permission denied to create database`; Git branch already current, no scratch or member DB writes completed.
- Added temporary local DBA-assisted create/drop with generated test DB owned by app role and explicit credential redaction in child tests, preserving original local account privilege restrictions.
- Added CI pathway using non-CREATEDB role plus ephemeral postgres admin secret, secure Windows Read-Host instructions. CI and owner retry pending.


### 2026-12-07 — Synthetic runner independently validated in CI
- All six GitHub checks succeeded on commit `4bd2f55`. Both API checks created a fresh random `tokea_review_test_<hex>`, applied all migrations, ran isolated synthetic encrypted-document review plus signed HTTP tests, and removed the scratch DB.
- Remaining: owner's optional local execution and eventual interactive staff-console demonstration with isolated fake documents. Live ID uploads stay OFF.

### 2026-12-07 — M9 owner confirms age upload block; isolated synthetic runner
- User screenshot confirms native Verify your age has no ID/selfie capture form when intake disabled. Mobile status accepted; age requirements for hosting/joining preserved.
- Created a strict temporary-Postgres database runner and integration test guard for synthetic photo consent, staff rights, approvals/declines, encrypted deletion and signed request gates. Random new sandbox DB removed after run; real `tokea_dev` member rows untouched.
- CI and owner-side runner test pending at commit time. No changes to the real owner account, live API upload flag or identity records.


### 2026-12-07 — M9 synthetic privacy/security tests confirmed in CI
- All six GitHub CI jobs passed for source commit `482bf8e`. API CI includes synthetic photo tests for upload consent, verified Google staff queue, approved/declined cases, immutable decisions, encrypted deletion after review/expiry, and new disabled-intake cleanup scenario.
- Member device visual recheck and safe deployment/service monitoring still pending; no real ID collection or permission changes.

### 2026-12-07 — M9 fail-closed identity photo intake and retained-photo cleanup
- Status API now gates `canUpload` with `VERIFICATION_UPLOADS_ENABLED`; mobile age verification hides real ID/selfie camera and gallery controls unless server explicitly permits upload. Disabled-intake UI explains that members can still browse, with hosting/joining restricted.
- Retention worker continues to expire cases and delete encrypted photos after intake is turned off, including across local API restarts. Missing encrypted photo store preserves deletion records rather than claiming cleanup succeeded.
- Added both HTTP, secure synthetic photo suite and native UX regression tests. Await CI, local updated API and emulator confirmation; personal identity photo collection remains forbidden.


### 2026-12-07 — Phase 1 banner CI verification
- Six GitHub Actions jobs passed for commit `de88d51`, including native source regression checks for category/photo coverage and consistent routing. No Android screenshot or offline-photo guarantee from CI.

### 2026-12-07 — M8 Phase 1: matching category photos across Host, Discover and details
- Each of 14 categories now has its own stable, category-relevant, realistic photo URL rather than reusing Cocktails/Gin/Whiskey/Vodka photos. Wine now depicts *multiple* realistic glasses on a tasting table. Muratina keeps culturally relevant Kenyan calabash image.
- Host shows a category-reactive live preview while the user selects the drink; published sessions automatically get the same category banner on Discover and detail. No field/table migration, no new permissions or user image upload.
- Added image selection regression checks and full source/license manifest; third-party image delivery still needs on-device visual/network QA and Muratina Commons attribution check.

### 2026-12-07 — Final M8 mobile UI CI green
- On code/design handover commit `77c3b71`, all six GitHub jobs passed: native React Native typecheck/critical-copy UI tests, PostgreSQL/API integration and browser design tests. This is code validation; no owner's Android screenshots of redesigned UI have been received.
- React Native mobile code, not the Lovable prototype, is the product source of truth. Lovable generated a fictional-data click-through but exhausted free workspace credits; the preview may require further build work.
- Next action is `bun install` then emulator QA. After owner visual approval, resume synthetic age-review testing on segregated DB. Real ID uploads remain disabled.


### 2026-12-07 — Complete M8 native consumer UI and design handover
- Full premium native screen/design component sweep: font-safe icon navigation, Discover/meetup cards, empty states, onboarding and 6-digit OTP, Profile age gate, request/chat status, private messages, hosting form, meetup details, review guidance and policy.
- Added `apps/mobile/DESIGN_M8.md` and UI regressions; Lovable sandbox generated design code but is out of credits, not the product runtime. All real data/API/age constraints remain in Expo/Node source of truth.
- Final GitHub CI and user's Android visual confirmation outstanding; real ID collection disabled.


### 2026-12-07 — CI confirms functional staff UI and design regression checks
- Both dashboard source commits (`9e6ad63`, `3cffa2a`) passed all six GitHub CI checks each; API UI regression checks confirm required DOM controls, no remote assets, responsive CSS, and owner-only team section behavior. Native/backend checks also green.
- Browser QA remains outstanding: owner must pull branch and hard-refresh local `/admin`, signing in with Google again because the staff token is intentionally in-memory only.

### 2026-12-07 — Owner Google account linked; professional admin interface redesign
- Owner screenshot confirms Google-linked local owner account, empty age-review queue, and authorized invitation form; readiness output explicitly says owner role PREPARED and login VERIFIED & LINKED. Real ID uploads remain disabled.
- Rebuilt staff portal as polished, self-contained responsive Trust & Safety dashboard: dark brand sidebar, clear human-review metrics, queue empty state, age-check checklist, private document comparison cards, restricted team management and stronger mobile/keyboard accessibility. Kept API, OAuth, role and decision semantics unchanged.
- Added static staff admin UI regression tests; keyboard Enter support for team invitations and active sidebar navigation; CI and owner browser visual verification pending.


### 2026-12-07 — Owner configured local Google OAuth and bootstrapped first owner role
- Owner's local status output reports Google OAuth credentials PRESENT, local PostgreSQL and signing READY, ID uploads OFF. One-time bootstrap printed "Owner email prepared. Sign in using Google with the same email." Local owner role now prepared.
- No Google browser sign-in or subject linkage yet confirmed; no identity images captured. Next checkpoint: Google owner login at loopback admin URL and readiness output owner Google login VERIFIED & LINKED.
- Documentation-only GitHub update; no change to user accounts, secrets or local database made by assistant.

### 2026-12-07 — CI verification of inbox and reviewer hardening
- Both source commits `7f106d7` and `618e71c` passed all six native/API/web GitHub Actions checks each.
- Server-side account-isolated notification read-all and verified Google-linked reviewer policy passed integration tests using synthetic, isolated CI data; local Android UI and real owner account remain pending.


### 2026-12-07 — Add safe staff Google owner preparation and readiness checker
- Created read-only admin readiness command reporting local DB, Google callback credentials, JWT signing and owner-role linkage without printing secrets/emails.
- Restricted one-time owner bootstrap to local Tokea databases with configured Google OIDC and local signed authentication; no automatic owner created.
- Documented Google Cloud OAuth redirect, owner onboarding, role-gated reviewer invitations and synthetic age-review testing. Identity uploads still disabled pending privacy/security checks.

### 2026-12-07 — Clear read notifications badge and lock reviewer access to Google identities
- On opening Notifications, member-scoped read-all endpoint clears existing unread records; future arrivals remain unread. New integration test checks tenant isolation and signed-in requirement.
- Require verified linked Google account in addition to owner/reviewer membership before accessing ID/selfie files, queue or decisions. Synthetic reviewer tests enforce the rule.
- No production age uploads or admin credentials enabled. Next: secure local Google owner setup, isolated synthetic age-review validation and on-device badge retest.


### 2026-12-07 — Fix tappable Discover notifications and replace opt-in toggle with system prompt
- User confirmed OTP → Discover works and in-app age reminder exists; reported top-right notifications icon cannot be tapped. Replaced prior text-sized control with a 52px bell Pressable, unread badge, accessible label, hitSlop and inbox route.
- Removed Profile's manual notification enablement section. Native push permission now follows normal OS prompt once per installation after signed-in Discover; denied permission is respected, and changes in device app settings are checked when returning to foreground.
- Permission and remote push registration deliberately separated; no remote token registration until EAS project/HTTPS exists. On sign-out attempts to unregister known device binding, then always clears local auth. Current Expo push infrastructure remains non-functional.
- Added pure permission-policy regression assertions and native source checks; **all six native/API/web CI jobs passed** for code commit `48ea55c` in GitHub Actions runs `47841922925` and `47841934626`. Owner device navigation and native permission dialog still need manual confirmation. Next: secured ID-review workflow and admin owner/reviewer setup.


### 2026-12-07 — Send newly signed-in members to Discover and provide persistent Profile verification reminder
- The owner requested that a successful OTP goes directly to Discover, not to age verification; updated native `app/sign-in.tsx` accordingly and removed the intrusive welcome modal.
- New additive migration 0014 supports a single persistent in-app `age_verification_required` notification per unverified account, created within the successful OTP transaction. It asks users to go to **Profile → Verify my age**. In Discover the Notifications button displays unread count; opening the notice routes to Profile. No permission for device push is needed.
- Repeat OTP sign-ins do not create duplicates; staff approval auto-marks an unread reminder as read while preserving inbox history. Server-side age checks on hosting/joining/chats remain.
- Updated server integration tests and native source checks. **All six GitHub CI jobs passed** for commit `0c2541b` in runs `47839685318` and `47839704437`. Owner's local migration, refreshed backend and Android OTP/inbox experience **still require confirmation**.
- Next product milestone requested: manual age-verification workflow and authorized Google-based admin/reviewer account, tested with synthetic images and a private test DB before any real identity uploads.


### 2026-12-07 — Owner confirms onboarding navigation; age verification prioritized
- Owner reports the Tokea navigation/onboarding flow works after welcome-first sign-out refinement. No independent OTP or full emulator interaction logs were provided in this turn; avoid claiming verified native OTP end-to-end.
- Repository check confirmed encrypted image storage, restricted reviewer panel, review/approval and deletion/expiry code already exists. Uploads remain disabled by default, and 18+ proof is not configured or demonstrated in a safe controlled setting.
- Prioritized secure synthetic integration tests, reviewer identity, deletion and legal/privacy readiness; preserves strict server-side age restrictions. Documentation only; no credentials, backend flags or production deployments modified.

### 2026-12-07 — Preserve preview-first sign-out navigation for M7 onboarding checks
- Changed native Profile's successful sign-out route from `/sign-in` to `/welcome`. This is navigation only; existing sign-out still removes the local token and attempts server session revocation.
- Added a source regression assertion that signing out routes to welcome. No OTP, identity-review, API authorization, session-capacity or local database behavior changed.
- Next check is **unverified Host a drink → age verification**, followed by **Profile → Sign out → welcome → Get started → sandbox OTP** on emulator. This commit itself does not establish a passed emulator check.


### 2026-12-07 — Owner confirms native age-review UI looks correct
- Owner responded that the Android emulator age-verification screen is fine. Visual-only confirmation closes the visible escaped-newline and age-instruction layout QA task; not a completed identity or legal-security test.
- Recorded outstanding first-run welcome, launcher visual check, session age-gating, user OTP on native and production compliance blockers.
- Documentation-only GitHub update; no mobile code, local files or backend configuration changed.

### 2026-12-07 — Discover emulator/backend connection recovery visually confirmed
- User screenshot shows native signed-in Discover with Tokea wordmark/mark, category filters and bottom tabs; prior emulator `10.0.2.2:4400` fetch exception no longer displayed. The empty sessions list renders its normal message.
- Age gate remains unapproved; manual ID/selfie uploads are not validated and must not be attempted with real IDs during local experimentation. On-device icon launcher, signed-out welcome, and full native OTP remain pending.
- This is a GitHub documentation-only update based on screenshot evidence; no API/database or local user files modified.

### 2026-12-07 — M7 Git synchronization recovered; local mobile checks all passed
- Owner successfully backed up local tracked edits/icons, made a named Git stash, and fast-forwarded local feature branch to `63cfafa` with no manual deletion or force operations. Backup location `C:\Users\promi\tokea-local-backup\resume-20261207-161755`; stash preserved and not restored.
- Local `bun install` added sharp 0.35.6; icon generator, escaped-display-text/adult-only copy test, and TypeScript typecheck all passed.
- New icon and UI are **NOT** yet validated on Android emulator; SDK path config, prebuild, low-memory Gradle build, APK install and UX/OTP test are next. No user runtime configuration was changed from GitHub.

### 2026-11-20 — Owner-requested pause and local pull blocker documented
- No code, app assets or environment files were changed in this update. Recorded owner's exact Windows `git status -sb`, tracked edits, untracked `android/`, `assets/`, mobile/API Bun locks, and empty stash list.
- Local pull failed with `Aborting` and a scripted error, but original Git diagnostic conflict lines are unavailable; exact cause still needs checking. Local checkout was two commits behind prior to this documentation-only remote change.
- Established protective backup, selective stash, collision inspection and fast-forward process for **when** user resumes; do not force merge, reset or delete local native folders.
- Latest feature CI on commit `9497a4f` was green for native foundation, API and web checks. Local current APK, icon rendering, native OTP and SDK path still need owner-side retesting.
- Handover and next steps refreshed; project intentionally paused at M7.

### 2026-11-20 — M7 icon, escaped text and local SDK build fix
- The user provided the final 1024px purple/white paired-glass icon and matching `tokea-app-icon.svg`. Source vector is added to the repo; build-only `sharp` generator creates standard PNG, transparent adaptive foreground, monochrome themed icon and inline purple brand mark. Expo app config updated to refer to generated images; dependency is development-only and does not change app runtime.
- Added `display-copy.ts` and applied at major native presentation boundaries (API messages, inbox, session/request/chat titles, UI headings). It converts literal escaped backslash-n / backslash-t into proper display whitespace. Preserves the original stored text. Age instructions already render six real bullet rows. Added a regression script to enforce these requirements and the one-line adult-only card; CI generates PNG assets before Expo JS export.
- Owner reports new Gradle failure: `SDK location not found` (missing ANDROID_HOME or `android/local.properties`). Supplied Windows PowerShell fix to set SDK home and ignored `sdk.dir`. This failure is local environment configuration, not a Kotlin/TypeScript error. Rebuild/verify launcher after applying fix.
- This change was implemented on active feature branch only; no secrets, no database modifications, no hosting. Post-change **GitHub CI passed all three native/API/web jobs** (runs 44662846043 and 44662853420). On-device launcher/UX review is still pending.


### 2026-11-20 — Native welcome, paired-glass mark, age guidance, handover
- Added screenshot/approved-preview inspired welcome layout with standalone adult notice, no demo bypass.
- Added reusable two-glass logo to native welcome, Discover, phone sign-in and ID review.
- Rendered six age-photo guidelines as real bullet rows; removed visible literal backslash-n.
- Signed-out Discover redirects to welcome while protected session remains gated; enabled CI trigger for feature branch.
- Documented local sandbox OTP verification and owner-reported Android APK success; custom launcher artwork still pending accessible original asset.


### 2026-11-19 — M7 provider and native implementation CI verification
- **All three jobs passed:** https://github.com/Mutethia-glitch/tokea/actions/runs/44436524432 — API/PostgreSQL 32/32 tests in 9 files, native Android JavaScript export and TypeScript, web design-reference regression checks.
- Real OTP SMS, Gmail/Google staff identity, photograph rendering on a physical device and phone push/APNs/FCM delivery **have not been end-to-end tested** without provider accounts/credentials and physical app builds.
- Persistent profile photo is copied to the native app's documents directory; sharing with other users depends on turning on encrypted profile sync. Deleting/replacing avatars does not revive old files.
- Camera/photo sources in banners are real documentary photography links (not generated icons). Validate Muratina attribution/Commons license and all assets on device before release.
- No hosting, live ID collection, provider credentials committed or deployment.

### 2026-11-19 — Privacy wording and M7 native implementation checks
- Updated the draft policy and native Privacy screen to distinguish optional persistent, member-visible profile photos from ID/selfie photos deleted after manual age review or expiry.
- Documented Kenya phone-number use via Africa's Talking for OTP, Gmail/Google staff email and authentication, and optional push-device token processing.
- **CI verified:** GitHub Actions #44436310087 passed all three jobs (API/PostgreSQL tests, native Android JS export, web/reference build and smoke). The phone and photo integrations use synthetic local data; real provider delivery and installed physical devices are not verified.
- No hosting or deployment; outside provider accounts are not yet configured.


### 2026-11-19 — Persistent avatar cleanup and no-old-photo fallback
- Persistent profile photos are encrypted separately from short-lived ID/selfie reviews. On replacement or removal, old avatar keys are queued in PostgreSQL and removed from the active user record transactionally.
- Successful deletion removes the obsolete file key; failed deletions stay queued and retry. An orphan-file cleanup also removes encrypted avatar files left by interrupted uploads.
- Updated PostgreSQL integration test checks that overwriting a profile photo does not leave a successful-deletion tombstone. CI pending.
- No hosting/deployment or live user uploads.


### 2026-11-19 — M7 provider wiring, photographic session banners and native profile photo persistence
- Selected Africa's Talking for +254 Kenya OTP. Added server-side SMS code requests/validation, 5-minute expiry, HMAC hashing, retry and origin/phone rate limits, RSA-signed one-hour session JWTs and rotating revocable refresh sessions. App sign-in uses Kenyan-friendly numbers. No fake OTP bypass or actual SMS send until credentials are configured.
- Staff Google OIDC verifies Google ID tokens (including email_verified, client audience, issuer and per-login nonce) and exchanges them for restricted first-party API JWTs. First owner can be bootstrapped from a verified Gmail identity and may invite further reviewers by Gmail SMTP; non-members cannot access reviews.
- Replaced native drink-category gradient-only banners with genuine drink/bar photo sources and a documented photo-credit review; card spacing and Lovable-style typography remain consistent. Exact photo delivery and licensing must be checked on devices before publishing.
- Added separate encrypted persistent profile photo API and native photo picker storing selected copies in app documents (not temporary cache) keyed by user. Locally saved photos persist after app restart; sharing with other users requires configured profile photo backend. Identity-check images remain separate and delete on review/expiry.
- Prepared local identity-key setup scripts, owner bootstrap, provider settings and native push instructions. No hosting, credential creation or actual push delivery has been performed.
- CI initially caught a PostgreSQL client typing overload in the refresh-session helper; the client typing fix is preserved in this commit. The push worker now polls Expo receipts without misrepresenting provider acceptance as guaranteed phone delivery.
- **Pending CI, live provider accounts, staff Google OAuth credentials, physical device credentials, photo licensing confirmation and actual handset checks.**


### 2026-11-19 — M7 Kenya SMS OTP provider foundation (CI pending)
- Selected Africa's Talking SMS API with explicit sandbox/live modes. Added Kenya E.164 phone validation, random six-digit OTP, five-minute expiry, HMAC hashing (no plaintext code storage), throttling, capped attempts, and encrypted/signed first-party JWT access tokens.
- Added revocable, rotating 30-day refresh sessions and /v1/auth code-request/verify/refresh/sign-out endpoints. A verified phone does **not** mark the person age-verified; ID+selfie review remains separate.
- RSA signing keys and SMS secrets are local-only and must not be committed. OTP login fails closed when credentials are missing; sandbox messages are not live handset delivery.
- Added local owner bootstrap command, verified-Google-ID-token staff exchange with PKCE and nonce, and the account/profile photo API. Profile photos are stored separately from 24-hour identity documents; signed-in users can view public-in-app avatars when profile storage is enabled. Native sign-in and photo screens are next. No hosting.


### 2026-11-19 — M6 verification and cleanup implementation checkpoint
- **All three CI jobs passed** at https://github.com/Mutethia-glitch/tokea/actions/runs/44432147253: 25/25 backend tests, migration and local cleanup command smoke, native TS check/Android JS export, no legacy runtime-import audit, and existing reference browser checks.
- Review access is role-limited, final decisions cannot be overturned, admin invitations are bound to verified email and single-use, and review/expiry triggers durable in-app notifications.
- Superseded encrypted photo references and successful deletion tombstones are removed; failed deletion jobs remain only while required for retry. The native app clears temporary app-cache photo copies without touching the original gallery.
- An independent cleanup command supports a separately scheduled job. A reliable **24-hour deletion guarantee**, five-minute review staffing, provider-backed sign-in/email and actual phone push delivery are **NOT operational** without additional configuration and monitoring.
- **No API/mobile hosting or deployment.** M6 remains a draft PR stacked on M5; root web prototype is retained as approved design reference only.


### 2026-11-19 — Keep current photo valid even if old-file cleanup fails (CI verified)
- Upload expiry now begins when photo intake starts, not after image processing finishes.
- Upload transactions separate the committed **current** photo from the best-effort cleanup of obsolete files. If deletion fails, the new active photo remains valid and a retry job persists; it cannot accidentally be removed as a fallback.
- Admin verification decisions similarly remain final/successful even if immediate file deletion fails; cleanup errors are logged for retry.
- No hosting; no real identity documents accepted.


### 2026-11-19 — Independent identity-photo cleanup command (CI verified)
- Added `bun run cleanup:verification`, a separate one-shot local task to expire pending/draft ID and selfie files and clear orphaned encrypted files even when the HTTP server is stopped.
- Reports overdue deletion jobs so an operating-system scheduler can detect failures. This still cannot guarantee deletion while the computer is off; no real user ID uploads are authorized without 24-hour operational controls.
- **Verified:** independent cleanup command smoke ran in GitHub Actions with uploads disabled; encrypted photo replacement/expiry/deletion logic was tested with synthetic images and PostgreSQL.


### 2026-11-19 — Obsolete-file and staff-invitation cleanup (CI verified)
- Replaced ID/selfie references are cleared and previous encrypted bytes deleted; stale expired drafts clear both former file IDs before any new upload. An orphan-file sweep handles interrupted writes while protecting in-flight uploads.
- Finalized reviews retain decisions/reviewer audit data but never active photo references. Successful file deletions remove their own queue records, so there is no fallback to old image UUIDs.
- Added `0006_remove_old_photo_refs.sql` to remove any legacy references on finalized cases and `0007_remove_deleted_file_tombstones.sql` to delete historical successful-job rows.
- Native phone app cleans temporary selected images on replacement, successful submission and screen exit, without deleting the user's original gallery pictures.
- Admin review UI invalidates image previews after another reviewer completes the case. Consumed and expired admin email invitations are purged periodically.
- Expanded automated tests to assert superseded images cannot be read, stale drafts are reset without previous IDs, orphan images are removed, and invite tokens are single-use and email-bound.
- **Verified:** 25/25 backend tests across six files, including eight age-review/deletion/admin tests and a staff access HTTP test. Native Android JS export, native TypeScript, active-code no-legacy-fallback audit and design reference smoke all passed in GitHub Actions #44432147253.
- **Not hosted; real ID processing and external email/push are disabled pending credentials, privacy/security verification and legal review.**


### 2026-11-19 — M6 manual age assurance and reviewer workspace (source in progress)
- Added native ID and selfie capture/selection screen with clear-photo instructions, explicit consent and account status; Profile links to review and updated privacy notice.
- Signed-in but unverified people can browse public sessions, profile and notifications. All host/join/request/chat operations remain server-side restricted until age-verified in the database.
- Added PostgreSQL case records, immutable final reviews, owner/reviewer membership, limited email invites and extended notification kinds; final approved cases set `users.age_verified_at` immediately.
- Added a local **staff-only** admin workspace with reviewer queue, secure ID/selfie comparison and explicit Verify/Decline controls. Final decisions cannot be overwritten, including by other reviewers.
- Added server-side image validation and re-encoding (removes EXIF/GPS), private AES-256-GCM storage, 24h case expiry and cleanup timer, plus immediate deletion attempt on review. **Not yet a production 24h deletion guarantee**: independent cleanup monitoring, process uptime and backups must be verified before enabling real uploads.
- Added invite-by-email code requiring verified email identity and SMTP provider configuration; cannot send emails without provider. Only owner role can invite reviewers; invite token expires in 48 hours and is single-use.
- Added draft Privacy Policy explaining personal ID/selfie collection, retention, human review, restricted access and review response *target* (5 minutes during staffed hours, not guaranteed). Consent is required before either photo is uploaded; the API records the consent timestamp and requires consent on final submission.
- **No hosting/deployment, email delivery, real identity signup, physical device notification or real ID processing enabled.**
- First CI revealed Expo SDK 58 naming mismatch for Image Picker/File System packages and an old test assumption that unverified users could not browse. Corrected SDK-aligned package versions, revised HTTP authorization test to check browse succeeds and host/requests fail, and added explicit consent enforcement at submission endpoint.
- Automated M6 review tests initially found that final/expired cases retained opaque image references even after file deletion; corrected the database transition to clear image references and queue durable deletion jobs. Restored server-side staff OAuth/PKCE endpoints in the same fix. Retesting.
- **Pending:** CI rerun, deletion reliability under downtime, DPIA/legal review and physical Android/iOS validation.


### 2026-11-19 — Developer's local Windows backend environment verified
- User successfully installed Docker Desktop and Bun 1.4.4 on Windows.
- Started developer-only PostgreSQL 17 in Docker; changed local host port to `127.0.0.1:5433` after Windows denied binding on port 5432. Container PostgreSQL remains on 5432.
- On the local machine, ran `bun install`, `bun scripts/migrate.mjs`, `bun run typecheck`, `bun run build`, `bun run test`. Both `0001_initial.sql` and `0002_messages.sql` were applied successfully.
- **Verified from supplied PowerShell output:** 4 test files passed, **12/12 tests passed**, TypeScript check and compilation passed. Integration tests ran against local PostgreSQL.
- **No service has been deployed or hosted.** Authenticated API requests still require a real JWKS identity provider and verified-adult account. Phone notifications and native physical builds are not live.
- Restricted the API server's listening interface to `127.0.0.1` for local-only development, so starting it does not expose the HTTP port to the LAN. The PostgreSQL Compose port is also loopback-bound.
- **Verified from supplied PowerShell health-check output:** local `GET http://127.0.0.1:4400/healthz` returned `ok=True`, `service=tokea-api`.
- Added signed-JWT HTTP-route regression coverage with ephemeral loopback-only JWKS and API servers and isolated PostgreSQL test accounts. This tests real signature validation, adult account gate, session creation, joining, host approvals, inbox and member-only chat without adding any production auth bypass.
- **Regression resolved:** a documentation/tree update inadvertently omitted M5 app/API files, yielding HTTP 404s. Restored complete M5 source from commit `70c0b79`, preserved loopback binding and the new signed-JWT HTTP tests, then verified all files and API routing exist in the branch.
- **Verified:** GitHub Actions run https://github.com/Mutethia-glitch/tokea/actions/runs/44422545779 passed all three jobs (web/reference, native TypeScript + Android JS export, API TypeScript/build + PostgreSQL migrations and tests). **16/16 API tests across five files passed**, including four real HTTP/JWKS integration tests for signature validity, unverified-adult rejection, creation, discovery, join, host-only acceptance, inbox, and member-only chat. No hosting or external service provisioning.


### 2026-11-18 — M5 native session screens added (pending verification)
- Replaced native Discover, Requests and Chats placeholders with screens consuming authenticated API endpoints.
- Added native Host form, session details/join request, confirmed session list and member-only conversation screen.
- Preserved Lovable-inspired purple typography and 20px card padding; extended 14 drink choices and grouped Nairobi neighbourhoods to native forms.
- No fake logged-in users or live sessions are displayed when identity/API is not configured.
- Added temporary PostgreSQL integration tests for creating/discovering sessions, join notifications, approvals, chat membership, cancellation and blocking.
- Corrected host detection for sessions with zero join requests: the server derives `isHost` from the JWT subject rather than whether invitations already exist.
- Native messages currently refresh on a short interval; full realtime transport, phone push receipts and complete identity/onboarding still outstanding.
- Made unverified-state Requests and Chats friendly: a plain explanation and a `Check age verification` action replace technical 403 errors. Simplified privacy notice wording for non-technical users.
- Initial CI exposed a malformed API routing module and a native list-type mismatch; both corrected.
- **Verified:** GitHub Actions run https://github.com/Mutethia-glitch/tokea/actions/runs/44388261555 passed web design-reference checks, Android JavaScript export, native TS check, PostgreSQL migration, backend compilation and **12 API tests** (4 session/request/chat integrations plus the prior 8 tests).
- No external service provisioned, no cloud hosting, and no native device push yet.
- **Pending:** GitHub CI, native typecheck and security review. No hosting or deployment.

### 2026-11-18 — M5 backend/API development, local-only (pending verification)
- Added database migration for member-only session messages; migrator now applies schema scripts in order.
- Added approved 14-category drink catalogue and approximate Nairobi neighbourhood choices, without revealing exact location.
- Added authenticated session discovery/create/detail routes, request submission/list/cancel, and approved-members-only chat read/post routes.
- Join submissions create host inbox events and per-device queued push jobs in one PostgreSQL transaction; new chat messages create privacy-preserving inbox and push-queue records.
- All routes require real JWKS JWT and server-side verified-adult checks. No mock authentication bypass.
- **Strict restriction: no hosting, no cloud resources, and no deployment.** GitHub CI uses only temporary test containers.
- **Pending:** native UI wiring, regression tests, build checks, full functional verification, and review. Real signup, vendor credentials, physical push delivery and cloud hosting are not configured.


### 2026-11-17 — M4 foundation checks verified (still not production-ready)
- CI: https://github.com/Mutethia-glitch/tokea/actions/runs/43990223625
- All 3 GitHub Actions jobs **PASSED**: legacy web build/Chromium, Expo native TypeScript + Android JS bundling, and API TypeScript/compile/tests.
- API: **8 tests passed**, including an isolated PostgreSQL 17 integration test that simultaneously approves two competing applicants for one remaining seat, confirms one acceptance only, verifies accepted/declined inbox entries and pending per-device push jobs, and tests read state.
- Native: code compiles and exports an Android JavaScript bundle; **not** a signed or installed Android/iOS app, not a verified notification bar delivery.
- Adjusted native opt-in logic to verify EAS project ID, secure API URL and signed-in account **before** requesting OS notification permission; added gitignore rules for credentials and generated native artifacts.
- Added notification-event design checklist to `docs/notifications.md`, with additional triggers beyond invitation decisions identified as future work.
- Remaining production blockers: real OTP and age assurance, external JWT issuer/credentials, managed database and API deployment, mobile session/login UX, Expo/EAS project ownership and FCM/APNs credentials, real device push receipts, monitoring/rate limits.


### 2026-11-17 — M4 Native mobile and notification API foundation (unverified)
- Reaffirmed native **Expo iOS/Android app** as the product target; Lovable web preview is visual reference/legacy prototype only, not the user-facing product.
- Added `apps/mobile` with native navigation, notification inbox, permission-on-opt-in, Expo token registration, native notification handlers, secure token storage helpers and notification tap routing.
- Added `services/api` independent Node.js/TypeScript API with PostgreSQL schema for users, sessions, join requests, blocks, notifications, opted-in device tokens and retryable per-device push deliveries.
- Server decision flow uses a session row lock to enforce capacity and host-only acceptance/decline, writing a durable inbox notice and push-delivery rows in the same transaction.
- Real JWT validation via trusted JWKS, issuer and audience; no mock auth bypass, and unverified adults cannot call protected endpoints.
- Included API domain tests, isolated API build job and native TypeScript/Android bundling job.
- First CI run: native SDK 58 dependencies installed, native TypeScript passed, and Expo Android JS bundle exported successfully. Web build + Chromium tests passed. API TypeScript/compile passed; API tests initially failed to start because Vitest loaded the root web config; fixed with an isolated test config.
- Second CI run confirmed **native TypeScript, Expo Android JS bundle, API TypeScript, API compile and API rule tests all pass**.
- Added PostgreSQL 17 service and real database integration tests for simultaneous approvals, capacity enforcement, durable in-app notifications, per-device push queue and read/unread state; rerun pending.
- **Still pending:** API test rerun, live PostgreSQL migration/integration tests, external authentication, native device build and actual OS push notification delivery. Do not treat this as a feature-complete app.
- Open decisions: EAS project ID, push credentials (FCM/APNs), identity/age provider, deployment environment, SMS provider and database vendor/region.


### 2026-11-17 — Onboarding and Profile copy cleanup (verification pending)
- Removed the visible Profile note `JPG, PNG or WebP · 5 MB max. Your photo stays in this browser for the demo; it is never uploaded.`; the file validation, cropping, local demo-only persistence and error feedback remain unchanged.
- Retained **For adults 18+ only** on the opening onboarding card and removed its additional prototype disclaimer paragraph.
- Added Chromium assertions that the age statement remains visible and both removed paragraphs are absent.
- No change to age verification status, eligibility requirements, account security, or backend capabilities. All real-world limitations remain documented in project notes and policies.
- **Pending:** typecheck, build, unit and browser tests, then merge.


### 2026-11-17 — M3 Expanded drink options (verification pending)
- Added 8 drink categories: **Muratina**, **Whiskey**, **Vodka**, **Gin**, **Rum**, **Tequila**, **Brandy**, and **Spirits**, retaining Beer, Wine, Cocktails, Coffee, Soft drinks and Tea (14 total).
- Shared the catalogue between session hosting, quick filters and full Discover filters, grouped as alcoholic/non-alcoholic for easier selection.
- Added light, locally rendered category-specific banner colors and matching icons for all new choices; no third-party artwork is loaded.
- Added Muratina and Whiskey sample sessions in fresh demo data. Previously saved browser demos retain local state; resetting the demo restores updated samples.
- Made the larger Discover filter sheet scrollable on small phones.
- Added browser checks for Muratina/Whiskey samples, Muratina filtering, and all new host form choices, plus catalogue/banner unit tests.
- **Verified:** GitHub Actions run https://github.com/Mutethia-glitch/tokea/actions/runs/43984920825 passed Bun install, strict TypeScript, production build, **20 Vitest tests across 3 files**, and Chromium browser smoke.
- Browser smoke confirms new drink choices in Host, Muratina filtering and seeded Muratina/Whiskey banners; existing card spacing and 320/390/448/768px no-overflow checks remained green.
- Change is only an extended frontend drink catalogue, not alcohol sales or a production backend.


### 2026-11-17 — M2 Discover cards and profile photos (verification pending)
- Restyled Discover cards with consistent 16px grid gaps, 20px card content padding, aligned lower metadata, minimum card content height and cleaner action links.
- Added six automatic lightweight gradient-and-icon category banners: Beer, Wine, Cocktails, Coffee, Soft drinks and Tea. Banner appearance derives from the host's chosen category and updates on edit.
- Removed the floating Host CTA that overlapped session content in the mobile screenshot; retained the action inline at the top of Discover.
- Added profile-photo selection, image type/size validation, center-crop to 320px square, JPEG compression, browser-local persistence, change/remove controls and avatar rendering throughout the demo.
- No backend, cloud image upload, or personal data transfer was added; production avatar storage/consent/deletion remain unresolved.
- Extended Chromium E2E coverage for drink mapping, exactly 16px vertical card gaps, photo persistence, custom hosted session category and narrow viewport behavior.
- First CI run: Bun install, TypeScript, build, and unit tests passed; Chromium passed card gaps, banner mapping, profile photo upload and viewport checks, but the newest hosted session test failed because the Discover comparator did not preserve multiple owned sessions in insertion order.
- Fixed the owned-session stable sorting rule and made the browser test wait for local-storage persistence before reloading Discover.
- Screenshot review: verified six distinct soft category banners and consistent card gaps; improved group host-name visibility by moving the request badge below the name.
- **Verified:** CI run https://github.com/Mutethia-glitch/tokea/actions/runs/43983666817 passed Bun install, strict TypeScript, production build, 16 unit tests and Chromium browser smoke.
- Browser assertions passed: six drink categories, 16px vertical gaps, equal-width cards, local photo compression/persistence, new Coffee session sorting, hosted category selection, no page overflow at 320/390/448/768px.
- Screenshots were reviewed from the CI artifact. No real cloud photo storage or production backend; visuals remain a demo.


### 2026-11-17 — Browser smoke suite verified
- CI run: https://github.com/Mutethia-glitch/tokea/actions/runs/43982458445
- **PASS:** Bun install, strict TypeScript, production build, 16 Vitest tests and Chromium browser smoke checks.
- Browser exercised onboarding, tab navigation, profile edit, chat message, host session creation, and no horizontal overflow at 320/390/448/768px.
- Screenshot artifact recorded for review; visual review identified Discover metadata/card refinements for next milestone.
- Current browser test is against Vite development server while CI independently checks the production build; hosted Vercel browser checks remain separate.

### 2026-11-17 — Browser smoke suite added (not yet verified)
- Added Playwright browser checks to GitHub Actions for demo onboarding, navigation, profile editing, session chat, creating a session, and overflow at 320/390/448/768px.
- Automated screenshot artifact is generated from mock data for mobile UI review.
- First browser CI attempt stopped before running tests: Playwright 1.58.2 cannot install Chromium on GitHub's Ubuntu 26.04 image.
- Pinned the workflow to supported Ubuntu 24.04; Chromium installation now succeeds.
- Browser CI then found `vite preview` incompatible with the Lovable TanStack/Nitro output (`dist/server/server.js` absent). Use the local Vite **development server** for browser smoke testing, while CI separately verifies the production build; rerun pending.
- **Pending:** complete browser CI run and investigate any runtime/UI failures before marking the browser QA checklist complete.


### 2026-11-17 — Vercel Git deployment connected
- Created Vercel project `tokea-demo`, linked to `Mutethia-glitch/tokea` production branch `main`.
- Hosted demo: https://tokea-demo.vercel.app (Vercel deployment `dpl_BcmCDwjUNskThxyVh4f2aHRcCPxP`, READY).
- Build logs confirm TanStack Start/Vite/Nitro outputs deployed successfully.
- Vercel SSO protection is enabled; this is not confirmed to be publicly accessible without signing in.
- End-to-end live browser and mobile tests still pending; no real user, SMS, location, or message services.


### 2026-11-17 — Frontend stabilization verified in GitHub Actions
- CI run: https://github.com/Mutethia-glitch/tokea/actions/runs/43980671907
- **PASS:** Bun dependency install, TypeScript strict check, Vite/Nitro production build, 2 test files and **16 tests**.
- React source compile and automated route/session logic checks are confirmed; browser E2E, mobile rendering and hosted demo remain outstanding.

### 2026-11-17 — Frontend stabilization (verification pending)
- Updated the generated route-tree snapshot for Requests, Chats, nested Chat Details and Profile; the TanStack plugin remains the authoritative generator at build time.
- Render nested chat content in its parent route without duplicating the Chats list.
- Added smoke tests for all seven URLs and session-rule regression tests.
- Strengthened demo approval and message guards (host ownership, session status, blocked applicants and approved chat participants).
- Configured TypeScript typechecking in CI before build/test.
- First PR CI run reached install, but npm 10 crashed inside its dependency resolver: `Cannot read properties of null (reading 'edgesOut')`. Typecheck/build/tests did not run.
- Switched CI installation to Bun and restored Lovable's original `bun.lock`; CI dependency install now **passes**.
- The next CI run reported strict TypeScript errors in nullable profile lookups, optional properties and array indexing, some inherited from the Lovable base. Patched these cases while preserving the approved UI.
- Type-check rerun narrowed errors from dozens to **one** remaining session-details fallback; corrected the final nullable host name.
- **Not yet verified:** Bun CI install/typecheck/build/tests, real device rendering and live preview; resolve any failures before marking M1 complete.


### 2026-11-17 — Repository quality checks
- Added a GitHub Actions workflow to run a Node.js install, production build and tests on pushes and pull requests.
- Added contributor/agent instructions requiring PROGRESS.md updates for major changes.
- Verification remains outstanding until checks actually run successfully; this is a setup milestone, not a production release.

### 2026-11-17 — Initial GitHub consolidation
- Created the GitHub repository foundation, using original Lovable source files and design tokens.
- Added the previously approved Requests, Chats, chat-thread and Profile screens as React routes.
- Added this progress tracker and documented the demo-only boundary and next verification steps.
- Pending: build/test verification after source integration; do not mark the React app fully validated yet.


### 2026-12-09 — chat refresh and location action hardening
- Native chat mutation/refresh fencing and transient failure handling; explicit retry and location capability feedback. HTTP regression covers host history and idempotent location before guest approval. CI pending; no deployment or device test.


### 2026-12-09 — single-place hosting and location chooser
- Added single venue entry, broad public area derivation, explicit foreground GPS pin and external Google Maps full-link/name entry, latest-location replacement and source/integration regression coverage. No continuous tracking or native changes. CI/device verification pending.

### 2026-12-09 — Native UX polish, Patch 1
- Owner reported previous physical-device tests passed after ARM64 debug build and USB forwarding. No native dependency changes or migrations in this patch.
- Welcome retains approved native purple/paired-glass branding and real OTP entry, using local icon artwork rather than a remote hero.
- Discover uses larger host avatars through authenticated fetch with token-refresh support; initials remain for missing/unavailable photos. No identity-review photos or public photo endpoint.
- Beer, Whiskey, Vodka use documented locally familiar photo subjects; other categories unchanged. Smaller Unsplash requests and best-effort first-four feed prefetch; real cold/warm load measurements, remote source checks and release rights review pending.
- Chat offers one current-location action with explicit consent; existing private pin opening, host authorization and legacy server behavior preserved.
- Source regression assertions added. Await CI and Samsung cold-start/avatar/location/banner QA; Patch 2 custom banner upload is not implemented.

### 2026-12-10 — Native UX Patch 2
- Owner reports Patch 1 working on Samsung; screenshot shows Profile "Host a drink" partly visible. Changed label to "Host meetup" and removed rigid Action text line height; physical font-scale QA pending.
- Optional gallery selection, preview, default reset, owner-only post-publication replacement/removal. Existing Expo ImagePicker only; no native rebuild or new dependency. Server validates bounded base64 input (2 MiB decoded), still JPG/PNG/WebP, strips metadata, limits decoded pixels and encodes 720×360 JPEG ≤180 KiB. Bounded concurrent processing and authenticated display fetches. Default category image renders during loading/failure.
- Additive migration 0016 creates a separate session_banners table. Create is transactional; replacement/removal locks session; read matches open/active, block rules and version. Deletion on take-down and periodic expiry; no original files or orphan upload staging. Banner bytes are database content visible to signed-in eligible viewers, not identity documents; no separate application-layer encryption. Production DB encryption, backup retention, UGC reporting/moderation and rights review must be verified before launch. No claim of visual QA or measured performance yet.
- New synthetic integration and source checks; run CI and apply local migration before Samsung testing. Patch 2 intentionally does not implement full moderation/admin workflow or production deployment.

- Owner follow-up: Profile buttons too long. Added opt-in compact shared Action style (centered, content width, 44dp minimum height, max available width) for all Profile actions and compact sign-out; shortened verification labels. Main flow full-width CTAs unchanged. Source checks updated; new CI and physical-device QA pending.

### 2026-12-10 — Owner-approved Lovable visual port (included in Patch 2)
- Read Lovable `src/routes/index.tsx`, `src/routes/session.$id_.join.tsx`, `src/components/prototype/UI.tsx`, `src/styles.css`, `src/routes/__root.tsx`. Native welcome matches the reference content, hero URL, logo placement, violet/white typography, 18+ pill, rounded CTA, sign-in and trust footer. Bundled OFL Instrument Serif and Manrope via existing expo-font; original Unsplash image remains remote (cached, violet fallback), native gradient approximated using overlay bands. No exact device pixel-match claimed. Verify source rights and package hero offline before production if needed.
- New `/join/[id]` native page follows Lovable summary, host portrait, note, good-to-know card, submit and success layout; real profile, authenticated request and live approval only, no demo copy. Existing party size and age gate retained; existing pending/accepted requests handled; sent CTA opens Sent tab. Shared actions use Lovable rounded styling, compact profile sizing, selective icons and press feedback. Native differences: system safe areas, real guest count, real data, font-rendering and shadow variance.
- Previous compact patch CI passed (48419306203). New combined patch CI and Samsung QA pending. Migration 0016 still required locally. No new native dependencies or additional migrations for this visual port.

- CI 48421125024: build-and-test, windows-task-launcher, api-foundation passed; native-foundation failed TypeScript TS2741 on two new JoinRequestScreen EmptyState calls lacking required icon props. Added explicit people-outline icons and regression source assertion. Replacement CI and Samsung QA pending; no dependency, API, schema or native build changes.


### 2026-12-11 — Combined Patch 2 acceptance and startup stability
- Independently verified CI run 48424181973 for 53a404c: native-foundation, api-foundation, build-and-test and windows-task-launcher all successful; Vercel successful.
- Owner confirmed the physical Samsung Galaxy A15 app opened and every feature works after a cold restart. This is owner-reported functional acceptance, not independent pixel comparison, measured load performance or production certification.
- Metro bundled 1442 modules in 25,298 ms; native Worklets reported `JavaScript context is not available yet` during eager TurboModule initialization before a successful cold restart. Root cause unresolved; treat repeated startup failure as a pre-launch stability blocker.
- Local `bun pm ls --all` reported missing lockfile in apps/mobile; repository root bun.lock exists for the web project, but no apps/mobile/bun.lock is tracked at 53a404c. Local Expo compatibility check reported installed → suggested: expo 58.0.26 → ~58.1.2; expo-router 58.0.32 → ~58.0.35; expo-notifications 58.1.9 → ~58.1.11; expo-secure-store 58.0.3 → ~58.0.4; react-native 0.88.1 → 0.88.2; react-native-screens 4.30.1 → ~4.31.0; expo-file-system 58.0.14 → ~58.0.17; typescript 5.9.3 → ~6.0.3. Decline automatic fix, record installed versions without changing the working environment, investigate native dependency resolution and create a reproducible mobile lockfile in an isolated stabilization pass. No dependency change or rebuild performed here.
- Remaining release gates: repeat cold-start/reload QA, dependency reproducibility, full security and performance audit, production hosting/DB encryption and backup retention, live SMS and push configuration, user-generated-content reporting/moderation, privacy/legal review and Play Store closed testing.


### 2026-12-11 — Patch 2.1 avatar and Kenya-local imagery
- Owner showed own meetup with initials despite locally saved photo. Discover previously required server photo metadata, whereas Profile could show a local file; exact server failure unknown. Account-fenced local lookup and authenticated JSON base64 image transport added, existing binary endpoint retained. Explicit Sync photo retry/status; remove public photo before claiming deletion. Blocked viewer test added. Server encryption and size validation retained.
- Welcome photo by Derrick Wandera photographed in Nairobi; nationality not asserted. Tusker original source and thumbnail fallback, local preparation script for both assets. Manufacturer images for Leleshwa, Chrome, Gilbey's, Captain Morgan, Richot and Kenya Cane used for development review, rights/delivery pending. Kenyan chai source, retained local Muratina and Johnnie Walker. Other categories retain representative photos pending rights-cleared local replacements. Shared category fallback, custom banner unchanged.
- Owner's installed tree: Expo 58.0.26, Router 58.0.32, RN 0.88.1, Worklets 0.14.0, Reanimated 4.8.0, gesture handler 3.5.0, screens 4.30.1, safe-area 5.11.1, expo-font 58.0.12. No duplicate versions in supplied filtered listing. Local tsconfig.json modified; preserve it and inspect diff. No dependency updates, no additional DB migration, no APK rebuild. CI and device QA pending.


### 2026-12-11 — Patch 2.2 local photo configuration, fitted banners, grouped chat
- Fixed server-side local configuration: on loopback PostgreSQL in non-production, auto-create a separate persistent random profile-photo key under ignored .local-secrets, or reuse existing configured/persisted key; never regenerate over old encrypted files or database references. Opt out with PROFILE_PHOTOS_AUTO_LOCAL=false; production requires explicit managed key and enabled flag. Identity upload behavior unchanged. Key bootstrap tests cover persistence, missing-key refusal and production/remote guards.
- Mobile preserves existing saved avatar path, serializes uploads/removal, retries on Profile/Discover/app foreground with per-account fencing and successful URI marker. No manual sync button; passive failure/status. No claim of sync until API success. No new dependencies or migration.
- Default image surfaces share 2:1 ratio, portrait product image containment, local 960×480 optimized image preparation for all 14 categories with optional user-supplied files and same-category fallback. Actual source downloads/framing cannot be verified from connector-only environment. Run local preparation, inspect images and rights; welcome local preparation from Patch 2.1 retained.
- Chat port based on owner's Discord screenshot: dark grouped left-aligned messages, actual author photos and names (authenticated API metadata), EAT day separators/timestamps, compact composer, functional host GPS control, initial scroll/follow near bottom, older history and closed read-only state retained. No unsupported call/video/gift/voice actions. Membership checks unchanged. Synthetic grouping checks added; full device testing pending. Existing Worklets issue and lockfile work still open.

- Patch 2.2 CI run 48834685748: API foundation, build-and-test and Windows task launcher passed; native-foundation failed TypeScript TS2769 at chats/[id].tsx:131 because StatusBar no longer accepts backgroundColor. Removed unsupported prop, retained light-content status bar and dark SafeAreaView; added source regression assertion. Replacement CI and device rendering pending. No dependency changes, migration or APK rebuild.

- Replacement CI 48835446667: native TypeScript passed; native display-copy test failed at line 169 because a textual search for `<FlatList` matched the new `useRef<FlatList<NativeMessage>>` type before the actual JSX. Corrected the assertion to match rendered JSX and explicitly verify all three control/list/composer indices exist in the required order. Independently checked relevant remaining avatar, sync, GPS, custom/default banner, profile, chat and status-bar source assertions against commit 5ad1143; all evaluated true. API foundation, build-and-test and Windows task launcher passed. New full CI pending; no app runtime changes.


### 2026-12-11 — Restore original drink photographs
- Patch 2.2 corrected CI run 48835900950 passed all four jobs and Vercel. Owner checked six photo sync/avatar acceptance items, including cross-account visibility and chat photos; other device tests remain unconfirmed.
- Owner requested reverting to the first drink banners. Restored the pre-Patch-1 native catalogue from 492dcf6 (13 Unsplash IDs at original 960px/q82 plus owner-supplied Muratina). Removed active prepared-banners and local Tusker overrides; retained uniform 2:1 cover frame, same-photo beer retry, custom user banners, Kenyan welcome hero, automatic profile sync and dark chat. Existing local generated files need not be deleted or regenerated. Updated source provenance and exact ID regression checks for all categories. No API changes, new dependencies, native rebuild or migration. New CI and actual photo delivery/visual QA pending.


### 2026-12-11 — Chat keyboard overlap fix
- Owner reports everything works except the message field is obscured while typing on Android. Found KeyboardAvoidingView had undefined Android behavior, relying on system resize. Set Android height avoidance and iOS padding with top safe-area offset; allow message list to shrink and preserve the composer height; keep latest messages in view on list layout changes only when following the bottom. Existing keyboard focus, history pagination, host GPS and dark chat remain. Original drink photos untouched.
- Added source regression checks for explicit keyboard avoidance and flexible list/fixed composer. No native dependency, manifest, API or schema changes; current APK can test JS patch via Metro. Actual Android IME behavior, Samsung keyboard and Gboard, multiline text, keyboard dismissal, history position and send need device validation. If keyboard events/resize remain faulty, inspect native soft-input mode and window insets before considering a native rebuild.


### 2026-12-11 — Welcome nightlife hero (Patch 2.4)
- Verified Patch 2.3 all four CI jobs and Vercel passed. Owner selected Option 2, Dwayne Joe's Nairobi nightclub photograph (Unsplash 1kZTCkKcoj0, July 18, 2025). Source page verified free copyright license and Nairobi location; exact source image link identified but image bytes not fetched here; commercial likeness releases not confirmed. Development-only preview pending rights review.
- Replaced welcome photo selector and accessibility description, preserved original Lovable layout and real OTP, reduced dark overlays to keep colors vivid. Dedicated optional local image preparation script avoids stale generated cafe and beer overrides. Original category photos, custom banners, photo sync, chat and keyboard patch unchanged. No schema, API, native dependency or APK changes. CI and physical rendering pending.


### 2026-12-11 — Patch 2.4 device acceptance
- CI run 48841009756: all four jobs passed; Vercel succeeded at 525f4e8. Owner initially reported Metro startup issue; Metro subsequently started after troubleshooting. Exact startup root cause not established.
- Owner confirms everything works after launching on Samsung, including requested welcome hero load/framing and chat keyboard positioning checks. Close Patch 2.3/2.4 user-facing acceptance. This is owner-reported physical QA, not an exhaustive independently executed device test. No code change in this acceptance entry.
- Next: stabilize Worklets/native dependency reproducibility, perform comprehensive code audit and critical regression coverage, verify production environment/security/privacy/moderation/push/OTP, obtain photo rights or replace uncleared assets, then release beta. Do not treat development acceptance as production clearance.


### 2026-12-11 — Pre-launch audit pass 1
- Baseline acceptance CI 48842592811 passed. See docs/PRELAUNCH_AUDIT.md for evidence, scope, findings and remaining gates. Mobile/API lack committed Bun/npm/Yarn lockfiles; CI mobile screens resolved 4.31.0 and reports React peer mismatch. No dependency change until the accepted installed graph is captured.
- Fixed confirmed avatar retry resurrecting another-device deletion and server-vs-local display precedence; retain pending drafts, refresh Profile local state after reconciliation. Added behavioral policy tests and read-only native-baseline script. New CI and cross-device testing pending. No claim of full-file audit or Worklets resolution.


### 2026-12-11 — Pre-launch audit pass 2: capture accepted native dependencies
- Owner report confirms Node 24.19.0 and observed versions in apps/mobile/native-baseline.json. Pin 17 measured direct mobile dependencies to accepted installation, including Expo Router 58.0.32, screens 4.30.1, notifications 58.1.9, file-system 58.0.14 and secure-store 58.0.3. Keep unmeasured @types/react range; do not add/override native peers before full graph evidence. No install or native build performed on owner machine.
- Add --full inventory to native-baseline script for mobile, API and root. New CI, true transitive lockfiles, vulnerability review, cold-start regression testing and owner avatar QA outstanding. See docs/PRELAUNCH_AUDIT.md.


### 2026-12-11 — Pre-launch audit pass 3
- Owner full inventory captured at 5b1f601: 539 mobile entries, 472 names; 73 API entries, 73 names; root inventory empty. React DOM 19.3.1 vs React 19.3.0 is a possible peer mismatch; actual range and native APK match unverified. Bun 1.4.4 confirmed directly.
- Pin @types/react and 11 measured API direct dependencies/devDependencies, declare three observed native peers exactly, update native-baseline.json and add compare-native-baseline.mjs. No app logic or UI changes. New CI and isolated genuine Bun lockfiles/frozen installs pending. See docs/PRELAUNCH_AUDIT.md.


### 2026-12-11 — Pre-launch audit pass 4: review real lockfile candidates
- Verified Pass 3 CI 48846768435 and Vercel successful. Owner uploaded Bun v2 mobile/API lockfiles and dependency diff. 672/150 lock entries; direct versions match manifests, integrity strings present. Mobile 164 changed names, API 11; zero critical runtime version changes in reported comparator, but toolchain omitted. Recorded hashes and evidence in docs/lock-candidate-review.json.
- Mobile candidate mixed Metro 0.87.1/0.88.2, RN codegen 0.88.1/0.88.2/0.89.0 and RN Metro Config 0.89.0. Targeted four overrides to measured working versions; add tooling version-set gate. React DOM peer mismatch and Worklets cause remain unresolved. Lockfiles not yet committed; no dependency install in owner working checkout, no APK or database change. New CI, isolated regeneration and frozen tests pending. See docs/PRELAUNCH_AUDIT.md.


### 2026-12-11 — Pass 4 follow-up: corrected mobile lockfile
- Pass 4 CI 48849168257 passed all four jobs; Vercel succeeded. Owner uploaded regenerated mobile Bun lockfile (154884 bytes, SHA-256 5be2b7b988728fc857ca74bf844813241aa1fe0cb766084dd7ea3e27a3c67a98) and a duplicate original baseline at 5b1f601, not the new installed candidate report.
- Parsed 582 lock records, all with SHA-512 integrity strings; no direct workspace resolution mismatches. All 17 critical runtime and 13 tracked build-tool version sets in lockfile match original installed inventory, including Metro 0.87.1 and RN codegen/config 0.88.1. This checks recorded resolutions, not tarball integrity, actual frozen install or APK. React DOM 19.3.1 still requires React ^19.3.1 while React 19.3.0 is pinned. No lockfiles committed; no app or dependency changes in this documentation update. Await installed candidate JSON and frozen install confirmation before adoption.


### 2026-12-11 — Pre-launch audit pass 5: installed candidate and authentic lockfiles
- Owner candidate report at 49a1bf3 independently compared to original full inventory. All 17 critical runtime version sets and 13 tracked tooling version sets match exactly; all 21 top-level reported mobile versions match; all 11 direct API dependencies match. Mobile installed records 539 -> 546, 472 -> 477 distinct names, 130 changed version sets (down from 164); API 73 -> 74 records, 11 changed names. Root installed inventory empty in both reports. This does not certify every transitive dependency, vulnerability status, or native binary compatibility.
- Verified candidate lockfile SHA-256 values against both original uploaded lockfile bytes: mobile 5be2b7b988728fc857ca74bf844813241aa1fe0cb766084dd7ea3e27a3c67a98, API 156729496ebb34657754e04249146d76509c2e39573b414db2e365754a0aec76. Git blob SHA values verified byte-for-byte against original files: mobile 123dfcf6e21d86de0ac4bc3acdff3bfc1e1de46d; API e5836dc590829c854a58391a58663a84b1511706. Commit these actual lockfiles, not synthetic replacements.
- Add separate frozen-dependencies CI workflow on Linux and Windows, using Bun 1.4.4 and Node 24.19.0, with frozen mobile/API installs, typechecks, native copy regression tests, generated icons, Android JS bundle export (Linux), API compile, and no database access in this additional workflow. Existing integration CI remains in place. Frozen CI results pending; a passing JS export is not a native APK test. Existing React DOM peer warning, full dependency vulnerability scan, native build and cold-start QA remain outstanding. No changes to owner installation, APK, database, secrets or runtime UI.


### 2026-12-11 — Pass 5 acceptance and native startup validation gate
- Independently verified commit 6dc7b19: frozen CI run 48851636009 succeeded on Windows and Linux (Bun 1.4.4, Node 24.19.0; frozen mobile/API installation, typecheck, native regression tests, icons, Linux Android JS export, API compile and unchanged lockfiles). Existing CI run 48851636220 passed all four jobs including isolated PostgreSQL integration/operational tests; Vercel succeeded. Seven checks passed. This establishes reproducible dependency installation on CI, not a tested rebuilt native APK.
- Next gate: repeat cold starts on the accepted Samsung APK with original Metro/API and dependencies unchanged; record actual UI readiness and any Worklets crash. Added docs/NATIVE_STARTUP_QA.md with non-destructive procedure, scoped crash evidence and subsequent locked native-build gate. No root cause claim, native rebuild or new dependency edits. React DOM peer mismatch remains recorded; comprehensive vulnerability and source audits remain outstanding. Keep original checkout/node_modules intact until separate locked native artifact is validated. No production release authorized.


### 2026-12-15 — Accepted APK cold-start baseline passed
- Owner's Samsung Galaxy A15 (SM-A155F), existing development APK and original Metro/API: 5/5 cold activity launches with Status ok and owner PASS after visible UI; Android TotalTime 1525, 1563, 1382, 1477, 1463 ms (mean 1482 ms, range 1382–1563). These measure activity launch, not JS/UI readiness. No Tokea fatal exception or Worklets string in supplied crash buffer. Older system audioserver SIGSEGV is not attributed to Tokea. USB authorization and local server connectivity recovered without installation changes. Intermittent Worklets cause remains unproven.
- Previous documentation commit 00ff5d2: both CI workflows completed successfully (48852188043, 48852187916), Vercel success. Next gate: build arm64 debug APK from committed lockfiles in a new detached worktree. Android directory is generated, not tracked; use Expo prebuild without install, inspect manifest/lock changes, stop on unexpected dependency changes. Keep original checkout, Metro, API and installed phone APK intact. Build only; no device install until APK/recovery/signing checks and separate candidate Metro plan. Full audit, vulnerability scan, production gates remain open.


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


### 2026-12-15 — Candidate native startup accepted; static and dependency audit opened
- Owner reports all five candidate cold starts passed; supplied final launch shows Status ok, LaunchState COLD, com.tokea.social/.MainActivity, TotalTime 1583 ms, WaitTime 1588 ms, manual PASS and all-five completion marker. Combined with 9/9 functional passes and original APK 5/5 baseline, native dependency stabilization is accepted at this checkpoint. Only final candidate timing provided; no candidate mean, fresh crash buffer, installed artifact hash or bundler log independently captured. Worklets root cause remains unknown; no recurrence reported, not proof of a permanent fix. Keep original recovery APK and worktree.
- Existing prototype workflow used Bun 1.3.5 and non-frozen mobile/API installs even after separate frozen CI was established. Align those two integration jobs to Bun 1.4.4 and --frozen-lockfile. Preserve root web and Windows launcher jobs. Add separate audit baseline workflow: Bun advisory scans for root, mobile and API lockfiles, plus root configured ESLint command after frozen install. Advisory queries send dependency metadata to configured registry; no automated fixes, ignored advisories, package changes or lockfile updates. Nonzero audit/lint exit marks its own job failed; logs are retained in Actions. A registry/network failure is not a clean scan; lint failures are evidence to triage, not a regression automatically attributable to this commit. Existing CI remains separate.
- No production readiness claim. Audit workflow results pending, including unknown advisory exposure, ESLint scope/coverage, and remaining full tracked-file review, authentication/session security, API/DB authorization, privacy and runtime gates. No change to app source, phone, local dependencies, database or credentials.


### 2026-12-15 — Pass 11: audit baseline failures and SMTP defense in depth
- At c78de34, prototype run 49587619334 and frozen run 49587619263 passed all six jobs; Vercel succeeded. New audit run 49587619604 failed all four jobs: web 33 findings (2 critical,17 high,13 moderate,1 low), API 23 (7 high,15 moderate,1 low), mobile 2 moderate. Combined 58 reported entries, not necessarily distinct or exploitable. ESLint 6408 errors/18 warnings, 6393 potentially fixable; parsed 6392 prettier findings, 16 other errors, 18 warnings. Reports retained in Actions. Do not suppress or describe these checks as passing.
- API: Nodemailer 7.0.13 (20 advisories; floor to investigate 10.1.4) and Sharp 0.34.5 (3 high; floor 0.35.5). Test Sharp 0.35.6, already observed in mobile lock, and Nodemailer 10.1.4 or newer audited compatible version in isolated API candidate; versions are proposed, not verified as available or sufficient by a fresh audit. Mobile Expo fingerprint minimatch 10.2.6 affected by two moderate advisories; avoid broad Expo upgrade or forcing untested major. Web two critical: cross-spawn and shell-quote in tooling, plus Vite, seroval, zod, ws and other dependencies. See docs/DEPENDENCY_REMEDIATION.md.
- Reviewed admin invitation SMTP path: prior STARTTLS was opportunistic on non-465 ports. Require STARTTLS there, implicit TLS on 465, certificate validation and TLS 1.2 minimum, disable filesystem/URL content access, set finite connection/greeting/socket timeouts and reject invalid ports. Add isolated option tests; no live SMTP test. This reduces exposure but does not patch Nodemailer advisories. A non-TLS mail relay will now fail intentionally. No package or lock changes and no mobile source changes. Audit jobs expected to remain red until actual remediation. Authentication/session race review and comprehensive file-by-file audit remain open.


### 2026-12-15 — Pass 12: targeted lint cleanup and isolated remediation candidates
- At 44cf011, prototype CI 49588558175 passed, including API integration with SMTP safeguard tests; frozen Linux passed, Windows still running when inspected (49588558306). Audit 49588558303 remains red as expected. Latest ESLint 6405 errors/18 warnings (6390 potentially fixable); 15 non-format errors confirmed from logs.
- Fixed seven unnecessary apostrophe escapes without changing strings, documented three intentional best-effort catch blocks, replaced unsafe any in HTTP test response fixture with unknown and typed optional fields, and narrowly permitted Metro static requires for exactly the existing brand mark and two fonts. Did not disable general lint rules, change app design, or remove intentional retry semantics. Native source comments/escape change only; no native dependency or APK edits. Full lint/format validation pending.
- Added registry-verified dependency-candidate generator and read-only Actions workflow. API candidate targets Nodemailer 10.1.4 / Sharp 0.35.6; web-critical isolates cross-spawn 7.1.1 and shell-quote 1.11.0; web-followup adds candidate Vite, Vitest and several compatible-line transitive fixes; mobile experiment tests minimatch 11.0.8 in a disposable checkout only (major mismatch with Expo fingerprint's range, not adopted). Versions are advisory-derived hypotheses until registry checks and fresh scans succeed. Existing root multiversion zod/minimatch/brace-expansion remain unresolved and need parent-specific analysis. No fabricated lockfiles; real candidate locks generated in CI, frozen installed and tested. Artifacts retained for review, never auto-pushed or installed on owner's device. Layout-only lint candidate similarly separate; source-text checks may need modernization before formatting can be adopted. Audit gates remain strict and report failures.
- Candidate outputs and new CI still pending. No claim of vulnerability remediation until reviewed locks are promoted and scans rerun. Continue authentication/session, database and privacy review after dependency triage; full audit not complete.


### 2026-12-15 — Pass 13: promote verified API and web security fixes
- At a9cb44d, existing prototype and frozen workflows passed (49589480416, 49589480588). Static audit 49589481047: ESLint 6393 errors, all potentially auto-fixable, 18 warnings; prior non-format errors cleared according to the new report. Dependency scans on unchanged locks still failed. Candidate workflow 49589480597 completed with API candidate successful and other candidates failed for residual findings or regression checks.
- API candidate job 152702558511: registry confirmed Nodemailer 10.1.4 and Sharp 0.35.6, generated lock and frozen install passed, zero advisories across 152 scanned packages, typecheck/build/14 API test files passed on disposable PostgreSQL. Downloaded artifact 16904362313 and verified manifest SHA-256 9dd2459fb06b6f0d4c22b4349ec76ec0f77957b2c10ffaa7e69a8ff4c3df4eef and lock SHA-256 687be43f8cc90ccb9590b7fa53437eeb9aa89f7387aa6f6866477c9609cf99fa. Git blob hashes a623652662b95c4108e1e8ed28aa9b0ae3169d57 / fe1a82be707bc126cb38d76de93f10c5f42f45a0 match original artifact bytes exactly. Adopt those files, not a newly fabricated resolution.
- Web-followup candidate job 152702558475: registry, frozen install, typecheck, build and 3 test files/20 tests passed. Audit 12 entries (8 high,4 moderate), down from 33 (2 critical,17 high,13 moderate,1 low). Both critical findings cleared. The job correctly failed its strict residual-advisory gate. Promote partial improvement, not a clean scan: Vite 8.1.6, Vitest 4.1.12 and exact overrides cross-spawn 7.1.1, shell-quote 1.11.0, js-yaml 4.3.2, launch-editor 2.14.2, nanoid 3.3.18, seroval 1.6.11, source-map-js 1.2.2, ws 8.23.0. Downloaded artifact 16903548219; manifest SHA-256 9f4c10aa1f50b9791146f34492e5285004db52816a5a027d907b6529e462ce39, lock SHA-256 28375eda548538551f3a1a5335772f9c92046a7282d1fbb64641fd34511ac7e6; Git blobs 412e01a01d0f52b1369ca88f873ac6849aa400ec / 377c1da43016d54a58228ba1bbadcc3ac5aa1dff verified byte-for-byte. Align root web CI Bun 1.4.4. Web browser smoke, Vercel and full API ops CI against the promoted locks still pending.
- Mobile experimental minimatch 11.0.8: fingerprint, typecheck, copy checks and Android JS export passed, but scan found a new low advisory through 11.0.9 (GHSA-3924-r96c-gp9w). Do NOT promote major override; investigate 11.0.10 or compatible Expo parent update, scan and run native baseline/physical QA. Existing mobile lock remains unchanged and still has 2 moderate advisories. Layout candidate lint and root checks passed but native copy script failed a whitespace-sensitive signOut assertion; do NOT adopt formatting patch. Convert fragile source checks to syntax-aware assertions before formatting; retain actual behavior checks and warnings. No audit suppressions. Expected remaining count after adoption: 14 (12 web, 2 mobile), compared with 58 baseline, subject to fresh branch scans. Not release-ready.


### 2026-12-15 — Pass 14: integrated CI verified; isolated web residual candidate prepared
- Verified actual job logs at e7239645: prototype 49590705719 passed all four jobs; web 20 tests and browser smoke passed, API 57 tests plus isolated database/operations checks passed, native copy/typecheck/export and Windows launcher passed. Frozen validation 49590705642 passed Linux and Windows, including unchanged native/API locks. Audit 49590705688: API 0 across 152 packages; web 12 (8 high, 4 moderate); mobile 2 moderate; ESLint 6393 potentially fixable errors and 18 warnings. Confirmed 44/58 advisory entries eliminated (75.9%). Audit remains red; no release clearance.
- Root lock paths: ESLint minimatch 3.1.5 -> brace-expansion 1.1.16; TypeScript ESLint typescript-estree minimatch 10.2.6 -> brace-expansion 5.0.8; direct Zod 3.25.76 and TanStack toolchain Zod 4.6.5. Prepared a read-only, web-only CI experiment using Bun 1.4.4 scoped override syntax: brace-expansion 1.1.21/5.0.12, parent-scoped TypeScript ESLint minimatch 11.0.10 (major mismatch; experimental), direct Zod 4.6.6 and scoped Zod 4.6.6. Registry availability, actual resolution, advisory scan, peer/API compatibility and lockfile format remain to be verified. Existing ESLint 3.x minimatch line preserved. CI candidate checks frozen install, dependency paths, typecheck, build, tests, non-format lint and browser smoke; strict baseline audit remains unchanged. Candidate artifacts are not automatically promoted. Review exact graph/bytes and any failures first.
- No app UI/runtime source, root manifest or lockfile, API/mobile dependencies, device, secrets or database modified. Mobile experiment deferred until web candidate review. Full audit and production gates open.


### 2026-12-15 — Pass 15: promote verified zero-advisory web candidate
- At b69e192, candidate workflow 49591396423 / job 152709481835 passed all checks. Registry confirmed scoped brace-expansion 1.1.21/5.0.12, TypeScript ESLint-only minimatch 11.0.10, direct and transitive Zod 4.6.6; ESLint minimatch 3.1.5 preserved. Frozen Bun 1.4.4 install, zero advisories across 542 scanned packages, typecheck/build, 20 tests, zero non-format lint errors, browser smoke and unchanged API/mobile locks verified in logs. Existing prototype/frozen workflow conclusions successful (49591396733/49591396439); baseline audit 49591396204 still failed before promotion.
- Downloaded original artifact 16905510682; ZIP SHA-256 dd413f1733d288250ed0055aee5552aeac43fd7ece2cb94abce8b804dddef537 matched CI, manifest SHA-256 2f949b4a067396f1aaf1602268c3db593e545732021330727bd92bf645159862 and lock SHA-256 5c074c268dda7aefe798956f44e7dec8634ad37641bb8cb82b796172d5c873b2 verified. Applied the authentic artifact diff to the previous blobs, and resulting Git blob IDs a347540d7f0686c441ddd29042dd771857f93871 / db94357f967fefd90c1d201d4dfe77b64fbad112 exactly match downloaded artifact bytes. Root lock format moves from v1 to v3 (Bun 1.4.4); verify deployment compatibility and integrated CI. New transitive @isaacs/nonrecursive-glob-match 1.1.0 only; no unrelated version updates in diff. No application source or API/mobile lock changes. Expect 56/58 baseline entries cleared, subject to new branch scan; two mobile moderate entries remain. Full source/production audit and formatting remain open. Do not infer complete security or release readiness.


### 2026-12-15 — Pass 16: isolated mobile residual security experiment
- After web artifact promotion at a0dfe27, prepare a dedicated mobile experiment only. Existing mobile lock contains @expo/fingerprint 0.21.10 requiring minimatch ^10.2.6, resolved 10.2.6, and brace-expansion 5.1.4. Proposed parent-scoped override @expo/fingerprint>minimatch 11.0.10 crosses a major range and requires independent evidence; do not promote on registry/audit success alone. Query current fingerprint registry dependency metadata for information only; do not upgrade Expo or React Native.
- Dedicated read-only CI uses Bun 1.4.4, baseline frozen installed inventory, authentic candidate lockfile generation, clean frozen candidate install, critical runtime and tooling comparison, allowlisted changed package version sets only, strict advisory scan, typecheck, native copy/avatar checks, fingerprint and Android export. Verify generated file digests and unrelated locks; retain artifacts. Candidate must pass separate Windows frozen installation and isolated native APK build/device QA before promotion. No actual mobile dependencies, runtime source, APK, data or secrets changed. Integrated web CI and this experimental CI are not yet verified. Two mobile advisory entries remain on the committed lock; comprehensive review and release gates remain open.


### 2026-12-15 — Pass 17: mobile candidate CI and artifact verified; Windows gate next
- Mobile candidate workflow 49592572090 / job 152713721691 completed successfully. Actual logs confirm registry minimatch 11.0.10, clean frozen install, zero vulnerabilities across 517 packages, unchanged critical runtime/tooling versions, zero unexpected dependency version changes, native copy/avatar checks, fingerprint and Android JS export. Latest fingerprint registry metadata still declares ^10.2.6; scoped override remains a major-range experiment, not upstream-supported compatibility evidence.
- Downloaded artifact 16903664336. Independently hashed ZIP 6434d10c8424e0b335bf7e3602f107c0e128f3a772cd726bf53b154a4b829ff2, package.json 27eb52ffc1eaf68464706e941f1398bae407f940b10521a4a02b0040f1a92dfb and bun.lock b1f22b7e7c5d61f9964e0f53597753fcbc2f4e9ca922550b0c01aef786d9349f; all match CI. Inspected exact artifact patch and comparison: installed mobile entries 536 -> 537, only minimatch 10.2.6 -> 11.0.10 and new @isaacs/nonrecursive-glob-match 1.1.0. No other version changes; lock format v2 -> v3. Baseline prototype 49592572101 and frozen 49592571990 workflows succeeded; static audit 49592571981 still fails on committed mobile advisories and lint. All three candidates now zero advisories, but committed mobile lock remains unchanged (2 moderate).
- Next owner gate: download original artifact, verify ZIP and both file hashes, create NEW detached worktree C:\Users\promi\tokea-mobile-security-qa at d2199810 (leave original and accepted native QA worktrees intact), frozen-install unchanged mobile baseline and capture --full inventory, copy only exact candidate manifest/lock, clean candidate node_modules only, frozen-install and compare inventories, run audit/typecheck/copy/fingerprint. No DB access, device install, or prebuild until checks pass. Then build isolated ARM64 debug APK with Java 17 and existing Gradle settings, compare signer/package/version metadata, use separate Metro port 8083, preserve original recovery APK and app data; physical QA required before promotion. No actual Windows/device results yet. Do not delete recovery APK or promote candidate automatically.


### 2026-12-15 — Pass 18: owner reports Windows mobile security candidate validated
- Owner supplied successful native source/regression output (11 groups, including avatar policy, current-location sharing, navigation and age gates), "Fingerprint computed" and final "PASS: Windows mobile security candidate validated" from C:\Users\promi\tokea-mobile-security-qa\apps\mobile. This is owner-reported Windows acceptance; detailed Windows install/audit/typecheck/inventory output was not supplied in this message. Earlier CI zero-advisory evidence and exact artifact hashes remain valid; independently rechecked original ZIP, manifest and lock digests and artifact inventory comparison. Prior documentation tip 160b4b1 prototype 49593077628 and frozen 49593077695 concluded success; static audit 49593077568 concluded failure (workflow status only for these runs).
- Next gate: in that isolated worktree only, verify detached HEAD d2199810, exact candidate file hashes and saved Windows comparison, Bun 1.4.4 and Java 17, original recovery APK presence. Generate icons and Expo prebuild Android --no-install; reject any candidate manifest/lock byte drift; assemble arm64-v8a debug APK using the previously accepted Gradle JVM settings. Recheck hashes after build, report APK length/SHA-256 and build result. Do not install or modify phone, Metro, API, credentials or databases in this step. Signing/metadata checks and separate Metro 8083 physical QA follow successful build. Accepted original/mobile lock unchanged; Worklets root cause and comprehensive audit remain open.


### 2026-12-15 — Pass 19: owner reports security candidate ARM64 APK built
- Owner supplied APK path C:\Users\promi\tokea-mobile-security-qa\apps\mobile\android\app\build\outputs\apk\debug\app-debug.apk, length 94106475 bytes, and final "PASS: Security candidate APK built and verified". This is owner-reported evidence of the isolated build and post-build manifest/lock checks; raw Gradle conclusion and APK SHA-256 were not visible in supplied output. Matching byte length to previous candidate does not establish byte identity. No installation or physical QA reported. Previous documentation tip 4a7bb37 prototype 49594175138 and frozen 49594175389 concluded success; static audit 49594175224 concluded failure (workflow statuses only).
- Next gate: explicitly capture candidate SHA-256, verify original recovery APK SHA-256 and compare candidate/recovery APK signing certificates, package/versionCode/versionName/SDK and ARM64 metadata using installed Android SDK tools. Recheck candidate manifest/lock hashes. Do not install until these checks are reviewed and a separate Metro 8083 connectivity/device recovery plan is ready. Preserve original recovery APK and both accepted worktrees. APK backup is not app-data backup. No live data, secrets or production infrastructure touched. Mobile dependency promotion, physical QA, formatting and comprehensive audit remain open.


### 2026-12-15 — Pass 20: owner reports security candidate APK signing and metadata match
- Owner supplied candidate APK SHA-256 a998937e3c9d803b0adf980b333dfc1c495bcf2a7b358fc9c8aaf1a8c5a6ba4f (94106475 bytes), original recovery APK SHA-256 8ed0c304a4e71e041c4706843340a05c5770611e9f93aa21ba7e31495ecfd68c matching recorded backup. Both apksigner V2 certificates have SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. Both aapt outputs show com.tokea.social, versionCode 1, versionName 0.1.0, compile SDK 37, min SDK 24, target SDK 36 and arm64-v8a. Owner-reported metadata/signature gate accepted; actual installed APK identity and runtime remain unverified. Prior docs tip 3d31c42 prototype 49598422978 and frozen 49598422986 concluded success; static audit 49598422862 concluded failure (workflow status only).
- Next: launch security candidate Metro from isolated worktree on 8083 with explicit loopback API 4400, no new dependency install; preserve 8081/8082, original APK backup and existing data. Verify Metro/API health, exactly one authorized Samsung A15, installed package/version/signing compatibility and current recovery path. Recheck candidate/backup digests; in-place adb install -r only (no uninstall, -d or data clear). Explicitly open candidate Metro deep link; five cold starts, verify actual visible screens and candidate bundle activity, then nine functional tests with existing authorized local test account and no real identity uploads or production data. Stop on crash, regression or ambiguous installed identity; capture relevant redacted logs. APK backup restores code only, not application data. No device operation performed by assistant. Mobile promotion and full audit remain open.


### 2026-12-15 — Pass 21: owner reports mobile security candidate device QA 9/9 and five cold starts passed
- Owner reports all nine Samsung functional checks passed (launch without white screen or Worklets error, profile photo, Discover cards/banners, host screen, requests/chat screens, keyboard/composer, current-location sharing, resume and smooth navigation) and all five cold starts passed. This is owner-reported acceptance; actual installed APK digest, explicit adb install output and Metro 8083 bundling evidence were not separately provided. Worklets root cause remains unconfirmed. Prior documentation tip ad57e3c prototype 49598805662 and frozen 49598805661 concluded success; static audit 49598805250 concluded failure (workflow statuses only).
- Before mobile promotion, use read-only adb pull to a new temporary directory and SHA-256 compare installed base.apk against candidate a998937e3c9d803b0adf980b333dfc1c495bcf2a7b358fc9c8aaf1a8c5a6ba4f; confirm testing was against the isolated Metro 8083. Stop if installed APK identity differs or there are split APKs requiring separate verification. No reinstall, app-data clear, secrets or database changes needed. Preserve original recovery APK. Then promote exact CI-generated mobile manifest and lock after checking current branch head and artifact hashes, rerun strict committed audit/frozen/functional CI. Formatting and full source/security/production audit remain open.


### 2026-12-15 — Pass 22: promote byte-verified mobile security dependency candidate
- Owner reported 5/5 cold starts and 9/9 functional checks, then supplied adb pull of a single installed base.apk (94106475 bytes), SHA-256 a998937e3c9d803b0adf980b333dfc1c495bcf2a7b358fc9c8aaf1a8c5a6ba4f, exactly matching the isolated security candidate build. Installed native binary identity is confirmed from owner-supplied evidence; explicit Metro 8083 bundling logs were not supplied, so JS runtime provenance is not independently established. No Worklets recurrence reported; root cause still unknown. Accept dependency candidate on bounded CI, Windows, build and device evidence, not a blanket security or release guarantee.
- Reopened original artifact 16903664336 and independently verified ZIP SHA-256 6434d10c8424e0b335bf7e3602f107c0e128f3a772cd726bf53b154a4b829ff2, manifest SHA-256 27eb52ffc1eaf68464706e941f1398bae407f940b10521a4a02b0040f1a92dfb, lock SHA-256 b1f22b7e7c5d61f9964e0f53597753fcbc2f4e9ca922550b0c01aef786d9349f, and comparison.json (critical/tooling empty; only two changed package names). Applied the authentic artifact diff to current mobile blobs and verified resulting Git blob IDs 0f889a3ed878ec13ce7ef3ef9dc0c5e73aeb6509 / 3fae301558c0dbaaa63fda9f2f8a2e2ac07cb6b6 exactly equal artifact bytes. Promote only these files with documentation. Scoped fingerprint minimatch 11.0.10 plus new @isaacs/nonrecursive-glob-match 1.1.0; Bun lock format v3. No runtime source, UI, API/web dependencies, device, database or secrets changed.
- Candidate scans cleared all 58 original advisory entries; fresh committed audit and integrated frozen/functional CI required before declaring zero on branch. Retain original APK and isolated worktrees. Next: whitespace-sensitive regression assertions, isolated formatting patch, lint, full file-by-file review and production gates. Do not disable checks or assume source security from dependency scan.


### 2026-12-15 — Pass 23: end-of-session handover; committed dependency scans all clean
- At cc8481b, inspected actual logs of audit 49600965366: web 0/542 packages, API 0/152, mobile 0/517. All 58 original advisory entries eliminated (100%); no audit ignores. Audit workflow overall remains red because ESLint reports 6393 potentially fixable errors and 18 warnings. Prototype 49600965216 passed all four jobs; actual logs confirm 20 web tests, browser smoke, 57 API tests, two 19-test isolated suites, native source/avatar checks and Android JS export, Windows launcher fixture. Frozen validation 49600965241: Windows and Linux frozen validation passed; Windows log includes unchanged-lock check.
- Owner requests stop and resume later. No further source/dependency changes, formatting, native rebuild or device operations in this documentation checkpoint. Resume with latest branch head, verify any pending CI, then modernize whitespace-sensitive native source assertions before isolated formatting-only candidate. Full codebase/security audit and production readiness remain open. See refreshed docs/HANDOVER.md. Preserve APK backup, accepted test candidate and all existing worktrees. Explicit Metro 8083 bundling logs not separately supplied; installed native APK hash matches candidate and 5/5, 9/9 owner-reported device QA accepted. Worklets root cause unknown. No release clearance.
