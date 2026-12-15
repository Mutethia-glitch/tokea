# Processing inventory and retention register — draft
**Date:** 8 December 2026 | **Owner:** TBD privacy lead | All retention decisions require controller/legal sign-off. No new purge or duration is authorized by this file. Code expiry and physical deletion are distinct. Production backup/logs/regions are unknown.

## Inventory
| Data and subjects | Source / stores in code | Purpose and access | Current code lifecycle | Required decision / enforcement |
|---|---|---|---|---|
| Phone, UUID, display name, neighbourhood, active/age flag; members | users (0001,0008) | Account; limited profile visible to signed-in members | No general account expiry shown | Account closure, inactive accounts, age flag correction and identity recovery; approved period TBD |
| OTP challenge, phone, HMAC, counts; sign-in applicants | phone_login_codes (0008) | Auth service; SMS provider receives number/code | 5m validity; delete on successful verification; expiry not proof of row deletion | Set expiry sweep and justified abuse window; provider deletion evidence |
| Origin HMAC, throttling window/count | phone_otp_origin_limits (0011) | Abuse prevention | Window controls; no general purge shown | Approved anti-abuse period; delete expired rows; HMAC is pseudonymous not anonymous |
| Refresh-token hash, access JWT, account/device | phone_refresh_sessions, native storage | Auth; refresh rotation and revoke | Access token 1h; refresh expiry; rows deleted on rotation/logout; expired-row sweep not established | Verify refresh lifetime, revoke-all, expired cleanup, device secure storage |
| Optional profile photo, file reference | Native cache, users.avatar_file_key (0010), separate encrypted folder, profile_photo_deletions (0013) | Profile visibility | On replacement/removal queued deletion; not subject to ID 24h rule | Cache/account deletion and orphan/retry proof; no backup promise |
| Meetup title, category, neighbourhood, times, host ID; host/attendees | sessions (0001) | Discovery; signed-in members | Status/time; no age-based purge shown | Ended-session and public visibility expiry TBD |
| Host-entered private venue name and optional legacy pin | session_meetup_places (0019/0020), public area on sessions | Host explicitly shares with approved group; client generates Google Maps link from user input or legacy pin; no Places API | Purged on end/takedown; recipients may retain copies; expiry uptime and public-title leakage review pending | No Google API key/billing; review device geocoder and external link disclosures |
| Optional viewer point and host meetup-area cell; members | Foreground location rounded on device; nearby POST body; sessions.area_lat_cell/area_lon_cell (0018) | Distance ranking; viewer point not persisted in DB, area cells not included in DTOs | API clears cells after meetup ends; takedown clears immediately; downtime can delay cleanup; public place label retained | Verify geocoder provider, logging exclusions, expiry uptime/independent expiry, privacy review and abuse/triangulation safeguards before production |
| Request, party size, intro, outcome, timestamps | join_requests (0001) | Host/applicant; membership control | Retained until authorized deletion | Period for withdrawn/declined/ended requests; third-party rights |
| Chat text, author, session, timestamp | session_messages (0002) | Accepted participants | No general retention sweep shown | Message retention, reporting/holds, other-member redaction and deletion |
| Block records | user_blocks (0001) | Safety and access checks | FK cascade on account deletion; enforcement coverage needs testing | Keep only necessary safety evidence; expiry TBD |
| In-app notices, read time, routes | notifications (0001,0014) | Recipient inbox | Read marker not deletion | Expiry and account closure TBD |
| Expo token, platform, tickets, status/errors | push_devices, push_deliveries (0001,0012) | Optional alerts, service/providers | Revocation/disable and receipt logic; production delivery unverified | Device and delivery expiry; provider retention, error minimization |
| Government ID image and selfie; age applicant (including possible minor) | Private encrypted file store; refs in age_verification_cases (0003–0007) | Authorized pending review only; no public profile | Proposed max 24h from initial upload, earlier on decision/replacement; local cleanup verified; downtime can delay physical deletion | Necessity/alternative approval; no backup, external expiry monitoring, deletion verification, no real intake |
| Age case UUID, outcome, consent_at, dates, reviewer UUID, reason | age_verification_cases (0003,0005) and users.age_verified_at | Eligibility, appeal and evidence | Final decision update protected; consent timestamp, no complete versioned withdrawal system | Approved case/outcome retention, notice version, appeals and correction/restriction |
| File UUIDs, retry metadata/error | verification_photo_deletions (0004,0007) | Deletion retry | Delete successful jobs, retain until resolved | Minimize errors; investigate overdue, avoid indefinite orphan/queue data |
| Reviewer/case UUID, action/time | review_audit_events (0015) | Owner security audit | Ordinary update/delete/truncate blocked; controlled purge dormant | No approved retention period, hold ON; role separation and selective hold/erasure required |
| Retention policy/approval reference, aggregate run evidence | review_audit_retention_policy/runs (0016) | Restricted governance/DB operator | Dormant; no authorized runs; immutable run evidence | Evidence retention and legal holds TBD |
| Staff work email, Google subject, role | staff_google_identities, admin_memberships | Auth and access | Role removal invalidates sessions; identity persists | Offboarding retention, account lifecycle, MFA |
| Invitation email, token hash, expiry, inviter | admin_invitations | Owner; Gmail delivery | 48h validity, consumed/expired cleanup | Email provider/mailbox retention, old invites revocation and deletion |
| Staff session ID, user, Google subject, dates | staff_sessions (0017) | Live authorization | 15m max; revoked/expired rows cleaned | Verify production worker, never store raw bearer tokens |
| Security event actor/target UUID, action/time | staff_security_events (0017) | Security evidence | Append-only; no approved purge | Separate access, approved retention, lawful restriction and erasure |
| Operational status, alert type/time | Local heartbeat/status.json; optional Gmail | Operations | Latest status and notification state overwritten; external delivery OFF | Private ACLs, expiry for alert emails/diagnostics, no identifiers |
| Support requests, complaints, incident evidence | Future restricted case system; not implemented | Privacy lead/support | None approved | Define data minimization, case schedule, redacted audit evidence |
| Database, WAL, snapshots, logs, device/browser cache, vendor records | Local/proposed infrastructure | Recovery and operations | Not fully inventoried | Map every copy, backup exclusions, restore suppression, verified deletion and documented exceptions |

