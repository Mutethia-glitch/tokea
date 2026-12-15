# Privacy operations playbook — draft, not activated
**Date:** 8 December 2026. Roles below are proposed assignments, not named appointed staff. Store actual tickets and evidence in an approved restricted system, never this repository.

## 1. Rights requests
Design secure verified in-app/support route and published privacy contact (TBD, not yet operational). On receipt record ticket ID, time EAT/UTC, request type, channel, minimal verification, statutory due date, assigned privacy lead, systems/recipients, decision, redactions, action evidence and response. Do not request a fresh government ID by default: use authenticated account and risk-based verification; escalate uncertainty. Do not send a personal data export to an unverified address.

| Request | Planning statutory deadline from receipt | Operational procedure |
|---|---|---|
| Access | 7 days (General Regulations r.8) | Search account, profile, requests/chat, case outcomes, relevant logs and providers; redact other people's data; secure delivery |
| Rectification | 14 days (r.9) | Correct inaccurate fields; preserve legally required evidence via restricted corrective record, not silent rewrite |
| Erasure | 14 days (r.11) | Assess lawful conditions, freeze access if required, delete eligible active copies, queue backups/processor actions and verify; explain retained exceptions |
| Restriction | 14 days (r.7) | Restrict identified processing and inform relevant recipients; do not merely mark account inactive |
| Objection | 14 days (r.12; direct marketing rules may require 7 days) | Stop applicable processing, assess lawful exceptions; do not treat marketing as necessary |
| Portability | 30 days (r.10) | Where applicable, structured machine-readable data, verify recipient and secure transfer |
| Withdrawal of consent | Promptly (s.32) | Stop consent-based future use and assess lawful retention; withdrawal not retroactive |
| Review appeal / suspected minor | Internal target immediate triage, response timetable TBD | Restrict unsafe actions, independent reviewer, avoid extra ID; escalate child-data issue to privacy lead |

Deadlines are conservative planning based on the regulations and ODPC guidance, not an automatic extension rule. Counsel verify applicability, exceptions, time calculation and notification duties. Do not assume the clock stops during identity verification. Acknowledge within one day as an internal target, escalate well before deadlines, respond without charge where required, explain refusal, complaint and available remedies. Evidence-required restriction under s.40 needs individual assessment. No blanket legal hold or unlimited retention. No bulk SQL deletion or transfer until authorized workflow tested. Rights handling is currently procedural draft; no live export/erasure/restriction endpoint.

## 2. Personal data breach
DPA s.43: where unauthorized access/acquisition creates real risk of harm, controller notifies Data Commissioner without delay and within 72h of awareness; processor notifies controller without delay and where reasonably practicable within 48h. Communicate to affected people as required in writing within a reasonably practicable period, subject to statutory exceptions. Counsel assess notification scope, including General Regulations r.38 and delay reasons; internal escalation starts immediately for all suspected incidents, not only confirmed breaches. Never wait for a perfect investigation.

| Time from awareness | Proposed internal action |
|---|---|
| 0–1h | Record earliest awareness timestamp and incident ID; alert security/privacy lead and backup; isolate affected component, pause new ID intake, revoke affected sessions/credentials using authorized procedures |
| 1–4h | Assess data categories, scale, exposure, harm, vulnerable people, provider involvement and continuing risk; preserve minimal restricted evidence; avoid copying ID photos or deleting evidence indiscriminately |
| By 24h | Prepare regulator/individual notification decision with privacy/legal lead; request processor details and remediate; do not delay notification if earlier possible |
| Within statutory time | Submit authorized notice using [ODPC breach form](https://www.odpc.go.ke/report-a-data-breach/), record submission and reasons for delay if any; communicate protective measures to affected people where required |
| Recovery | Verify containment, test restore/deletion, reset keys only with approved recovery plan, document residual risk and authorization before reopening |
| After incident | Restricted postmortem, follow-up notices, DPIA/controls review, evidence retention and closure |

Notice template (blank): controller/contact; awareness date/time, discovery and chronology; nature and categories; estimated people/records affected or unknown; possible harm; containment and proposed remediation; practical steps for individuals; provider involvement; contact for further info; reasons for delay and follow-up plan; approver/submission reference. Avoid attaching raw IDs unless specifically required through approved secure channel. Log decision even when not reportable. No live report filed. Local monitor is not a full intrusion detector and cannot detect all outages/breaches.

## 3. Staff SOP
Only individually approved work accounts and least privilege; MFA and managed devices required before production. Review only queued cases for assigned purpose; no screenshots, downloads, forwarding, personal-device access or unofficial contact. Verify adulthood from DOB and match visually only if approved method retained; no extracting full ID number or facial templates. Use neutral minimal decline reason, do not record sensitive attributes. If suspected fraud/minor, restrict and escalate rather than collect more; independent appeal/correction path. Logout at end; 15m absolute session is local control, not provider MFA. Owner promptly revokes reviewers, expires invites, checks active sessions; review roles periodically, remove access on departure. Training, confidentiality acknowledgement and access review evidence required.

## 4. Dry-run acceptance
Use entirely fictional records in disposable environment: access export excluding other participant details; rectification and appeal; consent withdrawal; restriction/hold and scoped erasure including backup restore; processor request; incident tabletop with awareness clock and mock notice; reviewer offboarding and compromised token. Record expected/actual result, evidence, owner, date, outstanding issue. No completed drill claimed by this file. All live request and reporting channels remain TBD.
## Primary legal references (checked 8 December 2026)
- [Kenya Data Protection Act, 2019 (Kenya Law)](https://kenyalaw.org/akn/ke/act/2019/24/), especially ss. 18, 24–33, 35, 39–43, 44–46 and 48–50.
- [ODPC legislation hub](https://www.odpc.go.ke/data-protection-laws-kenya/) — General Regulations 2021 (LN 263), Complaints Handling Procedure and Enforcement Regulations (LN 264), Registration Regulations (LN 265). General Regulations rr. 7–12, 19, 38, 49–51; Registration Regulations r. 13 and Third Schedule.
- [ODPC guidance index](https://www.odpc.go.ke/guidelines-2/) — DPIA, registration and policy guidance; [ODPC guidance on data protection policies (2026)](https://odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf).
- [ODPC registration FAQs](https://www.odpc.go.ke/faqs/), [registration portal](https://dataportal.odpc.go.ke/), [rights of a data subject](https://www.odpc.go.ke/rights-of-a-data-subject/), [breach reporting](https://www.odpc.go.ke/report-a-data-breach/).
Sources are for the legal review, not a finding of compliance. Kenya Law/ODPC access was intermittent; counsel must confirm current consolidated instruments, applicable exceptions and submission process before launch.
