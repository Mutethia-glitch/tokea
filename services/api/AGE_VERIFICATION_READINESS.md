# Tokea age-verification — prelaunch safety and privacy gate

**Status:** Engineering tests with synthetic images passed; **REAL ID/SELFIE INTAKE IS DISABLED**.
**Date reviewed:** 2026-12-08. **Owner sign-off, legal/privacy approval and production security readiness: NOT YET COMPLETE.**
This is a technical launch checklist, **not** a legal opinion or an authorization to collect identity documents.

## Current verified behavior (test-only)

- [x] Google-linked owner can use Trust & Safety admin console; review queue, encrypted synthetic ID/selfie display, one approval, one decline verified in owner's **isolated demo**.
- [x] Existing 32-byte AES-256-GCM secret protects temporary on-disk images; re-encode strips metadata; staff-only document viewing, one-time final decision and deletion queue covered by integration tests.
- [x] Signed-JWT HTTP integration verifies an unapproved member can browse but cannot host/join/chat; approval changes persisted `age_verified_at` and **the same valid signed token** can host/join; decline remains server-blocked. Fake test IDs only.
- [x] Pausing `VERIFICATION_UPLOADS_ENABLED` stops new uploads without preventing linked Google reviewers from reading *already submitted* encrypted cases (still requires original key).
- [x] Migration `0015_review_audit_events.sql` records minimal successful staff photo views and decisions. Owner-only `/v1/admin/review-audit?limit=20` and staff dashboard "Review activity" render event/time and abbreviated reviewer/case identifiers without pictures or decline comments.
- [x] Standalone and in-process expiry/deletion paths remove old encrypted samples, and CLI checks expired-but-open cases and overdue deletion jobs.
- [x] Owner confirmed temporary synthetic database and image cleanup.
- [x] Owner confirmed migration 0015, API health and visible Review activity panel.
- [ ] Android verified member host/join actions have not yet been manually exercised on a real device/account; signed API integration is green.

- [x] Owner confirmed independent local five-minute cleanup recurrence and API restart (M11 phase 1); no always-on production guarantee.
- [x] M11 phase 2 CI and local configuration/build/cleanup/health checks passed; Windows ACL and production key custody/rotation still open.
- [x] M11 phase 3 dormant audit retention CI and local readiness passed; approved period/production role separation pending.

- [x] M11 phase 4 staff-specific sessions, sign-out/revocation and security events CI and local owner login/logout checks passed. Security events need approved retention and production role separation.
- [x] M11 phase 5 CI, local outage/recovery, alert previews and automatic monitoring recurrence verified. External delivery and always-on monitoring remain unverified.
- [x] M11 phase 6 draft documentation: [privacy readiness pack](../../docs/privacy-readiness/README.md). No approved DPIA/registration/legal sign-off; operational rights, minors and approved retention remain blockers.

## P0 production blockers — must resolve *before* accepting real documents

