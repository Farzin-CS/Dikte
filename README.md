<div align="center">

<img src="Dikte_App/assets/icons/icon-192.png" alt="Dikte icon" width="96" height="96">

# Dikte

**Persian dictation practice that works like a real school dictation.**
Listen to a sentence, write it down, and get a red-pen correction and a grade out of 20.

[![PWA](https://img.shields.io/badge/PWA-offline%20ready-1b2a8a?style=flat-square)](https://web.dev/progressive-web-apps/)
[![No build step](https://img.shields.io/badge/build-none-555?style=flat-square)](#run-it-locally)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow?style=flat-square)](LICENSE)

</div>

---

## What it does

Dikte reads a Persian sentence aloud and keeps the text hidden, so you write it from what you hear, the way a teacher gives dictation in class. When you finish, it marks your writing the way a teacher would and explains each mistake.

It runs in the browser, works offline, and keeps all your data on your own device.

## Features

| Feature | What you get |
|---|---|
| **Real dictation** | The sentence is read aloud and stays hidden until you check your answer. |
| **Red-pen correction** | Wrong words are crossed out, with the right spelling written above them. |
| **Sound-alike letters** | Clear tips for letters that sound the same: ز ذ ض ظ, س ص ث, ت ط, ه ح, ق غ, and ا ع. |
| **Half-space rule** | Writing «می روم» instead of «می‌روم» costs half a point, not a full point. |
| **Grade out of 20** | Like a school grade, with a red stamp at the end. |
| **My letters map** | Shows which sound-alike letters you mix up most often. |
| **Review box** | Words you got wrong come back on later days until you learn them (Leitner system). |
| **Daily streak** | One dictation a day keeps the streak going, with your best streak saved. |
| **Progress report** | A chart of your grades, a calendar of practice days, and your average. |
| **My own texts** | Paste any Persian text; Dikte splits it into sentences and marks the hard letters. |
| **10 ready lessons** | Three levels: easy, medium and hard. |
| **Offline and installable** | Fonts and files are stored on the device, and you can install it like an app. |
| **Dark mode and full RTL** | Proper right-to-left layout, light and dark themes, and reduced-motion support. |

> **About the voice:** Dikte uses your device's own Persian voice to read sentences. If your device has no Persian voice, Dikte shows the sentence for 3 seconds instead.

## How to use it

1. Open Dikte and pick a lesson, or add your own text under **Write**.
2. Press play and listen to the sentence. You can slow the voice down in the settings.
3. Type what you heard and press **Check**.
4. Read the red-pen corrections and tips, then go on to the next sentence.
5. At the end you see your grade. Your streak, progress report and review box update by themselves.

## Run it locally

Dikte is plain HTML, CSS and JavaScript with no build step. It needs a local web server, because opening `index.html` straight from the file system blocks ES modules.

```bash
git clone https://github.com/Farzin-CS/Dikte.git
cd Dikte/Dikte_App
npx serve .
```

Then open the address that `serve` prints.

To run the tests for the checking engine (Node.js 18 or newer):

```bash
cd Dikte_App
npm test
```

## Deploy

Put the `Dikte_App` folder on any static host. For Netlify, set the base directory to `Dikte_App`; the included `netlify.toml` needs no build command.

## Install it as an app

- **Chrome or Edge:** click the install icon in the address bar.
- **Safari on iPhone or iPad:** tap **Share**, then **Add to Home Screen**.

## Tech stack

| Part | Used for |
|---|---|
| HTML, CSS, JavaScript (ES modules) | The whole app, with no framework |
| Vazirmatn, Mirza, Lalezar | Persian fonts, stored with the app (no CDN) |
| Service worker | Offline use and installing |
| localStorage | Saving your progress, only on your device |
| Web Speech API | Reading sentences aloud |

The design rules (colors, fonts, motion and a "never do" list) are in [`Dikte_App/DESIGN.md`](Dikte_App/DESIGN.md). The file layout is in [`Dikte_App/README.md`](Dikte_App/README.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work on a branch such as `feature/...` or `fix/...` and open a pull request.

## License

MIT. See [LICENSE](LICENSE).
