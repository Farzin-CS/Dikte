<div align="center">

<img src="Dikte_App/assets/icons/icon-192.png" alt="Dikte icon" width="96" height="96">

# Dikte

German and English spelling practice for Persian speakers.

[![License: MIT](https://img.shields.io/github/license/Farzin-CS/Dikte)](LICENSE)

</div>

Dikte reads a German or English sentence aloud and keeps the text hidden, so you write it from what you hear, the way a teacher gives dictation in class. When you check your answer, it marks the mistakes in red, writes the right spelling above them, explains each one in Persian and gives a grade out of 20.

Every word in the lessons has its Persian meaning, and German nouns come with their article, so Dikte also drills word meanings and der, die and das. The interface is in Persian, right to left. It runs in the browser, works offline and keeps all data on your device.

## Features

- **Dictation.** The sentence is read aloud and stays hidden until you check.
- **Red-pen correction.** Wrong words are crossed out with the right spelling above them, and each mistake has a tip in Persian.
- **German spelling rules.** Capitalised nouns, ä ö ü ß, ie and ei, double letters, and a final d that sounds like t. A capital-letter slip, ae for ä or ss for ß costs half a point.
- **English spelling rules.** Silent letters such as know and write, double letters, ie and ei, and the capital I.
- **Special-letter keys.** Buttons for ä ö ü ß under the answer box, so no German keyboard is needed.
- **Word cards.** See the word and recall its Persian meaning, or see the meaning and write the word. Review follows a Leitner schedule.
- **Article drill.** Practice for der, die and das, colour-coded across the app: der blue, die pink, das green.
- **Progress.** Grade chart, practice calendar, daily streak, most frequent mistake types and a review box for misspelled words.
- **Your own texts.** Paste any German or English text and Dikte splits it into sentences.
- **Lessons included.** 7 German and 5 English lessons in three levels, with 96 words and their Persian meanings.
- **Liquid Glass.** The main buttons, the language switch and the mobile bottom bar are drawn as refracting glass with [Liquid Glass](https://liquidglass.onemorethink.dev/docs). Browsers without WebGL2 keep the plain look.
- **Offline and installable.** Fonts and files are stored on the device, and it installs like an app. Light and dark themes, with reduced-motion support.

Dikte uses the device's own German or English voice. If the device has none for that language, Dikte shows the sentence for 3 seconds instead.

## Usage

1. Choose German or English at the top.
2. Pick a lesson, or add your own text with **+ My own text**.
3. Press play, type what you hear and press **Check**.
4. Read the corrections. The lesson words in that sentence are listed below them with their meaning and article colour.
5. Open **Cards** to practise word meanings, and **Articles** to practise der, die and das.

To install it as an app, use the install icon in the address bar in Chrome or Edge, or **Share > Add to Home Screen** in Safari on iPhone and iPad.

## Run it locally

Dikte is plain HTML, CSS and JavaScript with ES modules and no build step to run it. It needs a local web server, because browsers block ES modules on `file://` pages.

```bash
git clone https://github.com/Farzin-CS/Dikte.git
cd Dikte/Dikte_App
npx serve .
```

Open the address that `serve` prints.

The glass layer is a prebuilt file, `assets/vendor/glass.js`, committed with the app. Rebuild it only after changing `glass/`:

```bash
npm install
npm run build:glass
```

## Tests

The checking engine and the lessons have tests that run on Node.js 18 or newer:

```bash
cd Dikte_App
npm test
```

## Deploy

Dikte is a static site: put the `Dikte_App` folder on any static host. On Netlify, the `netlify.toml` at the repository root publishes `Dikte_App` with no build command.

## Project layout

| Path | Contents |
|---|---|
| `Dikte_App/index.html` | The app page |
| `Dikte_App/assets/js/` | `check.js` (marking engine), `lessons.js`, `store.js` (local storage, Leitner boxes, streak), `speech.js`, `app.js` |
| `Dikte_App/glass/` | `mount.tsx` (which elements get glass) and `liquid-glass/` (library files copied unchanged) |
| `Dikte_App/assets/vendor/glass.js` | The built glass layer, loaded only where WebGL2 exists |
| `Dikte_App/assets/fonts/` | Vazirmatn, Mirza and Lalezar, stored with the app |
| `Dikte_App/sw.js` | Service worker for offline use |
| `Dikte_App/tests/` | Node tests |
| `Dikte_App/DESIGN.md` | Colours, fonts, motion and the "never do" list |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work on a `feature/...` or `fix/...` branch and open a pull request.

## License

MIT. See [LICENSE](LICENSE). Font licenses are in `Dikte_App/assets/fonts/`. Liquid Glass is by Bilal Gürsen under the MIT license, in `Dikte_App/glass/liquid-glass/LICENSE`. React and React DOM, bundled into `glass.js`, are MIT.
