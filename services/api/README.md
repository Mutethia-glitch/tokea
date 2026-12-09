# Tokea API — backend foundation (M4)

Native-app backend scaffold. The existing Lovable/Vercel frontend is **design reference only** and is not the target native app.

## Planned production flow

1. A real OTP/age-assurance service issues a verifiable user identity; API validates its access JWT against configured JWKS, issuer and audience.
2. Authenticated verified adults create/request sessions. Only the host may decide a pending request.
3. Acceptance/decline happens **in a PostgreSQL transaction** under a session row lock (prevents simultaneous overbooking).
4. The decision creates a persistent recipient inbox record and per-device push delivery rows **in the same transaction**.
5. Worker dispatches to opted-in Expo device tokens; user sees OS notification when permissions/platform delivery allow, and the saved in-app notification is available even with notifications disabled.
6. App opens an allowlisted route when user taps a notification; no exact user location or private message content is placed in push payloads.

## Setup

Requires Node 22+, PostgreSQL 16+ and a trusted JWT provider.

```bash
cd services/api
bun install
bun scripts/migrate.mjs
bun run typecheck && bun run build && bun run test
bun run dev
```

Copy `.env.example` to a locally controlled secrets environment. API intentionally fails closed when JWT configuration or database credentials are absent.

### Important current limitations
- User identity/OTP and **real age assurance are not integrated**; there is no public signup or fake production authentication.
- Migration is a foundation, not yet applied to a live database.
- Expo project ID, APNs and FCM credentials, real device tokens and push access token are not provisioned.
- Push receipts, failure telemetry, rate limits, support/report moderation and device end-to-end verification remain pending.
- APIs are **not deployed** and native app is **not ready for production**.
- This server is independent of Supabase; database must be a managed PostgreSQL instance selected for deployment.

## Transaction integration test

GitHub Actions starts an isolated PostgreSQL 17 container, applies `db/0001_initial.sql`, and exercises concurrent approvals. The test asserts that only one of two competing requests can fill the last seat, then verifies accepted/declined inbox messages, push-delivery queue records and read state. This is integration coverage **without** real Expo/APNs/FCM delivery.

See [notification requirements](../../docs/notifications.md) for the full event matrix and production delivery checklist.

## M5 native-session endpoints (local development only)

