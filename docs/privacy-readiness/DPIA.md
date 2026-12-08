# Draft DPIA — Tokea Kenya
**Version:** 0.1 | 8 December 2026 | **Decision:** NO-GO. Not submitted or signed. Scope: planned entire platform, including identity review, not just photo storage.
**Accountable controller:** TBD legal entity; **privacy lead/DPO:** TBD; **security lead:** TBD; **legal reviewer:** TBD; **processing scale/launch date:** TBD; **consultation record:** none yet.

## 1. Regulatory screening
High-risk assessment is required before relevant processing under DPA s.31 and General Regulations 49–51. Plan for DPIA submission to ODPC at least 60 days before covered processing under s.31(5), and prior consultation if the assessment indicates high risk (s.31(3)); do not treat elapsed time as approval. Counsel to resolve actual filing process and prior development activity. Assess s.18 registration, r.13 exemption (both below KES 5m applicable turnover/revenue and fewer than 10 employees; scheduled purposes may override exemption). Do not assume exemption from a startup's size or confuse registration with approval. Assess DPO designation under s.24 and appropriate statutory conditions for sensitive data and transfers (ss.44–46, 48–50). The controller, scale, vendor geography and thresholds are unresolved.

## 2. Purpose and data flow
Adult eligibility and safe social participation, account authentication, user-selected public meetup discovery, approved-member messaging and operational safety. No planned ID reuse for advertising, analytics, model training, automated matching or age inference. See DATA_REGISTER.md for stores and recipients.
```mermaid
flowchart TD
 A[Native app] -->|phone number| B[Local API]
 B -->|phone and OTP| C[Africa's Talking SMS]
 B -->|account session data| D[(PostgreSQL)]
 A -->|optional profile photo| P[Separate encrypted profile store]
 A -.->|ID and selfie; disabled| E[Validation and encryption]
 E --> F[Private disposable encrypted store]
 E --> D
 G[Staff browser] --> H[Google OIDC]
 H --> B
 B -->|authorized pending review only| G
 F --> B
 B -->|decision and minimal audit| D
 D --> I[Independent deletion worker]
 I --> F
 D -.->|optional push; disabled| J[Expo / FCM / APNs]
 K[Health monitor] --> B
 K --> D
 K -.->|coarse alerts; disabled| L[Gmail]
```
Current local backend binds loopback, uses local PostgreSQL and filesystem; no production hosting location or approved processor contracts. SMS sandbox and staff Google login previously tested; do not imply these tests collected no personal data. Push, real ID intake and monitoring email disabled. Staff invitations use Gmail when configured. Browser preview deployments must not contain real records.

## 3. Necessity/proportionality and legal basis
| Purpose | Candidate basis for counsel (not approved) | Minimize / alternatives |
|---|---|---|
| Account and OTP | Contract necessity or legitimate interests where substantiated | Phone only; no ID for basic authentication. Rate-limit and purge expired records. |
| Adult eligibility | Assess legitimate interests, contractual necessity and appropriate additional sensitive-data condition; consent only where demonstrably free and specific | Compare adult self-declaration, privacy-preserving age credential/third-party yes/no, redacted DOB evidence, single document and human review. Full ID + selfie requires written evidence of why less intrusive methods fail. |
| Optional avatar/push | Separate genuine choice/consent or other applicable basis | No default public photo or push; easy withdrawal. |
| Meetups/chat | Contract necessity for requested functionality; safety interests separately assessed | Coarse neighbourhood, participant access, no public private messages or precise location; avoid unnecessary sensitive content. |
| Security and audit | Legitimate interests with documented balancing or actual applicable legal obligation | Limited identifiers, no image bytes/decline text in audit logs; approved retention/holds. |
| Staff and provider records | Contract/legitimate interests or actual legal duty as applicable | Work identity only; no shared accounts or unrelated use. |

Consent checkbox and consent_at alone are insufficient evidence of freely given informed consent. Refusal currently blocks host/join/chat, so assess conditionality under s.32; version notice, record purpose and withdrawal, and design a lower-data alternative. Do not state any law requires every member to submit a full ID. A human face comparison is not automated facial recognition, but identifiable photos can expose sensitive attributes; no blanket claim that biometric rules do not apply. Document legitimate-interest purpose, necessity, balancing and objections if relying on it.

**Children:** age restriction is not evidence all users are adults. An unverified user can currently sign in/browse and create records. Design pre-collection age eligibility screening, prevent child onboarding, handle suspected child accounts and underage evidence without routinely collecting more ID, provide safe restriction/deletion and escalation. Counsel must assess s.33 and applicable child-specific guidance before launch. Do not use parental consent as a workaround for an adults-only product.

