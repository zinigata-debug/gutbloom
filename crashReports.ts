// crashReports.ts — tells us when the app breaks, without telling us who it broke for.
//
// Why not Sentry: a third-party crash service would be a new processor to name in the
// privacy policy, a new account to run, and a new place health data could end up by
// accident. We already have a backend, so a crash goes in one row there.
//
// What a report contains, and nothing else:
//   - the error message and the React component stack (component names, not their data)
//   - the platform, OS version and app version
//   - the screen the user was on, as a single word like 'home' or 'plan'
//
// What it deliberately does NOT contain: no user id, no email, no device id, no log
// entries, no food names, no symptoms — nothing from the journal, and nothing that
// identifies a person. Reports are anonymous and cannot be joined back to an account.
// That keeps this out of special-category data entirely; the lawful basis is our
// legitimate interest in a working app (GDPR Art. 6(1)(f)).
//
// The table and its insert-only policy are in supabase_crash_reports.sql. Until that
// is installed, every call here fails quietly — a crash reporter that crashes, or that
// blocks the recovery screen, would be worse than none.

import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { supabase } from './supabaseClient';

// Keep the payload small and bounded: a runaway stack must not become a huge request.
const MAX_MESSAGE = 500;
const MAX_STACK = 4000;

const clip = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string' || !v) return null;
  return v.length > max ? v.slice(0, max) : v;
};

export async function reportCrash(error: any, componentStack?: string, screen?: string): Promise<void> {
  try {
    const row = {
      message: clip(error && (error.message || String(error)), MAX_MESSAGE) || 'unknown error',
      stack: clip(componentStack || (error && error.stack), MAX_STACK),
      screen: clip(screen, 40),
      platform: Platform.OS,
      os_version: clip(String(Platform.Version), 40),
      app_version: clip(Constants.expoConfig?.version, 20),
    };
    const { error: err } = await supabase.from('crash_reports').insert(row);
    if (err) console.warn('[gutly] crash report not sent:', err.message);
  } catch (e: any) {
    // Never let reporting a crash cause one.
    console.warn('[gutly] crash report failed:', e && e.message);
  }
}
