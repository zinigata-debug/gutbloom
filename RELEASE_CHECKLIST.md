# Release checklist

State as of 7 December 2026. Ordered so that nothing waits on something further down.
Anything marked **verified** was checked by running it, not by reading the code.

## Done in the app

- [x] Premium comes from the store, never a local flag — `purchases.ts` fails closed
- [x] The mocked AI meal scan removed (it was unreachable *and* sold as Premium)
- [x] Explicit health-data consent before any health question, withdrawable, synced
- [x] Privacy policy and terms — 10 pages, 5 languages, in `legal/`
- [x] Paywall offers Premium after a win, three times at most, never on a flare day
- [x] Email-first account screen; password reset finishes in the app
- [x] ErrorBoundary with a recovery screen; anonymous crash reports
- [x] Doctor export really produces a PDF
- [x] Expo SDK 58 / RN 0.88 — Expo Go runs the project again
- [x] Config: build numbers, export-compliance flag, no stray microphone permission, iPhone-only
- [x] `expo-updates` installed — **but not configured**, see below

**verified:** `expo-doctor` 20/20 · `npx expo export -p ios` builds · `tsc` 140 errors, all
pre-existing noise in an untyped 11k-line file (0 duplicate-key errors, down from 24)

## 1. Custom SMTP — blocks everything about accounts

- [ ] Resend (or similar) + a **verified domain**, set in Authentication → Emails → SMTP
- [ ] Turn *Confirm email* back on once it works

**verified:** confirmation is required (`mailer_autoconfirm: false`), and Supabase's built-in
sender only delivers to your own team addresses. So today **no real user can register.**
Until SMTP exists, turn *Confirm email* **off** so signups complete without mail.

## 2. Two SQL files, ten minutes

- [ ] `supabase_email_check.sql` — **verified missing**: calling the function returns 404
- [ ] `supabase_crash_reports.sql`
- [ ] `gutly://*` and `exp://*` on the redirect allow-list, or password reset cannot finish

Both files print their own verdict at the end. Details in `SUPABASE_SETUP.md`.
Without them the app degrades quietly — it does not break.

## 3. Legal, before any store form

- [ ] Fill the ten `{{PLACEHOLDERS}}` — see `legal/README.md`
- [ ] Decide the controller: you personally, or a company
- [ ] A lawyer reads both documents (health data in Germany)
- [ ] Publish at `gutly.app`, with clean URLs so `/privacy` works without `.html`
- [ ] German Impressum (§5 DDG), a separate page
- [ ] Check `{{SUPABASE_REGION}}` against the dashboard, and the 30-day backup claim

**verified:** `gutly.app/privacy` and `/terms` currently serve an unrelated site.

## 4. Payments

- [ ] RevenueCat: products, entitlement named exactly `premium`, offering marked Current
- [ ] Paste the `goog_…` / `appl_…` keys into `app.json` (**verified empty**)
- [ ] Play Console: create the app, create and **activate** both subscriptions, add a licence tester
- [ ] Build with the `playtest` profile, upload the first AAB **by hand**, install from the Internal testing link

Play Billing refuses a sideloaded APK — the full path is in `REVENUECAT_SETUP.md`.
Until the key is in, the three milestone upsells show "the store cannot be reached".

## 5. Before the first store build, not after

- [ ] `npx eas-cli@latest update:configure`

Channels are embedded at build time: configure updates first, or that build can never
receive an over-the-air fix.

## 6. Store paperwork

- [ ] Play: $25, data-safety form, content rating, screenshots
- [ ] Play: 12 testers for 14 days, if the account was created after Nov 2023
- [ ] Apple: $99/year, App Store Connect record, privacy labels, 6.9" screenshots, sandbox tester
- [ ] **In-app purchases submitted together with the build** — a reviewer who meets a
      paywall that cannot complete a purchase rejects the app

## Known gaps, deliberately

- **Nothing from 6–7 December has been exercised on a device** beyond the app opening and
  the account screen. The three upsell triggers have never been seen firing; Settings →
  Dev tools can fake the states, and "Clear upsell history" lets a trigger repeat.
- **No analytics**, by choice — so there is no way to measure whether the upsells convert.
  Adding any would mean another line in the privacy policy.
- **Accessibility not re-checked** on the screens built this week (consent, account, the
  paywall's plan rows, the error screen) against the WCAG AA standing rule.
- `tsc` noise: `t()` is declared with a required second argument, and `useState({})` leaves
  `profile` typed as `{}`. Both would need typing the whole file, not a fix.