All `/v1/*` routes require a real, signature-verified JWT matching `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_JWKS_URL`, an active account, and an actual `age_verified_at` value. The service contains **no demo-login bypass**.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/v1/sessions?category=Muratina` | List open, non-blocked sessions and remaining seats |
| POST | `/v1/sessions` | Create a session, 1–15 guest seats, approved drink and approximate neighbourhood |
| GET | `/v1/sessions/:id` | Session details; server supplies `isHost` |
| POST | `/v1/sessions/:id/requests` | Ask to join; notify host and queue opted-in device pushes |
| GET | `/v1/requests` | Incoming host requests and user's sent requests |
| PATCH | `/v1/requests/:id/cancel` | Cancel your own pending request |
| POST | `/v1/sessions/:id/requests/:id/decision` | Host-only accept/decline; applicant inbox event and push queue |
| GET/POST | `/v1/sessions/:id/messages` | Member-only history and messages; generic new-message alerts |
| GET | `/v1/notifications` | Durable account inbox |

All capacity-changing operations lock the session row transactionally. Messages and notifications are stored in PostgreSQL. **No live realtime sockets, login service, remote push validation or production hosting are configured.**

### Local PostgreSQL option

`docker compose -f services/api/compose.local.yml up -d` starts a developer-only PostgreSQL service bound to **127.0.0.1**. Copy the example environment to your own untracked file; do not paste credentials into chat or commit them.

To run migrations and tests, set `DATABASE_URL` in your local shell, then execute `cd services/api && bun install && bun scripts/migrate.mjs && bun run test`. Running the HTTP API additionally requires a configured real JWT provider. GitHub Actions can test the data layer without this provider using isolated temporary accounts and containers.

## Independent local photo-expiry cleanup

Identity uploads are **disabled by default**. For test-only encrypted files, a separate one-shot job can run even if the HTTP server has stopped:

```powershell
cd C:\Users\promi\tokea\services\api
bun run cleanup:verification
```

When enabled with approved, private environment variables and a working local PostgreSQL connection, it expires documents, deletes completed/obsolete encrypted images, scans orphan files, and reports failed/overdue deletion jobs. Schedule the script independently of the API using your operating system's task scheduler, and monitor failures before enabling any real document collection. A PC that is shut down or sleeping cannot uphold a strict 24-hour deadline; production requires an always-on independently monitored cleanup process.

## M7 local account and staff identity

Use `bun run identity:keygen` to generate an untracked RSA signing key in `services/api/.local-secrets`. Configure `OTP_AUTH_ENABLED=true`, a securely generated `OTP_HMAC_SECRET`, `AUTH_PRIVATE_KEY_FILE`, and Africa's Talking sandbox or live credentials **locally**, never in Git. Every SMS code is six digits and expires in five minutes; five incorrect tries invalidate the challenge. The server issues a one-hour JWT and a rotating 30-day refresh token only after the code matches. **SMS delivery is unverified until real provider credentials and a handset are used.**

Gmail staff invites use `smtp.gmail.com` with TLS and a dedicated account's app password if available. A Google OAuth client is separately needed for staff sign-in; Gmail SMTP credentials alone do not authenticate administrators. Configure the Google Client ID/Secret and loopback redirect URI, then use `bun run admin:bootstrap -- YOUR_VERIFIED_GOOGLE_EMAIL` once to prepare the owner. Invitations are single-use and role-gated.

Persistent profile photos use `PROFILE_PHOTOS_ENABLED`, `PROFILE_PHOTO_DIR`, and a separate 32-byte `PROFILE_PHOTO_KEY_BASE64`. They are encrypted independently of temporary ID/selfie photos. Do not enable real profile uploads until backup, retention, privacy controls and access are reviewed.

## Secure Google owner account and age-review staff console (M7 local setup)

The reviewer workspace already exists at `http://127.0.0.1:4400/admin`. Only verified Google users whose Google subject is linked to an explicit `owner` or `reviewer` membership can view encrypted documents or approve/decline submissions. A phone OTP token never authorizes reviewer access. Do not use a shared admin password or paste JWTs into the panel.

1. On Google Cloud, create an OAuth **Web Application** and set authorized redirect URI **exactly** to `http://127.0.0.1:4400/admin`. Authorize the intended Google account as a test user if the OAuth app is in test mode.
2. In your untracked `services/api/.env.local`, privately set `ADMIN_OIDC_CLIENT_ID`, `ADMIN_OIDC_CLIENT_SECRET` and `ADMIN_OIDC_REDIRECT_URI=http://127.0.0.1:4400/admin`. Use your existing local `OTP_AUTH_ENABLED=true`, `AUTH_PRIVATE_KEY_FILE` and Tokea PostgreSQL connection. Never commit or paste these secrets.
3. On Windows: `cd "$HOME\tokea\services\api"` then `bun --env-file=.env.local scripts/check-admin-readiness.mjs`. This prints *statuses only*, not credentials or staff email.
4. If no owner is already bootstrapped, run `bun --env-file=.env.local scripts/bootstrap-owner.mjs YOUR_VERIFIED_GOOGLE_EMAIL` using the real Google email chosen by the owner. One owner maximum. The command refuses nonlocal or non-Tokea databases. Do **not** run it on the unrelated SentinelX databases.
5. Rebuild/restart the existing local API and visit `http://127.0.0.1:4400/admin` in a browser on the same PC. Choose **Sign in with your work account** using that email. This establishes the Google subject link; `admin:check` then reports owner linked.
6. The owner can invite further reviewers by email if SMTP is configured. A reviewer must sign in with the same verified Google email and accept a single-use invitation expiring after 48 hours. Reviewer privileges cannot invite other staff.
7. Identity-photo collection must stay **disabled** (`VERIFICATION_UPLOADS_ENABLED=false`) until privacy/legal checks, secure reviewer audit, private encrypted folder, an always-on deletion worker and retention verification are ready. CI integration tests already generate synthetic ID/selfie-shaped image fixtures in an isolated disposable PostgreSQL DB; never run these tests against the active `tokea_dev` database or submit a real ID while experimenting.

