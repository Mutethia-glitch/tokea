# Launch decision record — NO-GO
8 December 2026 | Owner reports a privacy adviser reviewed the supplied privacy documents and approved them as meeting needed privacy standards. Record this as owner-reported document approval, not an independently reviewed signed opinion, completed regulatory filing, risk acceptance or operational approval. Technical launch gates remain open. See [activation preparation](IDENTITY_ACTIVATION.md).

| Gate | Evidence required | Status |
|---|---|---|
| Controller identity | Legal entity/name, address, responsible owner and privacy contact; DPO applicability and appointment | OPEN |
| Registration | Verified turnover/revenue and headcount, Third Schedule analysis and ODPC registration if required; receipt/certificate or documented counsel conclusion | OPEN |
| Processing design | Approved age-assurance method and minimization comparison; pre-collection minor handling; appropriate ordinary and sensitive-data legal bases and consent/withdrawal | OPEN |
| DPIA | Completed consultations, signed assessment, residual risk decisions, submission receipt and applicable 60-day lead time, required prior consultation resolved | OPEN |
| Privacy notice | Reviewed final policy, complete controller/recipient/transfer/retention/rights contacts; in-app copy and versioned consent match actual behavior | OPEN |
| Vendor and transfer review | Data processing agreements, subprocessor/locations, transfer assessment, sensitive-data restrictions and retention commitments | OPEN |
| Production infrastructure | TLS, private store ACL, key custody/rotation/recovery, least-privilege DB roles, backup exclusions and restore/deletion proof | OPEN |
| Retention | Approved full register with enforceable schedules, scoped holds and erasure, audit operator separation and evidence retention | OPEN |
| Rights operations | Secure channel staffed, tested access/export/correction/restriction/erasure/appeal and recipient propagation | OPEN |
| Security and response | Google MFA, staff training, abuse controls, incident tabletop, security review, external always-on monitoring and real alert delivery acknowledgment | OPEN |
| Mobile device QA | Physical Android/iOS tests, permission and consent, safe cache and denied access, synthetic review, user-facing safety and privacy flows | OPEN |
| Final authorization | Named controller, legal/privacy, security/ops, product approval; documented date and rollout scope | OPEN |

**Decision:** keep VERIFICATION_UPLOADS_ENABLED=false; retain audit deletion disabled, legal_hold=true, no operator grant; push and monitor email remain disabled pending separate approval. No registration, filing, paid provider, actual notice or data collection authorized here. Do not run a real-data pilot to bypass gates. Review prior sandbox/Google development processing with counsel.

## Sign-off fields (blank, complete outside GitHub)
Controller legal name/registration no.; accountable owner; privacy/DPO contact; adviser; security lead; provider evidence reference; DPIA version; ODPC submission date/receipt; earliest lawful processing date confirmed by counsel; open risks and mitigations; decision NO-GO/GO; signed approval date; scope/limits; review date. No names or signatures assumed.

## Next engineering work after documentation
Implement/test minimal age assurance and pre-collection age screening, versioned consent/withdrawal, rights/restriction and scoped erasure, missing expiry sweeps, production permission boundaries and security controls only after decisions. Retention policy and real intake remain dormant. Maintain source and verified progress in PROGRESS.md.

## Primary legal references (checked 8 December 2026)
- [Kenya Data Protection Act, 2019 (Kenya Law)](https://kenyalaw.org/akn/ke/act/2019/24/), especially ss. 18, 24–33, 35, 39–43, 44–46 and 48–50.
- [ODPC legislation hub](https://www.odpc.go.ke/data-protection-laws-kenya/) — General Regulations 2021 (LN 263), Complaints Handling Procedure and Enforcement Regulations (LN 264), Registration Regulations (LN 265). General Regulations rr. 7–12, 19, 38, 49–51; Registration Regulations r. 13 and Third Schedule.
- [ODPC guidance index](https://www.odpc.go.ke/guidelines-2/) — DPIA, registration and policy guidance; [ODPC guidance on data protection policies (2026)](https://odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf).
- [ODPC registration FAQs](https://www.odpc.go.ke/faqs/), [registration portal](https://dataportal.odpc.go.ke/), [rights of a data subject](https://www.odpc.go.ke/rights-of-a-data-subject/), [breach reporting](https://www.odpc.go.ke/report-a-data-breach/).
Sources are for the legal review, not a finding of compliance. Kenya Law/ODPC access was intermittent; counsel must confirm current consolidated instruments, applicable exceptions and submission process before launch.