1. **Processing necessity and legal basis:** Document why Tokea needs both government ID and selfie, whether a lower-data method (e.g., age assertion/third-party age check) could suffice, what fields the reviewer needs, the appropriate lawful basis, and how consent/withdrawal and appeals are handled. Avoid unnecessary retained ID numbers.
2. **Kenya privacy assessment:** Ask qualified Kenyan privacy counsel / designated data-protection owner to determine DPIA obligation and complete one *before* high-risk processing, map controller and processors, ascertain ODPC registration requirements, define data-subject rights and notices, vendor terms, incident response and international transfer restrictions. See official resources below.
3. **Written retention schedule:** Establish rationale and verified deletion deadlines for raw ID/selfie files, draft/pending metadata, outcome/reason, account age flag, review audit UUID logs, diagnostics and backups. Kenya's Data Protection (General) Regulations 2021 regulation 19 calls for purpose/period, periodic audit and erasure/anonymization when no longer required. **Normal DELETE stays blocked. Migration 0016 introduces a dormant controlled retention mechanism, but no approved period, operator grant or production erasure policy exists; this remains a launch blocker.**
4. **Always-on private storage:** Deploy an appropriately secured encrypted object/file store in the correct jurisdiction, least-privilege review access, encryption key custody/rotation/recovery, encrypted transport, network restrictions, backup controls and secure disposal. Current developer PC + temporary local folder is **not** a production service.
5. **Independent timed erasure and alerting:** Run `scripts/cleanup-verification.mjs` from an independent continuously available worker/service with monitoring. Alert on failures, DB outages, missing private folder, overdue deletion queue, expired open cases and inaccessible encryption keys. Prove deletion timing with outage/restart/backup scenarios. A laptop that sleeps cannot promise 24-hour deletion.
6. **Review access audit governance:** Decide staff role approval/revocation, Google identity lifecycle, individual review SOP, event log access and **approved retention/purge strategy** for `review_audit_events` before production. A PostgreSQL trigger guards application updates; it is **not cryptographically tamper-proof** and DB superusers can bypass it.
7. **Abuse/security:** Test rate limiting, malware/file validation, content-type spoofing, repeated submissions, malicious image decompression, signed tokens, CSRF threat model, account recovery, reviewer session expiry, brute force and incident-response drills in the eventual production host.
8. **User experience and disclosure:** Publish a final privacy notice describing categories/purposes of collected data, lawful bases, human review, retention periods, deletion, support contacts, appeal/correction rights and transfers. Confirm disabled/pending/declined UI wording matches actual operations; do not promise five-minute completion.
9. **Mobile QA:** End-to-end physical Android and iPhone tests for consent and permission prompts, low-bandwidth/resume, ID and selfie cropping/quality, upload failures and saved pending status. Validate host/join/chat locked preapproval, available postapproval, rejected lock, notification content and logout/login.
10. **Explicit go/no-go:** See [launch gate](../../docs/privacy-readiness/LAUNCH_GATE.md). Named accountable owner signs off legal, infrastructure, retention, incident response and device QA. Only then consider changing `VERIFICATION_UPLOADS_ENABLED=false` and testing with real volunteers under a documented controlled rollout.

## Safe local upgrade after CI passes (NOT a real ID activation)

Ensure the disposable interactive demo was stopped and both cleanup lines appeared. The normal local API must use `tokea_dev`, not the temporary demo DB:

```powershell
cd "$HOME\tokea"
git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local
if ($LASTEXITCODE -ne 0) { throw "Git pull failed." }
cd services/api
bun --env-file=.env.local scripts/migrate.mjs
if ($LASTEXITCODE -ne 0) { throw "Migrations failed." }
bun run typecheck
if ($LASTEXITCODE -ne 0) { throw "Typecheck failed." }
bun run build
if ($LASTEXITCODE -ne 0) { throw "Build failed." }
bun --env-file=.env.local scripts/cleanup-verification.mjs
if ($LASTEXITCODE -ne 0) { throw "Identity cleanup needs investigation." }
bun --env-file=.env.local dist/server.js
```

The owner should then sign in at `http://127.0.0.1:4400/admin` with their already-linked verified Google account. A **blank Review activity panel is expected** on a real local database with no real ID submissions; synthetic demo events are never copied there. Do not enable uploads merely to populate the panel.

## Source references, checked 2026-12-07

- [Kenya ODPC — Data Protection Act and Regulations](https://www.odpc.go.ke/data-protection-laws-kenya): official legislation and amendments hub.
- [Data Protection (General) Regulations, 2021](https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf): regulation 19 retention schedule; regulation 23 data protection policy; relevant data breach/transfer provisions.
- [ODPC Guidance Note on Data Protection Impact Assessment](https://www.odpc.go.ke/wp-content/uploads/2024/02/ODPC-Guidance-Note-on-Data-Protection-Impact-Assessment-1.pdf): high-risk processing criteria, necessity/proportionality and DPIA planning.
- [ODPC registration guidance and FAQs](https://www.odpc.go.ke/faqs/): review registration conditions and exceptions for Tokea with a qualified adviser.
- [ODPC data subject rights](https://www.odpc.go.ke/rights-of-a-data-subject/): access, correction and objection processes for privacy notices and operations.