**Mobile notifications:** Viewing the inbox sends authenticated `PATCH /v1/notifications/read-all` and clears the Discover badge for messages already received. New messages remain unread. This works independently of OS push permission.
 

## M8 age-review activation and cleanup rules (2026-12-07)

- The owner account's verified Google OAuth link permits restricted staff review, but **does not turn on real ID submissions**. Continue using `VERIFICATION_UPLOADS_ENABLED=false` on the active Windows dev API. The authenticated `/v1/verification/status` endpoint now sets `canUpload=false` whenever new intake is disabled; Expo displays an honest "Document uploads are unavailable" state without prompting for ID/selfie camera or gallery permission.
- Pending/previously collected encrypted identity photos must still be expired and securely deleted even after intake is disabled. The server now runs the expiry/deletion worker regardless of the upload flag, and `bun --env-file=.env.local scripts/cleanup-verification.mjs` can verify retention independently of that flag. If deletion jobs exist but the private encrypted photo directory is missing, cleanup **fails loudly and retains the deletion queue**, rather than falsely marking photos as removed. Do not move or reconfigure `VERIFICATION_PHOTO_DIR` while photos exist.
- The GitHub API integration suite uses an **isolated PostgreSQL test database and disposable, completely synthetic images**, verifying upload consent, encrypted storage, staff-only access, pending review, approval/decline, immutable decisions, notices, 24-hour expiry, interrupted uploads, cleanup even after intake shutdown and age-gated session APIs. Never point that test suite at your live `tokea_dev` database and never use actual IDs/selfies to test it.
- For later controlled staff-console E2E, provision a separate disposable local PostgreSQL database and an isolated encrypted photo directory with a throwaway test key. A real-ID production rollout still requires a formal Kenya privacy/DPIA review, appropriate photo handling disclosures, operator monitoring/audit and an always-on deletion service independent of a sleeping developer PC. CI does not establish production compliance.

## M9 — One-command isolated synthetic age-review test (Windows)

After confirming the native Verify Age page correctly says "Document uploads are unavailable" while intake is OFF, the owner can run:

```powershell
cd "$HOME\tokea\services\api"
bun --env-file=.env.local scripts/run-synthetic-age-review.mjs
if ($LASTEXITCODE -ne 0) { throw "Synthetic test failed; inspect the output." }
```

The command checks that the configured database is exactly **local `tokea_dev`** (the GitHub Actions job may use `tokea_ci` only when `CI=true`) and connects to PostgreSQL's **`postgres` maintenance database**, never queries or copies member records from `tokea_dev`. It creates a random `tokea_review_test_<12 hex>` database, applies all SQL migrations, runs the existing signed-HTTP and synthetic-encrypted-photo integration suites in a child process, then drops **only that newly created temporary database**. The tests create their own disposable encrypted image directory and random key, and use synthetic photos, synthetic users, fake reviewer identities and test-signed tokens. The app's real Google owner account, phone OTP tokens, credentials, and private photos are not used. The PostgreSQL login must have `CREATEDB` permission; if it doesn't, the script exits without touching existing databases.

The integration suites now **refuse to run against `tokea_dev`** (or any unexpected database). Never use `bun run test` against production or member data. This command provides automated functional evidence; it is not a live browser login, nor proof of independent production cleanup, legal compliance, or device camera upload. Keep `VERIFICATION_UPLOADS_ENABLED=false` on the current API. Production rollout of actual identity documents still requires monitoring, independent retention/deletion services, privacy/DPIA and legal review.
 

### Windows: PostgreSQL permission denied to create test database (M9)

