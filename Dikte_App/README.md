# Dikte app folder

The full guide is in the [main README](../README.md). The design rules are in [DESIGN.md](DESIGN.md).

## Files

| File | What it does |
|---|---|
| `index.html` | All screens: Today, Dictation, My letters, Write, Progress report |
| `assets/js/check.js` | Checking engine: word-by-word comparison, sound-alike letters, half-space, grade out of 20 |
| `assets/js/lessons.js` | The ready lessons, in three levels |
| `assets/js/store.js` | Saving on the device: report, streak, review box, your own texts |
| `assets/js/speech.js` | Reading sentences aloud with the device's Persian voice |
| `assets/js/app.js` | Screens and the practice flow |
| `assets/css/app.css` | All styles |
| `sw.js` | Offline support. Raise `VERSION` whenever the files change |
| `tests/check.test.mjs` | Tests for the checking engine (`npm test`) |

## Run

```bash
npx serve .
```
