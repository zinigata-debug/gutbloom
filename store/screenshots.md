# Screenshots: what to capture, in what order

Drafted 8 December 2026. I cannot take these — they need the app on a device — so this
is the shot list: which screen, how to put the app in that state, and the caption to
lay over it.

**Order matters more than quality.** Play shows the first two or three in search
results without anyone scrolling, so those three have to carry the whole pitch. They
are ordered here to say *outcome → effort → insight*, not to tour the feature list.

## Technical

| | |
|---|---|
| Phone screenshots | 2–8, PNG or JPEG, portrait 9:16 — **1080 × 1920** is the safe choice |
| Feature graphic | **1024 × 500**, mandatory, no transparency |
| App icon | 512 × 512 (you already have `assets/icon.png` at 1024) |
| Apple, later | 6.9" (1320 × 2868); 3–10 shots |

Play has no caption field: **the text has to be part of the image.** Keep it to one
short line in the top fifth, over a band of the app's sage (`#e7f3df`), with the screen
below it. Upload a separate set per language — Play localizes screenshots, and a German
user seeing English captions is the fastest way to look unfinished.

## Before you start

- **Use the dev tools to seed states** (Settings → Dev tools, `__DEV__` only). They
  exist for exactly this, and they beat spending three weeks generating real data.
- **Turn Premium on** (Dev tools → Toggle Premium) so the reintroduction and recipe
  screens are not locked.
- **Same phone, same time of day** for all eight, so the status bar matches.
- **Never** capture: the Dev tools block, the paywall (it currently says the store
  cannot be reached), the Terms/Privacy rows (they open the wrong site), or anything
  with your own real symptom data in it.

## The eight shots

| # | Screen | How to get the state | Caption key |
|---|---|---|---|
| 1 | Plan → reintroduction results, with verdicts | Dev tools → **✨ Thriving colony (max level)** | `safe_list` |
| 2 | Home → journal with a few days of entries | Dev tools → **A week in** | `log_fast` |
| 3 | Patterns (tap "See all patterns" on Home) | same seed as 1 — max has patterns | `patterns` |
| 4 | A food's detail sheet, S/M/L portions visible | Foods tab → tap any food with portion tiers (e.g. onion, apple) | `portions` |
| 5 | Recipes tab, list scrolled to show variety | Premium on | `recipes` |
| 6 | GutGuide, a question open | Guide tab → tap a question | `answers` |
| 7 | Export → the doctor summary preview | Settings → Export for your doctor (Premium on) | `doctor` |
| 8 | The consent screen | A fresh install shows it first; or Dev tools → **First run** then Start over | `privacy` |

Shot 8 is doing real work: an app that records bowel symptoms has to answer "where does
this go?" before anyone installs it, and that screen answers it better than a sentence
in the description can.

## Captions

One line each, short enough to read at thumbnail size.

### 1 — `safe_list`
- **en** Your own list of safe foods
- **de** Deine persönliche Liste verträglicher Lebensmittel
- **es** Tu propia lista de alimentos seguros
- **fr** Ta propre liste d'aliments sûrs
- **it** Il tuo elenco di alimenti sicuri

### 2 — `log_fast`
- **en** A meal or a symptom in seconds
- **de** Mahlzeit oder Symptom in Sekunden
- **es** Una comida o un síntoma en segundos
- **fr** Un repas ou un symptôme en quelques secondes
- **it** Un pasto o un sintomo in pochi secondi

### 3 — `patterns`
- **en** It spots what keeps coming back
- **de** Es erkennt, was immer wiederkehrt
- **es** Detecta lo que se repite
- **fr** Elle repère ce qui revient sans cesse
- **it** Nota ciò che torna sempre

### 4 — `portions`
- **en** 314 foods, rated by portion
- **de** 314 Lebensmittel, nach Portion bewertet
- **es** 314 alimentos, valorados por porción
- **fr** 314 aliments, évalués par portion
- **it** 314 alimenti, valutati per porzione

### 5 — `recipes`
- **en** 50 recipes for the strict weeks
- **de** 50 Rezepte für die strengen Wochen
- **es** 50 recetas para las semanas estrictas
- **fr** 50 recettes pour les semaines strictes
- **it** 50 ricette per le settimane rigide

### 6 — `answers`
- **en** 50 straight answers, no forum
- **de** 50 klare Antworten, kein Forum
- **es** 50 respuestas claras, sin foros
- **fr** 50 réponses claires, sans forum
- **it** 50 risposte chiare, senza forum

### 7 — `doctor`
- **en** A PDF for your appointment
- **de** Ein PDF für den Arzttermin
- **es** Un PDF para tu consulta
- **fr** Un PDF pour ton rendez-vous
- **it** Un PDF per la visita

### 8 — `privacy`
- **en** Nothing leaves your phone
- **de** Nichts verlässt dein Handy
- **es** Nada sale de tu teléfono
- **fr** Rien ne quitte ton téléphone
- **it** Nulla lascia il tuo telefono

## Feature graphic (1024 × 500)

Mandatory, and it appears above everything else on the store page. Keep it plain:

- Background: the app's sage gradient (`#e7f3df` → `#d9efd0`)
- Flora, large, on the right third — she is the only thing in the app nobody else has
- Left two thirds: **GutBloom** in the app's display weight, and under it the short
  description for that language (it already fits in 80 characters)
- No screenshots inside it, no device frames, no badges. Play crops this differently
  across surfaces, so nothing important goes near the edges.

`assets/gutbloom-screens.svg` and the Flora source in `App.tsx` are where the art is.

## One honest caveat

These eight assume Premium is on and the data is seeded. That is normal practice and
not deceptive — every screen shown is a real screen with real behaviour. But the
reintroduction results in shot 1 are the Premium payoff, so the listing has to be clear
that reintroduction is paid, which `store/listing.md` says in its Free and Premium
section. Showing a paid screen while implying it is free is the kind of thing that
earns refund requests and one-star reviews.