## 4. Risk register
Scoring is proposed qualitative judgment, not measured probability: likelihood (L) and impact (I) each 1–5; score L×I, 1–4 low, 5–9 moderate, 10–15 high, 16–25 critical. Residual is conservative present estimate; local controls do not establish production effectiveness. All high/critical risks block launch until independently reviewed, mitigated and accepted; reassess lower scores too.

| ID | Harm to people | Initial | Existing local safeguards | Residual / required action | Proposed owner |
|---|---|---:|---|---|---|
| R1 | ID/selfie exposure, identity theft | 5×5=25 | Encryption, private path checks, 15m staff sessions | 4×5=20; production ACL/key custody, TLS, restricted role and penetration test, minimization | Security |
| R2 | Excessive compulsory collection, unfair exclusion | 4×5=20 | Human review, browse without age approval | 4×5=20; alternatives test, lawful basis and appeal | Product/privacy |
| R3 | Minor personal data processed or minor reaches adult interactions | 4×5=20 | Age gate on host/join/chat | 4×5=20; pre-sign-in age screening and child handling | Product/privacy |
| R4 | Reviewer misuse, screenshots or stolen token | 4×5=20 | Live session/role checks, audit, revocation | 3×5=15; MFA, managed workstations, training, joiner/mover/leaver controls | Security |
| R5 | Photos persist past expiry or restore resurrects them | 4×5=20 | Local worker/monitor, encrypted deletions | 4×5=20; always-on external alert, backup exclusion, restore drill | Operations |
| R6 | Foreign provider processing without lawful safeguards | 4×4=16 | Provider-limited flows | 4×4=16; contracts, subprocessor/region and transfer review | Privacy |
| R7 | False decline or incorrect approval | 4×4=16 | Human decision, immutable final decision, resubmission | 3×4=12; appeal, independent correction and bias/quality SOP | Trust & safety |
| R8 | Stalking, harassment or exposure of meetup/chat | 4×5=20 | Scoped chat, server age gate, neighbourhood | 4×5=20; abuse reporting/blocking tests, moderation and safety process | Product |
| R9 | Rights requests cannot be fulfilled or other member data disclosed | 4×4=16 | Some profile editing, photo removal | 4×4=16; verified export, redaction, restriction, selective erasure/holds | Privacy/engineering |
| R10 | Indefinite OTP, outcome, chat and audit records | 4×4=16 | Some expiry/cleanup; dormant audit purge | 4×4=16; approve all durations, enforce and verify expiry | Privacy/DBA |
| R11 | Breach detected late or notices missed | 4×5=20 | Local monitor and preview alerts | 4×5=20; external alerts, response roles, tabletop and notification clock | Operations |
| R12 | Device/local cache, support or logs leak records | 4×4=16 | Browser no-store and clearing, metadata stripping | 3×4=12; real-device cache/telemetry review, secure support and log redaction | Security |
| R13 | SIM swap/OTP abuse takes over account | 4×4=16 | HMAC OTP, limits, rotating refresh | 3×4=12; recovery/session revocation policy, abuse tests | Security |

## 5. Consultation and review
Consult adults with varied accessibility/document access using fictional materials; legal adviser, privacy lead, security, support and reviewers; provider contracts and assessments. Record date, role, concerns, response and decision in restricted evidence register. No consultation claimed. Reassess before changes to age assurance, data fields, recipients, geography, automation, children risk, scale or breaches; review at least annually as proposed governance cadence. Approval record in LAUNCH_GATE.md. No risk acceptance or ODPC submission yet.

## Primary legal references (checked 8 December 2026)
- [Kenya Data Protection Act, 2019 (Kenya Law)](https://kenyalaw.org/akn/ke/act/2019/24/), especially ss. 18, 24–33, 35, 39–43, 44–46 and 48–50.
- [ODPC legislation hub](https://www.odpc.go.ke/data-protection-laws-kenya/) — General Regulations 2021 (LN 263), Complaints Handling Procedure and Enforcement Regulations (LN 264), Registration Regulations (LN 265). General Regulations rr. 7–12, 19, 38, 49–51; Registration Regulations r. 13 and Third Schedule.
- [ODPC guidance index](https://www.odpc.go.ke/guidelines-2/) — DPIA, registration and policy guidance; [ODPC guidance on data protection policies (2026)](https://odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf).
- [ODPC registration FAQs](https://www.odpc.go.ke/faqs/), [registration portal](https://dataportal.odpc.go.ke/), [rights of a data subject](https://www.odpc.go.ke/rights-of-a-data-subject/), [breach reporting](https://www.odpc.go.ke/report-a-data-breach/).
Sources are for the legal review, not a finding of compliance. Kenya Law/ODPC access was intermittent; counsel must confirm current consolidated instruments, applicable exceptions and submission process before launch.