If the synthetic runner reports `permission denied to create database`, the **app login lacks PostgreSQL CREATEDB**. Do not grant it permanent `CREATEDB` or run tests against `tokea_dev`. The runner now accepts a *one-time* local DBA password for the scratch database's creation and deletion; the scratch DB is owned by the existing Tokea app login, so test migrations/auth still run with ordinary app permissions. It does not alter existing users or roles.

Use a **separate** Windows PowerShell window in `services/api`:

```powershell
cd "$HOME\tokea\services\api"
$secureDba = Read-Host "Local PostgreSQL postgres password (not your Tokea member login)" -AsSecureString
$temporaryCredential = New-Object System.Net.NetworkCredential("", $secureDba)
try {
    $env:TOKEA_TEST_ADMIN_PASSWORD = $temporaryCredential.Password
    bun --env-file=.env.local scripts/run-synthetic-age-review.mjs
    if ($LASTEXITCODE -ne 0) { throw "Synthetic review test failed; inspect the output." }
} finally {
    Remove-Item Env:TOKEA_TEST_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    $temporaryCredential = $null
    $secureDba = $null
}
```

The DBA credentials are **never added to `.env.local`, written to GitHub, or passed into the test child process**; they exist briefly in the launcher process environment. Do not paste administrator passwords into chat. Default DBA username is `postgres`; for an unusually named local DBA role, set `TOKEA_TEST_ADMIN_USER` privately for this command. Every connection is restricted to `localhost` or `127.0.0.1` and the PostgreSQL instance/port from existing `DATABASE_URL`. If PostgreSQL reports invalid DBA password, check the local server's administrator credential; do not guess or change database-wide authentication settings.

GitHub Actions tests both ordinary CREATEDB users and separate DBA-assisted creation with a restricted non-CREATEDB login, using a disposable PostgreSQL service. The runner still only drops the new, randomly named DB that it created itself.

 
## M9 — Interactive demo of staff Approve and Decline, fabricated photos only

**Prerequisite:** The owner successfully ran `run-synthetic-age-review.mjs` on Windows and observed **PASS** and **Removed the temporary test database**. Real uploads must stay OFF in `.env.local`. This is a separate sandbox demo, **not** enabling production ID review.

1. **Stop the normal local Tokea API on port 4400** (Ctrl+C in the API terminal). The phone emulator should not make requests to this port while demo mode is active. Keep the current `.env.local` unchanged.
2. From `services/api` in a new PowerShell window:
   ```powershell
   $ownerEmail = Read-Host "Your verified Google owner email"
   $secureDba = Read-Host "Local PostgreSQL postgres DBA password" -AsSecureString
   $creds = [System.Net.NetworkCredential]::new("",$secureDba)
   try {
     $env:TOKEA_DEMO_OWNER_EMAIL = $ownerEmail
     $env:TOKEA_TEST_ADMIN_PASSWORD = $creds.Password
     bun --env-file=.env.local scripts/run-interactive-review-demo.mjs
   } finally {
     Remove-Item Env:TOKEA_TEST_ADMIN_PASSWORD -ErrorAction SilentlyContinue
     Remove-Item Env:TOKEA_DEMO_OWNER_EMAIL -ErrorAction SilentlyContinue
     $creds = $null; $secureDba = $null
   }
   ```
3. Open `http://127.0.0.1:4400/admin` on the same computer and sign in using the same real verified Google account. **Your Google identity is linked only to a brand-new synthetic owner row in the temporary database**; existing `tokea_dev` owner/members/documents are not read or changed.
4. The queue has exactly two clearly identified fictional submissions: **SYNTHETIC — Approve this case** and **SYNTHETIC — Decline this case**. Each holds a generated non-real "ID" and fake silhouette selfie processed through the real encrypted-photo pipeline. Open each, inspect the labelled images, **approve** the first and **decline** the second with a reason. The runner checks that age was approved only for the first and both encrypted image files were deleted.
5. Observe `PASS: Both admin decisions saved...` in PowerShell, then press **Ctrl+C in the demo terminal**. The script attempts to stop the sandbox API, **drop only the new random demo database**, and remove its synthetic photo directory. After seeing cleanup confirmations, restart the normal API with `bun --env-file=.env.local dist/server.js`.

