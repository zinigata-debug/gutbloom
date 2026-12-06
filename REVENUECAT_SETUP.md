# Premium purchases — one-time setup

The app is now wired for real subscriptions through [RevenueCat](https://app.revenuecat.com).
Until the steps below are done, the paywall honestly says the store cannot be reached and
**nobody can buy or be given Premium**. That is deliberate: the app will never hand out
Premium for free again.

The code side is finished. What is left is account and store configuration — these are
things only you can do, because they need your Apple and Google developer accounts.

---

## 1. Create the products in the stores

Both stores want the subscription to exist on their side first.

**App Store Connect** → your app → *Subscriptions* → create a group (e.g. `Premium`), then
two subscriptions in it:

| What | Product ID | Duration | Price |
|---|---|---|---|
| Annual | `gutbloom_premium_annual` | 1 year | €69.00 |
| Monthly | `gutbloom_premium_monthly` | 1 month | €8.99 |

Fill in a display name, a description and a localized price for every territory you sell in,
and attach a review screenshot — Apple rejects subscriptions with incomplete metadata.

**Google Play Console** → your app → *Monetize → Subscriptions* → create the same two with
the same product IDs and base plans (P1Y and P1M).

> The prices above are the ones the old paywall had hardcoded. You can pick anything —
> whatever you set in the stores is exactly what the paywall will display, in the user's own
> currency. The app no longer contains a price.

## 2. Set up RevenueCat

1. Create a free RevenueCat account and a project called GutBloom.
2. Add two apps to it: iOS (bundle id `com.gutly.app`) and Android (package `com.gutly.app`).
   - iOS needs an App Store Connect shared secret (App Store Connect → *Users and Access →
     Integrations → In-App Purchase*).
   - Android needs a Google Play service-account JSON with billing permission.
3. *Products* → import the four products (two per platform).
4. **Entitlements** → create one entitlement with the identifier **`premium`** and attach all
   four products to it. The identifier must be exactly `premium` — the app checks that name.
5. **Offerings** → create an offering, mark it **Current**, and add two packages:
   - the **Annual** package → the annual products
   - the **Monthly** package → the monthly products

   The app reads the *current* offering and shows whatever is in it. Change the plans or
   prices there and the paywall follows, with no app update.

## 3. Put the two public keys into the app

RevenueCat → *API keys* → copy the **public SDK key** for each platform (they start with
`appl_` and `goog_`), then fill them into `app.json`:

```json
"extra": {
  "revenueCat": {
    "ios": "appl_xxxxxxxxxxxxxxxxxxxxxxxx",
    "android": "goog_xxxxxxxxxxxxxxxxxxxxxxxx"
  }
}
```

These are public client keys — safe to keep in the repo. Never put a RevenueCat *secret*
key in the app.

## 4. Build the app (Expo Go cannot buy anything)

RevenueCat is native code, so it does not exist in Expo Go. In Expo Go the paywall will
keep saying *"Purchases only work in an installed build of the app"* — that is expected,
not a bug.

To test a real purchase:

```bash
cd ~/Documents/GitHub/gutly && npx eas-cli@latest build --profile preview --platform ios
```

Install that build, then buy with a **sandbox tester** account (App Store Connect → *Users
and Access → Sandbox Testers*), or a **licence tester** on Android (Play Console → *Setup →
License testing*). Sandbox purchases are free and renew every few minutes, so you can watch
a renewal and an expiry happen.

While testing in Expo Go, the Premium toggle in Settings → *Dev tools* still flips the
features on. That toggle only exists in development builds (`__DEV__`), so it cannot ship.

## 5. Before you submit

- [ ] `https://gutly.app/terms` and `https://gutly.app/privacy` serve real pages. They
      currently serve an unrelated site, and the paywall links to both — Apple checks this.
- [ ] The subscription prices in the stores match what you want to charge.
- [ ] A sandbox purchase, a restore, and a cancellation have each been tried on a real build.
- [ ] App Store Connect → the app's *In-App Purchases* are submitted **together with** the
      build, otherwise the reviewer sees a paywall that cannot complete a purchase.

---

## How it works in the code, briefly

- `purchases.ts` is the only file that talks to RevenueCat. Everything is wrapped in
  try/catch and reports "store unavailable" instead of throwing, so a missing key, a missing
  native module (Expo Go) or an offline phone can never crash the app or unlock Premium.
- `isPremium` in `App.tsx` mirrors the RevenueCat `premium` entitlement. The value saved in
  AsyncStorage is only a cache so a paying user keeps their features offline; the store is
  asked again at launch and every time the app comes back to the foreground.
- Signing in to a GutBloom account calls `Purchases.logIn` with the Supabase user id, so a
  subscription follows the account to a new phone. Signing out returns to an anonymous id.
- The paywall shows the store's own localized prices, a **Restore purchase** button, the
  renewal disclosure, and links to the terms and privacy policy — all four required by
  Apple. Settings has *Restore purchase* and, for subscribers, *Manage subscription*.

---

# Getting a build that can actually take a payment

Expo Go cannot buy anything, and — the part that wastes an afternoon if nobody tells
you — **Google Play Billing refuses to work in a sideloaded APK**. Install an APK by
hand and the paywall will say no products were found, which looks exactly like a bug
in the app. The build has to reach the phone through Play.

The `playtest` profile in `eas.json` exists for this: it produces an **app bundle**
signed as a store build, which Play's Internal testing track will accept.

## Android, end to end

The CLI is installed globally (`eas-cli` 28.2.0, in `~/.npm-global/bin`), but this
Mac's login shell is bash while the line that puts that folder on the PATH lives in
`~/.zshrc`, which bash never reads — so a bare `eas` is not found. The commands below
use `npx`, which always works. To type `eas` instead, add this line to
`~/.bash_profile` yourself:

```bash
export PATH="$HOME/.npm-global/bin:$PATH"
```


```bash
cd ~/Documents/GitHub/gutly && npx eas-cli@latest login
```

```bash
cd ~/Documents/GitHub/gutly && npx eas-cli@latest build --profile playtest --platform android
```

Then, in Play Console, once per app:

1. Create the app (package name `com.gutly.app`).
2. **Upload the first AAB by hand** — Release → Testing → Internal testing → Create
   new release. EAS can submit later releases, but a brand-new app with no release
   yet usually rejects an automated upload.
3. Monetize → Subscriptions → create `gutbloom_premium_annual` and
   `gutbloom_premium_monthly` with their base plans, and **activate** them. Inactive
   products are invisible to the app.
4. Setup → License testing → add your Google account. Test purchases are then free
   and renew every few minutes, so a renewal and an expiry can both be watched.
5. Install the app from the Internal testing opt-in link, on the phone signed in with
   that account. Not by sideloading.

Later releases can go up with:

```bash
cd ~/Documents/GitHub/gutly && npx eas-cli@latest submit --profile playtest --platform android
```

## Version numbers

`app.json` now carries `ios.buildNumber` and `android.versionCode`, both starting at
1, because `autoIncrement` with `appVersionSource: "local"` counts from what is in the
file. EAS bumps them and commits nothing — the new value lands in `app.json`, so push
it or the next build starts from the old number.

## iOS, when you get to it

Needs the Apple Developer Program, an App Store Connect record, both subscriptions in
*Ready to Submit*, a sandbox tester under Users and Access, and the `appl_` key in
`app.json`. Then `npx eas-cli@latest build --profile playtest --platform ios` and TestFlight.

**At submission, in-app purchases must be submitted together with the build.** A
reviewer who finds a paywall that cannot complete a purchase rejects the app.
