# Tokea Privacy Policy — draft update

**Original effective date:** 16 November 2026
**Age-verification revisions:** 19 November 2026; readiness review 8 December 2026
**Status:** Proposed policy for the native Tokea app; **not yet operational or legally approved**. Controller legal identity, address, privacy contact and applicable registration details are not confirmed. Do not publish as final notice. See [privacy readiness pack](privacy-readiness/README.md).

## Who may use Tokea

Tokea is intended only for people aged 18 or older in Kenya. A signed-in account that has not completed age verification may browse available public sessions and manage its own profile. Hosting a session, sending or accepting joining requests and participating in private session chats require a successful age review.

## Account sign-in, profile pictures and notifications

To sign in, Tokea collects a Kenyan mobile number and sends a one-time code through Africa's Talking, a third-party SMS provider. SMS delivery requires sharing the destination mobile number and code with the provider. Tokea stores a cryptographic hash of the temporary code, not the plaintext code, and keeps limited throttling and account-session records to prevent abuse. Login sessions can be revoked.

Your chosen display name and **optional public profile photo** are shown to other signed-in members on your sessions. A copy is retained in your device's persistent Tokea storage until you remove it, sign out and use account-specific data as applicable, or uninstall the app. If you enable backend photo sync, a resized, encrypted copy is stored separately from age-verification documents and remains until you change/remove it or request deletion under applicable retention rules. Profile photos are **not** subject to the 24-hour ID-photo deletion rule, because they are voluntary profile content. Originals in your phone's gallery are not removed.

If you opt in to phone notifications, Tokea stores an Expo push device token and may relay notifications through Expo, Firebase Cloud Messaging (Android), and Apple Push Notification service (iOS). Notification text is designed not to include the raw private chat or ID photo. You can turn off system notification permission and revoke a device token.

For staff account management, administrator invitations are sent through Gmail SMTP to the invited email address. Administrators authenticate using Google sign-in; the service verifies the Google email and records the staff role and review audit trail.

These are planned production flows; limited local SMS sandbox and staff Google authentication have been tested. Production processing and vendor contracts/transfer safeguards remain unapproved. The specific provider countries, retention and disclosures will be confirmed before launch.

## Optional nearby discovery and meetup areas

After sign-in, Tokea asks for optional foreground device location and reduces it to an approximate grid (about 220 metres near the equator) before sending it in a discovery request. The server ranks nearby posts and returns broad straight-line distance bands. Viewer points are not persisted in the database. There is no background tracking. You can decline permission or revoke it in device Settings and still browse.

When enabled, hosts search public venues using Google Places inside Tokea and confirm a result and its general neighbourhood. Search text and an ephemeral session token are sent via the Tokea backend to Google; the server does not send the member ID or device GPS to Google for this search. Device geocoding remains separate for nearby discovery. Live Google search is disabled by default pending provider and privacy review. The exact pin is stored separately from public discovery. A coarser area cell (about 1.1 km at the equator) is stored for ranking. Members see a general area and distance band rather than exact coordinates. The host can explicitly send the saved pin into the approved meetup group chat; members approved later may also see it while active. The pin is removed on takedown or end cleanup; recipients may retain copies or open a third-party navigation app. Public bio/title must not include exact venue details. Distances can reveal an approximate area and may be inaccurate; never post a private address. The API clears the cell after a meetup ends, or immediately on host takedown; outage can delay expiry cleanup. Session history and public labels remain under separate retention rules. This new flow requires review of provider, logging, retention and abuse/triangulation safeguards before production.

## Personal information we collect for age verification

To verify that you are an adult, Tokea requests (a) a clear picture of a government-issued photo identity document with a visible date of birth and (b) a clear selfie of the person applying. An authorized human reviewer visually checks that the date of birth shows 18+ and that the face reasonably matches the document. We do not need to retain an ID number in a separate searchable profile field or produce a facial-recognition template. We may also retain a limited review record: your account ID, submission time, review status, reviewer identifier, decision date, and any decline reason.