**Safety design:** The demo refuses remote/non-Tokea databases, refuses port 4400 while occupied, creates a randomized `tokea_review_demo_<12 hex>` PostgreSQL DB with ordinary app-role ownership, does not mutate `tokea_dev`, uses ephemeral photo encryption key and photos, never sends real mail/SMS, does not accept real ID photos, and verifies Google OIDC for the owner. The real `.env.local` remains unchanged and `VERIFICATION_UPLOADS_ENABLED=false`. Do not share PostgreSQL or Google secrets, real documents, synthetic images or staff tokens. Killing a process forcibly may prevent automatic cleanup; inspect PostgreSQL's scratch DBs before rerunning if cleanup is interrupted. If anything behaves unexpectedly, stop the demo rather than altering Tokea roles or source DB.


## M9 reviewer audit and verified-adult access check (December 2026)

Migration \`db/0015_review_audit_events.sql\` creates an append-only database table for **successful reviewer ID/selfie views and final approve/decline actions**. It stores case/reviewer UUIDs, action and time only; never photo bytes, names, documents, raw ID numbers, or rejection reasons. A failed audit write prevents that photo from being returned; decisions and their audit entry commit in one transaction. The owner-only \`GET /v1/admin/review-audit?limit=30\` endpoint returns recent minimal events, with 1–100 bounds. Reviewers cannot fetch the full activity log. This database trigger protects against normal updates/deletes but is **not tamper-proof against server superusers or external storage administrators**. Legal retention and erasure rules remain to be decided; do not claim regulatory sign-off.

New-upload intake (\`VERIFICATION_UPLOADS_ENABLED\`) only prevents collecting **new** documents. Already-submitted encrypted photos remain readable to existing **authorized Google staff** with the original 32-byte encryption key, so disabling intake does not strand legitimate pending reviews. Previous 24-hour expiry, authorization and queued deletion remain intact. Never remove/rotate the key or private store while encrypted photos exist.

The standalone cleanup check now warns if any pending/draft case remains past its expiry **or** a deletion job is overdue. However a sleeping PC or a timed task that is not actually configured still cannot enforce a real 24-hour policy. Before launch use monitored independent scheduling, safe backups/erasure design, ODPC/privacy assessment and documented incident response. Real ID intake remains OFF.


### Owner UI: recent reviewer activity

With migration 0015 applied, authorized owners can open **Review activity** in the localhost Google staff dashboard to see the latest 20 view/decision audit events (timestamp, case/reference prefix and staff ID prefix only). Reviewers are denied access to the owner-only audit API. Audit data is rendered via safe DOM text nodes; no photo, document number or free-text decline reason appears. Audit retention, least-privilege enforcement in hosted Postgres, backup/erasure procedures and independent monitoring remain pre-production requirements.

## M11 local independent retention (development only)

After CI passes, pull the branch and use the PowerShell session where `bun` works in `services/api`. Resolve the real executable with `$bunPath = (bun -e 'console.log(process.execPath)' | Select-Object -Last 1)` and run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\install-cleanup-task.ps1 -BunPath $bunPath` (the execution-policy override is for this invocation only). This supports Bun installations exposed by a shell shim instead of `bun.exe` on PATH. It first runs a guarded preflight requiring local `tokea_dev` and `VERIFICATION_UPLOADS_ENABLED=false`, then registers `Tokea-Identity-Cleanup` as the current interactive user, with five-minute repetition, no overlapping scheduled runs and a three-minute task limit. It does not copy passwords or elevate permissions. Do not run a second manual cleanup at the same time. The existing API cleanup remains enabled.

