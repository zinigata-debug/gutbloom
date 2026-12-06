# The legal pages

Ten static HTML pages — a privacy policy and terms of service in the app's five
languages. No JavaScript, no external files: each page stands on its own.

```
legal/
  privacy.html      terms.html       ← English, the reviewed original
  de/privacy.html   de/terms.html
  es/privacy.html   es/terms.html
  fr/privacy.html   fr/terms.html
  it/privacy.html   it/terms.html
```

Every page carries a language switcher at the top, so a reader can change language
without going back to the app.

## Before publishing: fill in the placeholders

Each page contains `{{PLACEHOLDERS}}` that must be replaced. They are identical in
all ten files, so one search-and-replace across the folder does the job.

| Placeholder | What goes there |
|---|---|
| `{{CONTROLLER_NAME}}` | You personally, or your company — the legal entity responsible |
| `{{STREET_ADDRESS}}` | Street and number |
| `{{POSTCODE_CITY}}` | Postcode and city |
| `{{COUNTRY}}` | Country |
| `{{CONTACT_EMAIL}}` | A mailbox you actually read — it is the address for data requests |
| `{{COMPANY_REGISTRY_LINE}}` | Register court and number, VAT ID, managing director — or delete the line if you are not a company |
| `{{GOVERNING_LAW}}` | e.g. `German` / `deutsches` / `alemán` / `allemand` / `tedesco` (the sentence is built around an adjective in each language) |
| `{{SUPABASE_REGION}}` | Where the Supabase project actually runs — check the dashboard, do not guess |
| `{{TRANSFER_CLAUSE}}` | If the region is in the EU: "No transfer outside the EU takes place." If it is outside: the sentence naming your transfer mechanism (EU Standard Contractual Clauses, or the EU–US Data Privacy Framework) |
| `{{SUPERVISORY_AUTHORITY}}` | Your state's data protection authority — for Frankfurt, *Der Hessische Beauftragte für Datenschutz und Informationsfreiheit* |

A quick way to do it, from this folder:

```bash
grep -rl '{{CONTROLLER_NAME}}' . | xargs sed -i '' 's/{{CONTROLLER_NAME}}/Your Name/g'
```

Then check nothing is left:

```bash
grep -ro '{{[A-Z_]*}}' . | sort -u
```

## Publishing

Upload the folder's contents to the root of `gutly.app`, keeping the structure, so
the pages end up at:

- `gutly.app/privacy` and `gutly.app/terms`
- `gutly.app/de/privacy`, `gutly.app/de/terms`, and the same for `es`, `fr`, `it`

The app links to those paths **without** the `.html` ending (`legalUrl()` in
`App.tsx` builds them). Most static hosts do that mapping for you — Netlify and
Vercel call it "clean URLs", Firebase Hosting `cleanUrls: true`. If yours does not,
either turn it on or add a rewrite from `/privacy` to `/privacy.html`.

`gutly.app` currently serves an unrelated site, so that has to be sorted out first.

## Two things these pages assume, which the app does not do yet

1. **An explicit consent step.** The privacy policy says health data is processed on
   the basis of explicit consent (GDPR Art. 9(2)(a)). Onboarding currently just asks
   the health questions, so that consent moment still needs building, with a record
   of what was agreed and when.
2. **A German Impressum.** §5 DDG requires one for a German provider; it is a
   separate page from these two.

## Not legal advice

These were drafted from what the code actually does, which is the part that usually
goes wrong in a privacy policy. They are a starting point for a lawyer to review —
health data in Germany is not a good place to rely on a draft.
