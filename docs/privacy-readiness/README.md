# Tokea — Kenya privacy and DPIA readiness pack
**Date:** 8 December 2026 | **Status:** DRAFT / NO-GO for production personal-data processing. Not legal advice, a signed DPIA, a registration certificate or an ODPC submission.
**Source baseline:** repository `858e4ef`; schema migrations 0001–0017, API source, native privacy copy, M11 local verification in PROGRESS.md. No real ID data or actual staff/member details in this pack.

## Documents
- [DPIA draft and risk register](DPIA.md)
- [Processing and retention register](DATA_REGISTER.md)
- [Rights and incident response playbook](OPERATIONS.md)
- [Launch decision checklist and approval record](LAUNCH_GATE.md)
- [Draft public privacy policy](../privacy-policy.md)
- [Technical launch checklist](../../services/api/AGE_VERIFICATION_READINESS.md)

## Decision summary
Tokea proposes an adults-only social discovery platform in Kenya. Treat the proposed ID/selfie processing as high risk, even without automated facial recognition. No justification for mandatory collection of two full photos is approved yet. Favor an age-only assurance result over full documents if reasonably effective; document comparative testing before choosing. A photo may contain sensitive attributes, and whether the specific human review meets the legal definition of biometric processing requires counsel. Do not use real minors or volunteers to conduct unapproved tests. No production processing or public onboarding has been approved by this pack; existing limited development OTP/Google tests involve personal data and must be included in the inventory and legal review.

Owner must confirm legal controller name, address, entity establishment, staffing, revenue, privacy contact, DPO assessment, providers, hosting jurisdictions, transfer safeguards and decision-makers. None are assumed. Do not put real records, secrets, registration credentials or completed confidential case logs in GitHub. Use an approved restricted evidence system; repository holds only draft policies and synthetic examples.
