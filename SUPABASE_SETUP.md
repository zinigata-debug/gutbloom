# Supabase: everything that has to be done in the dashboard

The app talks to project ref **`fgpwifrdyhdigrqagnks`** — that string appears in the
dashboard URL, so check it before changing anything. Four of the items below are the
difference between an account system that works and one that silently does nothing.

## 1. SQL to run, once each

SQL Editor → New query → paste the whole file → Run. Each file ends with a self-check
whose columns must all say `true`. Click in the editor with nothing selected before
running, or the editor runs only the selection.

| File | What it is for | Without it |
|---|---|---|
| `supabase_schema.sql` | the `records` table that holds synced journals | no sync at all |
| `supabase_email_check.sql` | `email_has_account()` for the email-first sign-in | the account screen asks for a password without knowing which case it is |
| `supabase_crash_reports.sql` | anonymous crash reports | you never hear about crashes |

As of the last check, `email_has_account` was **not** installed — calling it from
outside returned a 404.

## 2. Custom SMTP — the one that blocks everything

Authentication → Emails → SMTP Settings.

Supabase's built-in sender only delivers to your own team addresses, a couple of
messages an hour. **Until custom SMTP is configured, no real user can create an
account**, because the confirmation mail never arrives. It also unlocks the email
template editor, which is otherwise read-only.

Recommended: **Resend** on its free tier. Sending to arbitrary addresses needs a
**verified domain** (DNS records) — without one you can only mail yourself.

## 3. While SMTP is still missing: let signups through

Authentication → Providers → Email → turn **off "Confirm email"**.

New accounts then work immediately with no mail at all, which is what makes testing
possible today. Turn it back on once SMTP works — confirmation is worth having.

## 4. Redirect URLs, or password reset cannot finish

Authentication → URL Configuration → Redirect URLs. Add:

```
gutly://*
exp://*
```

The reset mail's link has to come back **into the app**. `gutly://` is the installed
app's scheme (`scheme` in `app.json`); `exp://` covers Expo Go while developing.
Supabase refuses any redirect that is not on this list, so without these two the link
opens a web page and the password can never be changed from the phone.

## 5. Where to look when something does not work

- **Authentication → Users** — did the signup actually create a row? Is "Confirmed at"
  empty? A row from an earlier test explains a signup that seems to do nothing: Supabase
  deliberately does not reveal that an address is already registered.
- **Logs → Auth** — the real send attempt and its error, including rate limits.
- **Table Editor → crash_reports** — what has been breaking, newest first.

## Region and the privacy policy

The legal pages have a `{{SUPABASE_REGION}}` placeholder and a transfer clause that
depends on it. Settings → General shows the region. If it is outside the EU, the policy
needs the Standard Contractual Clauses or the EU–US Data Privacy Framework named; if it
is inside, that sentence becomes "no transfer outside the EU takes place".

The policy also claims backups are overwritten within 30 days. Confirm that against the
project's actual backup retention before publishing it as a promise.
