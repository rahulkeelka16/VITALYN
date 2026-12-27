# VITALYN

Website prototype for VITALYN by Vitanova Technologies: a rule-based symptom check in English, Hindi, Marathi and Spanish.

**Prototype only.** The medical rules, advice and translations have not been reviewed by a doctor or native-speaker reviewer. Get both reviewed before real users rely on it.

## Run
Open `index.html` in a browser. There is no build step and no server.

## Publish with GitHub Pages
Repository **Settings → Pages → Deploy from a branch → main / (root)**.

## Files
| File | Contents |
|---|---|
| `symptoms.js` | more symptoms, with care advice shared by type |
| `hinglish.js` | rewrites Hinglish into simple English |
| `spell.js` | fixes small typing mistakes and suggests close matches |
| `learn.js` | remembers what people say their words meant (shared after 3 people agree) |
| `decode.js` | reads a typed description: symptoms, medical terms, start time, denied symptoms |
| `data.js` | symptoms, search words, conditions, warning words |
| `care.js` | home care, causes and warning signs per symptom |
| `engine.js` | fuzzy search and criteria-match ranking |
| `i18n.js` | interface text in four languages |
| `index.html` | home page |
| `check.html` | symptom check page |
| `about.html` | pillars and team |
| `app.js`, `styles.css` | behaviour and design |

## How ranking works
The person describes the problem in their own words. Fixed rules turn it into medical terms and show care advice; anything not covered is shown as not understood, with a MedlinePlus search link. No AI is used. Emergency warning words replace the answer with an emergency notice.

## Sources
Some conditions were checked against MedlinePlus (US National Library of Medicine), and results link to it. The text is our own summary and has not been reviewed by a doctor. Symptom words for Bengali, Tamil, Telugu and Gujarati are basic and untested by native speakers.

## Login (Firebase)
Login stays off until `firebase-config.js` is filled in.
1. Create a project at console.firebase.google.com and add a Web app.
2. Authentication → enable Google and Email/Password. Add your site's domain (e.g. `rahulkeelka16.github.io`) under authorised domains.
3. Firestore Database → create in `asia-south1` (Mumbai), production mode.
4. Rules → paste `firestore.rules` and publish.
5. Paste the web app settings into `firebase-config.js`.

Before real users: publish a privacy policy with a contact address, and get legal advice on health data.