Check `Get-ScheduledTaskInfo -TaskName Tokea-Identity-Cleanup` (LastTaskResult 0 after completion), then `bun scripts/run-monitored-cleanup.mjs --status` from `services/api`. The local status file is under `%LOCALAPPDATA%\Tokea\retention\status.json`, containing only timestamps, coarse state and error category; last good time survives failure, and the status command fails for missing, failed, running or stale (>12 minutes) status. No external alert is sent yet: this is a local pull-based check, not a production monitor. If failed, inspect Task Scheduler and run the standalone cleanup command manually after the task has stopped. To remove the task: `Unregister-ScheduledTask -TaskName Tokea-Identity-Cleanup -Confirm:$false`.

For owner QA: stop the ordinary API with Ctrl+C (leave PostgreSQL running), let the task execute, verify LastTaskResult and heartbeat, check a later scheduled execution advances last-run time, then restart API. Do not create actual ID photos. CI exercises expired and active synthetic encrypted files, orphan removal, missing storage retaining deletion jobs, recovery and stale heartbeat without an API. Windows scheduler behavior still requires local validation. Task runs only while signed in and awake; sleeping/offline/logged-out PCs cannot ensure a strict deadline. Production always-on scheduling, external alerting, storage assurance, approved retention and legal sign-off remain required. No real intake activation.

## M11 phase 2: private identity storage hardening

New identity photo blobs use versioned AES-256-GCM with authenticated UUID context; old IV/tag/ciphertext blobs remain readable using their original key until expiration. Do not rotate or discard the current key while any document or deletion job remains. New code rejects malformed keys, shared identity/profile keys for writes, linked directories/files, hardlinked files, unsafe POSIX modes and unbounded reads. Windows NTFS ACLs, mount identity and privileged filesystem races remain deployment controls, not proven by Node checks. An empty configured folder now resolves to the dedicated API `.private-verification` folder rather than the general working directory; if any files were ever collected under an empty setting, stop and investigate their original location before upgrading. Never move a nonempty store or silently point cleanup elsewhere.

With intake disabled, run `bun --env-file=.env.local scripts/check-private-storage.mjs` for a read-only local check (no key or path is printed). A missing key or directory is acceptable only for disabled-intake development with no existing documents. This does not validate Windows ACLs, backups or production readiness. See `PRIVATE_STORAGE_SECURITY.md` for key lifecycle, recovery and deployment requirements.

## M11 phase 3: dormant audit retention

Migration 0016 creates a disabled-by-default policy with global hold ON, and aggregate retention-run evidence. No migration deletes audit events, selects a retention period or creates/grants a retention role. After CI passes, apply migration with the ordinary local rollout command, then run `bun --env-file=.env.local scripts/check-audit-retention.mjs` to confirm the policy remains disabled and the schema is installed. Do not call the purge function or configure an operator locally. See `AUDIT_RETENTION_SECURITY.md` for the approved-policy, separate-role and production deployment requirements.

## M11 phase 5: independent local monitoring (development only)

After CI passes, rebuild and restart the API, then run `bun --env-file=.env.local scripts/run-health-monitor.mjs --check` from services/api. This read-only probe checks API health and runtime disabled-intake policy, local DB and dormant audit policy, overdue/pending deletion counts, expired open cases, private storage/key configuration and cleanup heartbeat. It does not email, persist state or modify the database. `--run` writes coarse state and deduplicated alerts/recovery previews under `%LOCALAPPDATA%\\Tokea\\monitoring` (Linux: ~/.local/state/Tokea/monitoring); `--status` reports last run and fails if unhealthy/stale. A separate `Tokea-Health-Monitor` Windows task may be installed after local check passes; it does not alter `Tokea-Identity-Cleanup`. See `MONITORING_SECURITY.md`. Email is OFF by default; no external service, recipient or paid hosting has been configured. Local monitoring cannot detect complete PC outage from outside.

## Identity intake activation preparation

