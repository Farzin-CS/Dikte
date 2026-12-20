<div align="center">

<img src="Dikte_App/public/assets/icons/icon-192.png" alt="Dikte icon" width="96" height="96">

# Dikte

German and English spelling practice for Persian speakers.

[![License: MIT](https://img.shields.io/github/license/Farzin-CS/Dikte)](LICENSE)

</div>

Dikte reads German or English words aloud one at a time and keeps them hidden, so you write each word from what you hear, the way a teacher gives a spelling test in class. German nouns are read and written with their article (der Tisch). When you check your answer, it marks the mistakes in red, writes the right spelling above them, explains each one in Persian and gives a grade out of 20.

Every word in the lessons has its Persian meaning, and German nouns come with their article, so Dikte also drills word meanings and der, die and das. The interface is in Persian, right to left. It runs in the browser, works offline and keeps all data on your device.

## Features

- **Word dictation.** Each word is read aloud and stays hidden until you check. A missing or wrong article on a German noun counts as a mistake.
- **Red-pen correction.** Wrong words are crossed out with the right spelling above them, and each mistake has a tip in Persian.
- **German spelling rules.** Capitalised nouns, ä ö ü ß, ie and ei, double letters, and a final d that sounds like t. A capital-letter slip, ae for ä or ss for ß costs half a point.
- **English spelling rules.** Silent letters such as know and write, double letters, ie and ei, and the capital I.
- **Special-letter keys.** Buttons for ä ö ü ß and Ä Ö Ü under the answer box, so no German keyboard is needed.
- **Word cards.** See the word and recall its Persian meaning, or see the meaning and write the word. Review follows a Leitner schedule.
- **Article drill.** Practice for der, die and das, colour-coded across the app: der blue, die pink, das green. Your own nouns come first, each noun returns on a Leitner schedule, and after every answer Dikte names the ending rule (sure or usual) or says the noun is an exception.
- **Progress.** Grade chart, practice calendar, daily streak, most frequent mistake types and a review box for misspelled words.
- **Your own words.** Type or paste words one per line, with an optional article and Persian meaning (`der Tisch = میز`). Your words come first in dictation, cards and the article drill. Dikte flags German nouns typed without an article.
- **Lessons included.** 7 German and 5 English lessons in three levels, with 96 words and their Persian meanings.
- **Today screen.** One card shows the next thing to do today (dictation, review, cards, then articles) and how many of today's tasks are done, next to your streak for the week.
- **Liquid Glass interface.** The header, the bottom bar, tabs, menus, dialogs, sliders, switches and notices are [Liquid Glass](https://liquidglass.onemorethink.dev/docs) components. Buttons inside the page are plain CSS in the same shape, because WebGL glass in scrolling content misdrew on some Android phones. On devices without WebGL2 each glass component draws as a plain frosted panel instead.
- **React Bits on Android.** On Android the bottom bar, segmented tabs, list picker, switch, speed slider, page titles, rolling numbers and a soft moving background are [React Bits](https://reactbits.dev) components (Gooey Nav, Rubber Segment, Glide Select, Squish Switch, Wake Slider, Blur Text, Counter, Soft Aurora), with Dock, Dot Grid, Split Text and Elastic Slider as alternatives. iPhone, iPad and computers keep Liquid Glass. Add `?ui=rb` or `?ui=glass` to the address to force a set on one device, and `?ui=auto` to go back. All of it follows reduced motion.
- **Offline and installable.** Fonts and files are stored on the device, and it installs like an app. Light and dark themes, with reduced-motion support.

Built-in lessons play recorded clips of a natural voice, made with [Piper](https://github.com/rhasspy/piper) (German: Thorsten, English: LJSpeech) by `Dikte_App/tools/make_voice.py` and the `Record lesson voice` GitHub Actions job. Your own words can use the same voices, made inside the phone: download the natural voice for a language once (Settings or My words; about 97 MB for the first language, 64 MB for the second) and Dikte runs the Piper model in the browser with ONNX Runtime Web, offline after that. The files are put into the build by `Dikte_App/tools/get-voices.mjs` and are not kept in git. Until the voice is downloaded, Dikte uses the most natural voice the device has and shows how to install a better one. If the device has no voice for that language, Dikte shows the word for 3 seconds instead.

## Usage

1. Choose German (DE) or English (EN) at the top.
2. On **Today**, press the button on the card. It starts the next task for the day.
3. In a dictation, press play, type the word you hear and press **Check**. The X button next to the title leaves the practice.
4. Read the corrections. The word is shown below them with its meaning and article colour.
5. Use the bar at the bottom for **Dictation**, **Cards**, **Articles** and **Progress**. Your own words are added from the Today and Dictation screens.
6. The gear button opens the settings: theme, reading speed, reading the next word by itself, installing the app and clearing the data.

To install it as an app, use **Install** in the settings or the install icon in the address bar in Chrome or Edge, or **Share > Add to Home Screen** in Safari on iPhone and iPad.

## Run it locally

Dikte is a React app built with Vite and Tailwind CSS 4. It needs Node.js 20.19 or newer.

```bash
git clone https://github.com/Farzin-CS/Dikte.git
cd Dikte/Dikte_App
npm install
npm run dev
```

Open the address that Vite prints. `npm run build` writes the site to `Dikte_App/dist`, and `npm run preview` serves that build.

## Tests

The checking engine and the lessons have tests that run on Node.js:

```bash
cd Dikte_App
npm test
```

## Deploy

On Netlify, the `netlify.toml` at the repository root builds `Dikte_App` with `npm ci && npm run build` and publishes `Dikte_App/dist`. Any static host works the same way: build, then upload `dist`.

## Project layout

| Path | Contents |
|---|---|
| `Dikte_App/index.html` | The page Vite builds from |
| `Dikte_App/src/app/` | `App.tsx` (header, bottom bar, settings), `state.ts`, `ui.tsx`, `confirm.tsx` and `screens/` (Today, Dictation, Cards, Articles, My words, Progress) |
| `Dikte_App/src/lib/` | `check.js` (marking engine), `lessons.js`, `store.js` (local storage, Leitner boxes, streak), `speech.js`, `neural.js` and `neural.worker.js` (in-phone voice), `voicekey.js` |
| `Dikte_App/src/components/liquid-glass/` | Liquid Glass components, copied unchanged with their license |
| `Dikte_App/src/components/react-bits/` | React Bits components for Android, copied with inline icons; `src/app/kit.tsx` picks the set per device |
| `Dikte_App/src/styles.css` | Colours, fonts and the notebook styles |
| `Dikte_App/public/` | Fonts, icons, `manifest.json` and `sw.js` (service worker for offline use) |
| `Dikte_App/tests/` | Node tests |
| `Dikte_App/DESIGN.md` | Colours, fonts, motion and the "never do" list |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work on a `feature/...` or `fix/...` branch and open a pull request.

## License

MIT. See [LICENSE](LICENSE). Font licenses are in `Dikte_App/public/assets/fonts/`. Liquid Glass is by Bilal Gürsen under the MIT license, in `Dikte_App/src/components/liquid-glass/LICENSE`. The React Bits components in `Dikte_App/src/components/react-bits/` are by David Haz under MIT with the Commons Clause, which does not allow selling them. Motion, which they use, is MIT; GSAP, used only by Split Text, is free under its own standard license. React and React DOM are MIT, and UI SDK (`@ui-sdk/react`, `@ui-sdk/core`), which the glass components are built on, is Apache-2.0. ONNX Runtime Web is MIT and the Piper phonemizer build (`@diffusionstudio/piper-wasm`) is MIT, with espeak-ng data under GPL-3.0. The lesson clips in `Dikte_App/public/audio/` and the in-phone voices come from Piper voices trained on the Thorsten-Voice dataset (CC0) and the LJ Speech dataset (public domain).
