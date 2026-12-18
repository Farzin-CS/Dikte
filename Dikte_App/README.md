# Dikte app folder

The full guide is in the [main README](../README.md). The design rules are in [DESIGN.md](DESIGN.md).

## Files

| File | What it does |
|---|---|
| `index.html` | The page Vite builds from: Persian, right to left, and the theme set before the app loads |
| `src/main.tsx` | Starts React and registers the service worker |
| `src/app/App.tsx` | Header (streak, DE/EN tabs, settings dialog), the glass bottom bar, notices |
| `src/app/state.ts` | App state, routes, language switch, streak milestones |
| `src/app/ui.tsx` | Shared pieces: Persian digits, icons, the listen button, the ä ö ü ß keys, red-pen corrections |
| `src/app/confirm.tsx` | The glass "are you sure?" dialog |
| `src/app/screens/` | `Home` (Today), `Dictation`, `Cards`, `Articles`, `Write` (my own text), `History` (progress report) |
| `src/lib/check.js` | Checking engine for German and English: word-by-word comparison, articles, capital letters, ä ö ü ß, kinds of mistake, Persian tips, grade out of 20, article ending rules |
| `src/lib/lessons.js` | The ready German and English lessons, with each word's Persian meaning, German article and plural |
| `src/lib/store.js` | Saving on the device: report, streak, mistakes, review box, cards, articles, your own texts. Brings over days and history from Dikte 2 |
| `src/lib/speech.js` | Reading aloud with the device's German or English voice |
| `src/components/liquid-glass/` | Liquid Glass components, copied unchanged with their license |
| `src/styles.css` | Tailwind setup, colour tokens and the notebook styles |
| `public/sw.js` | Offline support. Raise `VERSION` with each release |
| `tests/check.test.mjs` | Tests for the checking engine and the lessons (`npm test`) |

## Commands

```bash
npm install
npm run dev       # local server with reload
npm run build     # site in dist/
npm run preview   # serve dist/
npm test
```
