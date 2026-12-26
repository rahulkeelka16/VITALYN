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
| `data.js` | symptoms, search words, conditions, warning words |
| `care.js` | home care, causes and warning signs per symptom |
| `engine.js` | fuzzy search and criteria-match ranking |
| `i18n.js` | interface text in four languages |
| `index.html` | home page |
| `check.html` | symptom check page |
| `about.html` | pillars and team |
| `app.js`, `styles.css` | behaviour and design |

## How ranking works
Each condition lists symptoms, a typical duration and typical causes. Match % = criteria matched ÷ total criteria. It is not a probability. Warning signs replace the ranking with an emergency notice.

## Sources
Some conditions were checked against MedlinePlus (US National Library of Medicine), and results link to it. The text is our own summary and has not been reviewed by a doctor. Symptom words for Bengali, Tamil, Telugu and Gujarati are basic and untested by native speakers.
