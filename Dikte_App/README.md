# Dikte app folder

The full guide is in the [main README](../README.md). The design rules are in [DESIGN.md](DESIGN.md).

## Files

| File | What it does |
|---|---|
| `index.html` | All screens: Today, Dictation, Cards, Articles, My own text, Progress report |
| `assets/js/check.js` | Checking engine for German and English: word-by-word comparison, articles, capital letters, ä ö ü ß, kinds of mistake, Persian tips, grade out of 20, article ending rules |
| `assets/js/lessons.js` | The ready German and English lessons, with each word's Persian meaning, German article and plural |
| `assets/js/store.js` | Saving on the device: report, streak, mistakes, review box, cards, articles, your own texts. Brings over days and history from Dikte 2 |
| `assets/js/speech.js` | Reading aloud with the device's German or English voice |
| `assets/js/app.js` | Screens, the dictation flow, word cards and the article drill |
| `assets/css/app.css` | All styles |
| `glass/mount.tsx` | Puts Liquid Glass under the main buttons (tinted), the language switch and the bottom bar (clear, frosted) |
| `glass/liquid-glass/` | Liquid Glass library files, copied unchanged with their license |
| `assets/vendor/glass.js` | Built from `glass/` with `npm run build:glass`; `app.js` loads it only when the browser has WebGL2 |
| `sw.js` | Offline support. Raise `VERSION` whenever the files change |
| `tests/check.test.mjs` | Tests for the checking engine and the lessons (`npm test`) |

## Run

```bash
npx serve .
```
