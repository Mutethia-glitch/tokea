# Dependency and lint remediation baseline — 2026-12-15

Source: GitHub Actions audit run 49587619604 at c78de34. Findings are lockfile advisory matches, not proven exploitation. Do not release with unresolved critical/high production exposures. No audit-ignore entries or blanket upgrades.

| Scope | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: |
| Web | 2 | 17 | 13 | 1 |
| API | 0 | 7 | 15 | 1 |
| Mobile | 0 | 0 | 2 | 0 |

## Prioritized candidate changes
1. API direct runtime packages: Nodemailer 7.0.13 (20 entries, reported fixed floors through 10.1.4), Sharp 0.34.5 (3 high, floor 0.35.5). Candidate Nodemailer 10.1.4 and Sharp 0.35.6; validate registry availability, type compatibility, native binary support and full API integration, including OTP, image storage, cleanup and actual TLS-enabled invitation mail in staging. Existing Nodemailer type declarations may need compatible updates; do not blindly upgrade them. New SMTP safeguards are defense in depth, not advisory fixes.
2. Web: critical cross-spawn (reported floor 7.1.1) and shell-quote (1.11.0); Vite reported through 8.1.5, launch-editor through 2.14.1, seroval through 1.6.10, zod below 4.6.6 (multiple major lines), ws below 8.23.0, js-yaml below 4.3.2 on 4.x, brace-expansion below 1.1.21/5.0.12 on affected lines, nanoid below 3.3.18, source-map-js below 1.2.2, @vitest/mocker below 4.1.12. These floors are taken from the scan, not confirmed registry availability or compatible override recommendations. Review paths, production reachability and semver before resolving. Avoid global major overrides for zod or minimatch; keep web prototype off untrusted networks.
3. Mobile: minimatch 10.2.6 under Expo fingerprint; reported advisory ranges extend through 11.0.7. Investigate patched compatible resolution or upstream fix, not a blanket major override. Revalidate Metro/codegen/native baseline and device if dependencies change.

## Isolated API candidate
Use a new detached Git worktree, not original Tokea or accepted native QA checkout. Bun 1.4.4. In services/api try exact proposed package versions; stop on errors. Run bun audit, typecheck and build. Preserve generated package.json and bun.lock for review, and capture audit output. Do not start the candidate API using live database credentials or run integration tests against the existing local database. Full CI uses disposable PostgreSQL. Require fresh audit and CI results before adopting changes.

## ESLint
6408 errors and 18 warnings; 6392 Prettier findings, 16 non-format errors (7 unnecessary escapes, 4 require imports, 3 empty blocks, 1 explicit any, plus one diagnostic not captured by line parser); 17 fast-refresh warnings and one hooks dependency warning. Separate formatting-only work from logic fixes. Verify React Native static asset require calls before replacing; preserve hook rerun semantics, do not blanket disable lint. Keep full original audit output and gate enabled.


### 2026-12-15 — Pass 12: targeted lint cleanup and isolated remediation candidates
- At 44cf011, prototype CI 49588558175 passed, including API integration with SMTP safeguard tests; frozen Linux passed, Windows still running when inspected (49588558306). Audit 49588558303 remains red as expected. Latest ESLint 6405 errors/18 warnings (6390 potentially fixable); 15 non-format errors confirmed from logs.
- Fixed seven unnecessary apostrophe escapes without changing strings, documented three intentional best-effort catch blocks, replaced unsafe any in HTTP test response fixture with unknown and typed optional fields, and narrowly permitted Metro static requires for exactly the existing brand mark and two fonts. Did not disable general lint rules, change app design, or remove intentional retry semantics. Native source comments/escape change only; no native dependency or APK edits. Full lint/format validation pending.
- Added registry-verified dependency-candidate generator and read-only Actions workflow. API candidate targets Nodemailer 10.1.4 / Sharp 0.35.6; web-critical isolates cross-spawn 7.1.1 and shell-quote 1.11.0; web-followup adds candidate Vite, Vitest and several compatible-line transitive fixes; mobile experiment tests minimatch 11.0.8 in a disposable checkout only (major mismatch with Expo fingerprint's range, not adopted). Versions are advisory-derived hypotheses until registry checks and fresh scans succeed. Existing root multiversion zod/minimatch/brace-expansion remain unresolved and need parent-specific analysis. No fabricated lockfiles; real candidate locks generated in CI, frozen installed and tested. Artifacts retained for review, never auto-pushed or installed on owner's device. Layout-only lint candidate similarly separate; source-text checks may need modernization before formatting can be adopted. Audit gates remain strict and report failures.
- Candidate outputs and new CI still pending. No claim of vulnerability remediation until reviewed locks are promoted and scans rerun. Continue authentication/session, database and privacy review after dependency triage; full audit not complete.
