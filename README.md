<div align="center">

<img src="Dikte_App/assets/icons/icon-192.png" alt="Dikte icon" width="96" height="96">

# Dikte

**German and English spelling practice for Persian speakers.**
Listen to a sentence, write it down, and get a red-pen correction and a grade out of 20. Learn what the words mean with cards, and learn German articles (der, die, das) with colours.

[![PWA](https://img.shields.io/badge/PWA-offline%20ready-1b2a8a?style=flat-square)](https://web.dev/progressive-web-apps/)
[![No build step](https://img.shields.io/badge/build-none-555?style=flat-square)](#run-it-locally)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow?style=flat-square)](LICENSE)

</div>

---

## What it does

Dikte is for people whose first language is Persian and who are learning German or English. It reads a German or English sentence aloud and keeps the text hidden, so you write it from what you hear, the way a teacher gives dictation in class. When you finish, it marks your writing like a teacher with a red pen and explains each mistake in Persian.

Every word in the lessons also has its Persian meaning, so you can practise the meaning with cards. German nouns come with their article, and Dikte has its own drill for der, die and das.

The screens are in Persian, right to left. It runs in the browser, works offline, and keeps all your data on your own device.

## Features

| Feature | What you get |
|---|---|
| **German and English** | Switch the language at the top. Lessons, cards and progress are kept per language. |
| **Real dictation** | The sentence is read aloud and stays hidden until you check your answer. |
| **Red-pen correction** | Wrong words are crossed out, with the right spelling written above them. Tips are in Persian. |
| **German spelling rules** | Capital letters for nouns, ä ö ü ß, ie and ei, double letters, and a final d that sounds like t. Writing ae for ä or ss for ß costs half a point. |
| **English spelling rules** | Silent letters (know, write), double letters, ie and ei, and capital I. |
| **Special-letter keys** | Buttons for ä ö ü ß under the answer box, so you don't need a German keyboard. |
| **Word cards** | See the word and recall the Persian meaning, or see the meaning and write the word. Cards you know come back later; cards you don't know come back tomorrow (Leitner system). |
| **German articles** | A drill for der, die and das. der is blue, die is pink and das is green, everywhere in the app. You hear "der Hund" after each answer and see the plural and any ending rule. |
| **Grade out of 20** | Like a school grade, with a red stamp at the end. |
| **My mistakes** | Shows which kinds of mistake you make most often, so you know what to work on. |
| **Review box** | Words you spelled wrong come back on later days until you write them right. |
| **Daily streak** | Any practice (dictation, cards or articles) keeps the streak going. Your best streak is saved. |
| **Progress report** | A chart of your grades, a calendar of practice days, your average and your article score. |
| **My own texts** | Paste any German or English text. Dikte splits it into sentences and marks the hard spots. |
| **Ready lessons** | 7 German and 5 English lessons in three levels, with 96 words and their Persian meanings. |
| **Offline and installable** | Fonts and files are stored on the device, and you can install it like an app. |
| **Dark mode and full RTL** | Persian right-to-left screens, light and dark themes, and reduced-motion support. |

> **About the voice:** Dikte uses your device's own German or English voice. If your device has no voice for that language, Dikte shows the sentence for 3 seconds instead, or someone can read it aloud.

## How to use it

1. Open Dikte and choose German or English at the top.
2. Pick a lesson, or add your own text with **+ My own text**.
3. Press play, listen, type what you heard and press **Check**.
4. Read the red-pen corrections and tips. Under them you see the lesson's words in that sentence, with their meaning and article colour.
5. Go to **Cards** to practise what the words mean, and to **Articles** to practise der, die and das.
6. Your streak, progress report, mistakes and review box update by themselves.

## Where Dikte came from

The first version of Dikte (August 2025) was a Persian dictation app. Dikte 3 turns it into what it is meant to be: German and English spelling practice for Persian speakers. If you used an older version, your practice days, streak and history stay.

## Run it locally

Dikte is plain HTML, CSS and JavaScript with no build step. It needs a local web server, because opening `index.html` straight from the file system blocks ES modules.

```bash
git clone https://github.com/Farzin-CS/Dikte.git
cd Dikte/Dikte_App
npx serve .
```

Then open the address that `serve` prints.

To run the tests for the checking engine and the lessons (Node.js 18 or newer):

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
| Web Speech API | Reading sentences and words aloud in German and English |

The design rules (colors, fonts, motion and a "never do" list) are in [`Dikte_App/DESIGN.md`](Dikte_App/DESIGN.md). The file layout is in [`Dikte_App/README.md`](Dikte_App/README.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Work on a branch such as `feature/...` or `fix/...` and open a pull request.

## License

MIT. See [LICENSE](LICENSE).
