# Tokea M8 — Mobile experience design and handover

**Implementation:** \`apps/mobile\` (Expo Router / React Native) on \`feat/kenya-otp-gmail-photos-push-local\`.
**Canonical product code:** GitHub \`Mutethia-glitch/tokea\`. The Lovable concept is a separate, fictional-data **design sandbox**, not a server, database or production build:
- Lovable editor: https://lovable.dev/projects/fe9b6fa2-db40-4266-b91e-32d8324444b1
- Lovable preview: https://id-preview--fe9b6fa2-db40-4266-b91e-32d8324444b1.lovable.app
- Lovable project status at the end of this design pass: generated React prototype code exists, but Lovable reported **out of credits / needs attention**. The preview may require project credits or a rebuild; do not make it the source of truth or claim a deployed production app.

## Visual direction

Professional, contemporary Kenyan social app. Maintain approved paired-glasses purple mark and lowercase "tokea." Use brand \`#7444D8\`, deep-plum \`#2A2049\`, softened lilac, quiet light surfaces, restrained shapes and whitespace. Header hierarchy: small editorial eyebrow → confident heading → short explanatory copy. Consistent 44–50px touch controls, strong contrasts, clean Ionicons instead of placeholder text glyphs, accessible button labels, real empty states, and meaningful cards. No stock/sample event data in the real app.

## Native screens refreshed

1. **Welcome:** dark editorial hero, exact primary brand phrase "Find your people. Share a drink.", *one* age card reading "For adults 18+ only", clear **Get started** → real phone login.
2. **Phone and OTP:** clear 2-step phone number/code input, same verified Kenyan SMS flow; successful OTP always opens Discover. No fake demo account or forced verification page.
3. **Discover:** live API result list, accessible tappable bell with unread dot, dark "Good company starts here" hero, host CTA, verified-age guidance to Profile, horizontal 14-category filter, real session cards and honest empty state.
4. **Requests:** incoming vs sent views, clear status, readable host/guest details and secure accept/decline/cancel controls, adult verification gate.
5. **Chats:** accepted-member-only list, helpful empty state; actual private thread displays author and timestamp, distinguishing own messages from others.
6. **Profile:** avatar/name editing, prominent manual age-review status, privacy and in-app inbox links, controlled sign out.
7. **Notifications:** stored inbox cards and secure allowlisted routes. Opening the inbox clears current unread count without changing other accounts. In-app inbox works even when OS phone permission is declined.
8. **Host:** grouped drink/area/guest/date/time steps; featured options with expandable full lists, quick date/time shortcuts, original server request and mandatory verified-age permissions.
9. **Session details:** live data, readable host/time/seats/approx-area, private venue disclaimer, clear join/acceptance state and age gate. No exact address in browse.
10. **Age verification/privacy:** readable, icon-led instructions and pending/verified/declined states; existing secure temporary image lifecycle remains as-is. Real user ID/photo collection still OFF until readiness and legal reviews.

## Dependency, verification and roll-out

- \`@react-native-vector-icons/ionicons\` with dynamic font loading and \`expo-font\` supports Expo SDK 58. Install in \`apps/mobile\` with \`bun install\`. No app icon or package identity changes. A compatible existing dev build generally loads the JS-bundled font through Metro; if the preexisting APK lacks the Expo font native module, rebuild once rather than forcing package removals or cleaning files.
- Check \`bun run test:copy\` and \`bun run typecheck\` locally. CI native/API/web checks must be green on the final commit. **Actual Android emulator visual QA must still be completed by owner**: Discover, profile, category cards, notification bell/read state, welcome/OTP, requests/chats locked gate, host form (verified-only), and navigation at small-screen widths.
- To install: from \`$HOME\tokea\` run \`git pull --ff-only origin feat/kenya-otp-gmail-photos-push-local\`, then \`cd apps/mobile && bun install && bun run test:copy && bun run typecheck\`. Restart Expo Metro with \`bunx expo start --dev-client --localhost -c\`; keep local API running. Preserve your local stash, backups, generated Android folder and untracked lock files.
- **Security cannot regress for visuals:** no change to \`services/api\` age guards, Google reviewer role, OTP provider, private-photo encryption/cleanup; no fake age approval; no personal ID upload or live OS push delivery claim.

## After owner approves the native visuals

Return to M7/M8 functional age verification only in a segregated synthetic fixture test environment: test temporary encrypted ID/selfie upload, pending reviewer queue, approved/declined outcome, file deletion and host/join unlock. User's linked Google owner account has already been proven, but the current active local database still has real ID uploads disabled. Production readiness requires independent always-on cleanup, staff auditing, legal/ODPC review, secure deployment and device push configuration.
