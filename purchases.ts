// purchases.ts — Gutly's single connection to RevenueCat (real in-app subscriptions).
//
// Why this file exists:
//   The App Store and Play Store are the only legal way to charge for Premium inside
//   the app. RevenueCat sits in front of both: it tells us whether this user owns the
//   "premium" entitlement, and it hands us the real, store-localized prices to show
//   on the paywall (Apple requires the price shown to be the store's own price).
//
// Two things must be true before anything can be bought:
//   1) The app runs in a REAL build (EAS build / TestFlight / store). Expo Go cannot
//      load RevenueCat, because it is native code that Expo Go does not contain.
//   2) The RevenueCat public SDK keys are filled in under `extra.revenueCat` in app.json.
//
// If either is missing, every function here reports "store unavailable" and the paywall
// shows that message instead of a buy button. Premium is never granted for free.
// One-time setup instructions live in REVENUECAT_SETUP.md.

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Must match the entitlement identifier in RevenueCat → Entitlements.
export const PREMIUM_ENTITLEMENT = 'premium';

// Expo Go ('storeClient') only contains the native modules Expo ships with it.
const IN_EXPO_GO = Constants.executionEnvironment === 'storeClient';

const rcKeys: any = (Constants.expoConfig?.extra as any)?.revenueCat || {};
const API_KEY: string | null =
  Platform.OS === 'ios' ? rcKeys.ios || null :
  Platform.OS === 'android' ? rcKeys.android || null : null;

// The SDK is loaded lazily, inside try/catch: importing it at the top of the file
// would crash the whole app in Expo Go, where the native side does not exist.
let Purchases: any = null;
let loadFailed = false;
function sdk(): any {
  if (Purchases || loadFailed) return Purchases;
  if (IN_EXPO_GO || Platform.OS === 'web') { loadFailed = true; return null; }
  try {
    Purchases = require('react-native-purchases').default;
  } catch (e: any) {
    console.warn('[gutly] RevenueCat native module unavailable:', e?.message);
    loadFailed = true;
  }
  return Purchases;
}

/** Why buying is impossible right now, or null when the store is usable. */
export function storeUnavailableReason(): 'expo_go' | 'no_key' | 'platform' | null {
  if (Platform.OS === 'web') return 'platform';
  if (IN_EXPO_GO) return 'expo_go';
  if (!API_KEY) return 'no_key';
  if (!sdk()) return 'platform';
  return null;
}

export function isStoreAvailable(): boolean {
  return storeUnavailableReason() === null;
}

/** True when this customer owns the Premium entitlement. Never throws. */
export function hasPremium(info: any): boolean {
  try {
    return !!info?.entitlements?.active?.[PREMIUM_ENTITLEMENT];
  } catch {
    return false;
  }
}

let configured = false;

/**
 * Start the SDK once per app launch. `appUserId` ties purchases to the Supabase
 * account when signed in, so Premium follows the account to a new phone; passing
 * null keeps RevenueCat's own anonymous id (purchase still restores from the store).
 * Returns the customer info, or null when the store is unavailable.
 */
export async function configureStore(appUserId: string | null): Promise<any | null> {
  if (!isStoreAvailable()) return null;
  const P = sdk();
  try {
    if (!configured) {
      P.configure({ apiKey: API_KEY as string, appUserID: appUserId || null });
      configured = true;
    } else if (appUserId) {
      await P.logIn(appUserId);
    }
    return await P.getCustomerInfo();
  } catch (e: any) {
    console.warn('[gutly] RevenueCat configure failed:', e?.message);
    return null;
  }
}

/** Back to an anonymous id (called after Supabase sign-out). */
export async function forgetUser(): Promise<any | null> {
  if (!configured || !isStoreAvailable()) return null;
  try {
    return await sdk().logOut();
  } catch (e: any) {
    console.warn('[gutly] RevenueCat logOut failed:', e?.message);
    return null;
  }
}

/** Ask the store again whether Premium is active (e.g. on app foreground). */
export async function refreshCustomerInfo(): Promise<any | null> {
  if (!configured || !isStoreAvailable()) return null;
  try {
    return await sdk().getCustomerInfo();
  } catch (e: any) {
    console.warn('[gutly] RevenueCat getCustomerInfo failed:', e?.message);
    return null;
  }
}

/** Subscribe to entitlement changes (renewals, expiry, purchases on another device). */
export function onCustomerInfo(listener: (info: any) => void): () => void {
  if (!configured || !isStoreAvailable()) return () => {};
  const P = sdk();
  try {
    P.addCustomerInfoUpdateListener(listener);
    return () => { try { P.removeCustomerInfoUpdateListener(listener); } catch {} };
  } catch {
    return () => {};
  }
}

export type PremiumPlans = {
  annual: any | null;
  monthly: any | null;
};

/**
 * The current offering's annual and monthly packages, with the store's own prices.
 * Returns null when the store is unavailable or the offering is not set up yet.
 */
export async function getPremiumPlans(): Promise<PremiumPlans | null> {
  if (!isStoreAvailable()) return null;
  try {
    if (!configured) await configureStore(null);
    const offerings = await sdk().getOfferings();
    const current = offerings?.current;
    if (!current) return null;
    const annual = current.annual || current.availablePackages?.find((p: any) => p.packageType === 'ANNUAL') || null;
    const monthly = current.monthly || current.availablePackages?.find((p: any) => p.packageType === 'MONTHLY') || null;
    if (!annual && !monthly) return null;
    return { annual, monthly };
  } catch (e: any) {
    console.warn('[gutly] RevenueCat getOfferings failed:', e?.message);
    return null;
  }
}

export type PurchaseOutcome = {
  ok: boolean;          // the purchase went through
  cancelled: boolean;   // the user backed out — show nothing, this is not an error
  premium: boolean;     // Premium is active now
  info: any | null;
};

/** Run the store's own purchase sheet for one package. */
export async function buyPlan(pkg: any): Promise<PurchaseOutcome> {
  if (!isStoreAvailable()) return { ok: false, cancelled: false, premium: false, info: null };
  try {
    const { customerInfo } = await sdk().purchasePackage(pkg);
    return { ok: true, cancelled: false, premium: hasPremium(customerInfo), info: customerInfo };
  } catch (e: any) {
    // A cancelled purchase is a normal outcome, not a failure to report.
    const cancelled = e?.userCancelled === true || e?.userInfo?.readableErrorCode === 'PurchaseCancelledError';
    if (!cancelled) console.warn('[gutly] purchase failed:', e?.message);
    return { ok: false, cancelled, premium: false, info: null };
  }
}

/**
 * Re-apply a subscription this Apple/Google account already paid for — required by
 * Apple for every app that sells a subscription.
 */
export async function restorePremium(): Promise<{ ok: boolean; premium: boolean; info: any | null }> {
  if (!isStoreAvailable()) return { ok: false, premium: false, info: null };
  try {
    if (!configured) await configureStore(null);
    const info = await sdk().restorePurchases();
    return { ok: true, premium: hasPremium(info), info };
  } catch (e: any) {
    console.warn('[gutly] restore failed:', e?.message);
    return { ok: false, premium: false, info: null };
  }
}

/** The store's own subscription-management page, for a "Manage subscription" link. */
export function managementURL(info: any): string | null {
  return info?.managementURL || null;
}
