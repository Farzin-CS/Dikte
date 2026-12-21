# Dikte design file

Read this before changing any screen. It keeps Dikte looking like itself instead of a generic app.

## Idea
A school notebook feel (white pages, blue ink, red pen; no ruled lines or margin line) for a Persian speaker learning German or English. The learner writes in blue ink; the app corrects in red pen, like a teacher. Screens and tips are Persian (RTL); the dictation text, answers and words are German or English (LTR). Calm, warm, a little playful.

## Colours (light / dark)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #eef1fb | #0b0f26 | page |
| `--paper` | #ffffff | #141a3a | cards, notebook |
| `--line` | #cfd8f5 | #26305f | borders |
| `--ink` | #141a3a | #e4e8ff | text |
| `--soft` | #5a6290 | #9aa3d6 | secondary text |
| `--pen` | #2340c4 | #8ea2ff | learner's writing, main buttons |
| `--red` | #d9202b | #ff6168 | corrections only |
| `--ok` | #1f7a4d | #5fd49a | correct, done |

Red means "a teacher's correction". Do not use it for decoration or for ordinary buttons.

### Article colours (German)
| Class | Light | Dark | Article |
|---|---|---|---|
| `.g-der` | #1769d6 | #7fb3ff | der (masculine) |
| `.g-die` | #b3197a | #ff86c8 | die (feminine, and all plurals) |
| `.g-das` | #138048 | #62d79e | das (neuter) |

Use the same colour for an article everywhere: cards, the article drill, word chips under a corrected sentence, history. die is pink, not red, so it never looks like a correction.

## Type
- **Vazirmatn** (400, 600, 800): all interface text.
- **Mirza**: anything the learner writes or reads as dictation text (handwriting feel). Its Latin subset covers ä ö ü ß.
- **Lalezar**: big titles and the grade stamp only.
- Fonts are self-hosted in `public/assets/fonts` so the app works offline.

## Layout
- `dir="rtl"`, `lang="fa"` on the page. Use logical CSS (`inset-inline-start`, `margin-inline-start`), never left/right for layout.
- German and English text gets `dir="ltr"` and its own `lang` (`de` or `en`). Inside a Persian sentence, wrap it in `<bdi>` so it doesn't scramble the order.
- Numbers shown to the learner are Persian digits (`fa()` in `src/app/ui.tsx`).
- Today is one notebook card with the next task and one big button, plus the streak card. Everything else lives on its own screen.
- Navigation: a tab bar fixed at the bottom on every screen size (glass tabs on iPhone and computers, Gooey Nav with icon and label on Android). It steps aside during a dictation, card or article round, where the X leaves the round, and comes back on the result screen.
- Android uses the React Bits set and starts no WebGL glass (`src/app/look.ts`); `src/app/kit.tsx` picks the set per device.
- On a setup screen the main button comes before stats and explanations, so it is in thumb reach without scrolling.
- Radius: 24px cards, full pill buttons, 14px chips. Generous padding.

## Components
- Real WebGL glass is used where the control stays put or is small: the header (language tabs, settings), the bottom bar, dialogs and `createConfirm`, `GlassTabs`, `GlassSelect`, `GlassInput`, `GlassToaster`, and the `RangeSlider` and `Switch` controls.
- Buttons inside page content (`Btn` in `src/app/ui.tsx`) and the German letter keys (`KeyBar`) are plain CSS in the glass shape: a light rim, a soft shadow, a small press. On some Android phones WebGL glass inside scrolling cards showed pieces of other glass (a ghost of the header inside a button), so content buttons draw no WebGL.
- `src/app/gl-fix.ts` asks for a kept WebGL drawing buffer before the kit makes its shared canvas, so each glass reads what was just drawn for it. Import it first in `main.tsx`.
- Colour a button (`Btn` or a glass one) with a Tailwind `bg-*` class from the theme (`bg-pen text-on-pen`, `bg-page text-ink`, `bg-g` for an article colour). Customise only through props, `className` and `--glass-tint`.
- Cards, the notebook paper and the word card are plain CSS, not glass.

## Laws of UX
Every screen change is checked against the 30 Laws of UX (lawsofux.com). The ones that shape Dikte most:
- **Hick's Law, Cognitive Load:** one main action per screen; intro text is one short sentence.
- **Fitts's Law, Pareto:** the main button is large, full width on phones and above the fold.
- **Selective Attention, Flow, Jakob's Law:** during a round only the word, the answer and the X are on screen, as in Duolingo.
- **Postel's Law, Tesler's Law:** the word list accepts `=`, `:`, a dash, a tab or the meaning first (`src/lib/words.js`); the app tidies it, not the learner.
- **Goal-Gradient, Zeigarnik, Peak-End:** progress dots in a round, today's tasks bar on Today, and the grade stamp at the end.
- **Serial Position:** Today first and History last in the bottom bar.

## Motion
Smooth and alive, never in the way.
- Page change: the new screen fades in with opacity only, 0.35s, `cubic-bezier(.2,.8,.2,1)`.
- Buttons: glass reacts to press and drag; a content `Btn` grows a little on hover and shrinks on press, and holds still under reduced motion.
- Correction: words appear one by one like a pen writing (0.07s apart, left to right for German and English); tips rise in after.
- Word card: flips in 3D with a spring. The card is plain paper; its buttons sit outside it.
- Article drill: the right article pops into its slot in its colour.
- Grade: a red stamp drops in with a spring.
- Progress chart: the line draws itself.
- Glass is measured where it sits on the page. Never put a CSS transform animation, a shake or a view transition on glass or on anything that contains glass: on Android this drew the glass in the wrong place. Move screens with opacity only.
- Without WebGL2 each component draws a plain frosted panel, so every screen must still read well without the glass.
- `prefers-reduced-motion: reduce` turns all of it off. Keep that rule last in the CSS.

## Never do
- Never show the dictation sentence while the learner is writing (except the 3-second fallback when the device has no voice for that language).
- Never teach a German noun without its article.
- Never edit the files in `src/components/liquid-glass/`. Change the look through props, `className` and `--glass-tint`.
- No CDN files at run time (no Tailwind CDN, no Google Fonts link).
- No Arabic ي or ك in texts; use Persian ی and ک.
- No fake numbers. Every stat on screen comes from the learner's own practice.
- No emoji in the interface.