Schema-level foreign-key cascades are not an account-erasure workflow: sessions/join requests/reviewer references can restrict deletion; append-only audit UUIDs remain personal where linkable. Never issue broad DELETE commands against actual records. Selective restriction/erasure and evidence handling need an authorized design, dry-run and synthetic tests before use.

## Vendor / recipient register
| Recipient | Expected data | Status / review |
|---|---|---|
| Africa's Talking | Destination number and OTP, delivery metadata | Sandbox tested; verify live terms, controller/processor role, regions, subprocessors, retention and breach notice |
| Google OIDC | Staff login claims/identity and provider logs | Local Google login verified; review role/terms, locations, Workspace MFA, staff offboarding |
| Gmail SMTP | Staff invitation email/link; optional operational alerts | Local configuration; alert email not tested/enabled; verify contracts, recipient restrictions and mailbox expiry |
| Expo / Firebase FCM / Apple APNs | Push tokens, minimal message payload, delivery metadata | Push disabled/unverified; verify routing, processor roles, transfer safeguards and deletion |
| Hosting/database/storage/backup/CDN/telemetry | TBD, potentially account/chat/ID/operational data | No approved production provider or region; require contract, subprocessors, access controls, location/transfer basis and deletion/restore evidence |
| Other signed-in members | Public profile/session listing; participants receive allowed requests/chat | Users are recipients, not automatically processors; restrict access, protect against scraping and harassment |
| GitHub / preview build / development devices | Source, fictional fixtures, potentially staff/dev account data through dev services | No real personal records or secrets in source/CI artifacts; inventory actual dev processing and access |

No country inferred from provider brand. Assess DPA ss.48–50 and General Regulations transfer requirements, additional sensitive-data transfer safeguards, any applicable localization obligation, written contracts under s.42, approved retention and subprocessor changes. Do not activate providers based on a generic privacy-policy link.

## Approval template
For every row: accountable owner; lawful basis and necessity; retention start event; approved duration; legal basis for exceptions; hold/restriction mechanism; deletion job/API; backups/recipient propagation; evidence, test date, approver. Until complete mark TBD rather than invent a legal period. Review at least annually and on change (proposed). No real records in this register.