The proposed interface requests explicit consent before upload. The current timestamp is not a complete consent-version/withdrawal system, and whether this conditional collection has a valid legal basis and is necessary remains under review. We will assess less intrusive age-assurance alternatives and appropriate handling of suspected underage applicants before launch. If you do not upload documents, you may still browse publicly available sessions, but cannot host, send join requests or use private session chat.

## Limited purpose and access

ID/selfie photos are used only to confirm adult eligibility and prevent misuse of an adults-only service. They are not placed in public profiles, session cards or other user-visible content. Authorized administrators see each pending document pair only to conduct a review; access must use authenticated, role-limited accounts. A second reviewer cannot overwrite a final review on the same submission. Where a submission is declined, a user may make a new, separate submission, preserving the previous review audit record.

## Protection and retention

Our proposed system validates and re-encodes uploads to remove embedded image metadata, encrypts photos at rest with AES-256-GCM, uses private storage outside public directories, and makes photo access available only to authorized reviewers while a submission is pending. Review records and notifications do not contain or expose the photo bytes. After replacing or finishing a review, the system also removes old file identifiers from the active case and deletes completed cleanup references. Old images are not reused as a fallback.

**The intended photo retention limit is 24 hours from the initial upload, and less if the review finishes sooner.** The service attempts to delete both encrypted document and selfie files immediately following a final review, and automatically expires and deletes outstanding files after 24 hours. It denies reviewer access after expiry. We intend to exclude this storage from backups.

**Important pre-launch qualification:** source code and local tests alone cannot guarantee a 24-hour maximum during downtime, backups or operational failures. The 24-hour commitment must not be advertised as operational until an independently scheduled cleanup process, monitoring, backup exclusion, secure-key operations and deletion verification are functioning. The draft policy will be finalized after that validation.

We retain the yes/no eligibility result, review time and reviewer audit metadata beyond the image-retention period only as needed for account eligibility, safety, lawful audit and dispute handling, subject to a documented retention schedule before launch.

## Review timing and notifications

After you submit both photos, Tokea will provide an in-app notification acknowledging receipt. Our target is human review within approximately five minutes **during staffed review hours**; this is an estimate, not a guaranteed deadline. You can continue browsing while the decision is pending. After a human reviewer approves or declines the submission, Tokea updates your account and sends an in-app decision notification. Phone push notices are optional and depend on notification permission and working push delivery.

If a submission cannot be reviewed before its 24-hour expiration, it expires and requires a fresh submission. We do not use automated face recognition to decide that a user is an adult.

## Storage, access rights and account choices

We intend to protect the images during the short retention period using encryption at rest, authenticated staff access, limited network exposure and deletion monitoring. No system can promise zero risk. Users will be able to request access, correction or deletion of eligible personal information and seek help with review errors through operational support and privacy channels provided before launch. Except where required by applicable law, review photos should not be retained for advertising, analytics or product training.

## Legal and launch requirements

This draft must be reviewed for compliance with the **Kenya Data Protection Act, 2019**, regulations and ODPC guidance. Government ID photos and identifiable face images involve highly sensitive personal information and may trigger additional data protection obligations, including a data protection impact assessment (DPIA), appropriate lawful processing conditions and ODPC registration obligations. No live ID/selfie collection should start before these issues and operational safeguards are resolved.

**The software is currently being built and tested locally. No real ID intake, production phone-push service or monitoring email delivery is approved or enabled. Limited development sign-in tests have taken place.**

Before publication, add the approved controller/contact and privacy rights channel, full processing/recipient/transfer disclosures, lawful bases, retention schedule, complaint/appeal and withdrawal procedures. See [DPIA draft](privacy-readiness/DPIA.md) and [launch gate](privacy-readiness/LAUNCH_GATE.md).