Owner reported privacy adviser approval of the draft pack on 2026-12-08. To prepare controlled local activation, independent cleanup is now intake-flag-independent; health monitoring compares configured and runtime state to an explicit expected mode. Defaults unchanged (`VERIFICATION_UPLOADS_ENABLED=false`, `MONITOR_EXPECT_IDENTITY_INTAKE=disabled`). The read-only `bun --env-file=.env.local scripts/check-identity-activation.mjs` reports activation prerequisites without printing secrets or identifiers, creating files or enabling uploads. Review `../../docs/privacy-readiness/IDENTITY_ACTIVATION.md` before activating. Local Windows host is not a production system, and adviser document approval is not regulatory filing or operational approval.

## Quiet Windows scheduled tasks

If the console window interrupts desktop work, run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\update-quiet-tasks.ps1` from services/api. It validates the two existing Tokea tasks, replaces only their actions with a synchronous Windows Script Host launcher, and preserves principal, triggers, settings and working directory. New installations use the same launcher. It does not change intake, credentials, database or email settings. If either task is running, rerun after it completes; no running task is stopped. If a task is already configured with the expected quiet action it is left unchanged. Verify LastTaskResult, both heartbeats and absence of console popups on the next automatic runs. Windows Script Host must be available and allowed by local policy. It returns the Bun exit status; missing launcher/executable or launch failure returns nonzero. The existing stale-heartbeat checks remain essential. No privilege elevation or scheduler Hidden flag is required.

## Same-day hosting and nearby discovery (migration 0018)
New posts accept custom public place names (2–80 characters), optional approximate area and a start today in Kenya (EAT; five-minute clock grace, 15 minutes–8 hours; may finish after midnight). POST /v1/sessions/nearby receives viewer point in an authenticated body, quantizes it and returns distance bands nearest first. GET browsing is unchanged except that new future-day posts are not allowed; legacy future posts stay stored and become visible on their day. Unlocated posts have no invented distance. The host-only DELETE /v1/sessions/:id ends the post, clears area cells, cancels pending/accepted requests and atomically queues notices. GET /v1/sessions/mine returns active owned posts. No hard deletion of session history. API clears ended/expired area cells periodically while running; independent location expiry and abuse prevention require further production review. Run migration 0018 before starting the updated API. Review approval notification uses existing durable push queue and links to Profile; real phone delivery requires configured Expo, HTTPS and FCM/APNs credentials.


## Optional in-app venue search — Google Places (New)
Host venue lookup uses type-ahead search (350 ms debounce; at least 3 characters), not external Maps search or manual coordinates. The authenticated, age-verified API exposes POST /v1/places/autocomplete and POST /v1/places/select. Google receives the search text and a random temporary session token, not device GPS or member ID. Search responses are limited to Kenya, and a selection must match a result from that member's current search session. Google credentials remain server-only. No fake predictions or legacy geocoder fallback is used when the provider is disabled/unavailable.

Before live activation:
- In your Google Cloud project, enable Places API (New), review pricing and billing, create a restricted key (API restriction: Places API (New); restrict server IP when feasible), and configure provider quotas. A Cloud billing budget alert is not a hard cap.
- Review Google Maps Platform terms for the intended application, especially permitted use/storage of venue names, addresses, coordinates and derived location/distance data, display attribution, expiry and interoperability with other map providers. See https://developers.google.com/maps/documentation/places/web-service/policies and https://cloud.google.com/maps-platform/terms/maps-service-terms. Confirm the retention and privacy gate before allowing real venue publishing using this provider. Provider activation remains opt-in; this commit does not authorize billing or assert legal compliance.
- Set GOOGLE_PLACES_API_KEY in the ignored services/api/.env.local only. GOOGLE_PLACES_ENABLED=false is the safe default. After the above review, an owner-authorized local test may set GOOGLE_PLACES_ENABLED=true and GOOGLE_PLACES_DAILY_LIMIT=100, then restart the API. The limit is a per-process UTC-day request counter (including details calls); restarting resets the counter. It is not a guaranteed spending limit or distributed rate limit. Provider quota is essential. Never commit or paste the secret into chat or the mobile app.
- Test disabled/unavailable states and authorized real autocomplete separately. Do not claim a live provider lookup worked from synthetic fixture tests. Existing database migration 0019 remains required; this change adds no new migration or native dependency.
