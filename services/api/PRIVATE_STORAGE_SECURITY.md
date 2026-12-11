# Private identity storage — M11 phase 2
Status: development source hardening; real intake OFF.

## Local controls
- Use a dedicated non-synced directory accessible only to the service account; never share with avatars, application assets, or secrets. Default is services/api/.private-verification. Do not relocate existing files or substitute another volume while jobs are pending.
- On Linux require service-owned directory 0700 and files 0600. On Windows use NTFS ACL review for the service account, administrators and SYSTEM as appropriate; chmod is not ACL enforcement. Verify inherited permissions and remove unintended access using an approved operator procedure, not a blanket recursive permission change.
- Directory/file link checks, exclusive creation, bounded reads and UUID-bound authenticated encryption are defense-in-depth. They do not protect against an attacker already able to mutate the parent directory, privileged accounts, mount swaps, or compromised runtime. Restrict parent access and verify storage identity in production. Legacy ciphertext lacks UUID binding and is supported only to avoid stranding existing reviews.
- Do not store actual ID images in backup, sync, logging or diagnostic systems. File unlink is logical deletion, not proof of physical media erasure.

## Key lifecycle
1. Create a random 32-byte key in an approved secret manager; never put it in Git, logs, chat, screenshots or shared scripts. Use a separate key from profile photos; production workers get only the permissions they need. Cleanup does not require decrypting documents.
2. For the initial production design prefer drain-and-switch rotation because raw documents are temporary: stop new intake, retain original key for pending authorized reviews, finish or expire cases, drain deletion jobs, verify no encrypted files or live references remain, then provision a new key and restart/revalidate all readers. Do not change the existing local key merely for testing.
3. If zero-downtime rotation is required, design versioned key IDs and a managed keyring, with bounded old-key access and a tested retirement procedure; not implemented here. Do not silently fall back to a different key on authentication failure.
4. If key access fails, stop intake and review, alert operations and restore the original key via approved recovery if appropriate. Cleanup must continue without decryption. If compromise is suspected, restrict access, preserve only approved incident evidence, assess notification obligations and follow approved deletion procedures. Never recreate a lost key with the same label or assume encrypted files were deleted.
5. Production requires service identity, audited secret access, least privilege, approved storage region, TLS, independent always-on worker and external alerting, no public object access, deletion verification including backups/versions, and recovery drills. Select vendor and legal retention policy only with owner approval.

## Test and rollout
CI tests only synthetic ciphertext, invalid keys, swapped blobs, corruption, legacy compatibility, path traversal, exclusive writes, unsafe POSIX modes and links. Local read-only configuration check does not establish NTFS ACL or production controls. Keep intake false; no key rotation or infrastructure provisioning in this milestone.
