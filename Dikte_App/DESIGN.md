# Dikte design file

Read this before changing any screen. It keeps Dikte looking like itself instead of a generic app.

## Idea
A lined school notebook for a Persian speaker learning German or English. The learner writes in blue ink; the app corrects in red pen, like a teacher. Screens and tips are Persian (RTL); the dictation text, answers and words are German or English (LTR). Calm, warm, a little playful.

## Colours (light / dark)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #eef1fb | #0b0f26 | page |
| `--paper` | #ffffff | #141a3a | cards, notebook |
| `--line` | #cfd8f5 | #26305f | notebook lines, borders |
| `--ink` | #141a3a | #e4e8ff | text |
| `--soft` | #5a6290 | #9aa3d6 | secondary text |
| `--pen` | #2340c4 | #8ea2ff | learner's writing, main buttons |
| `--band` | #1b2a8a | #111847 | top band |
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
- Fonts are self-hosted in `assets/fonts` so the app works offline.

## Layout
- `dir="rtl"`, `lang="fa"` on the page. Use logical CSS (`inset-inline-start`, `margin-inline-start`), never left/right for layout.
- German and English text gets `dir="ltr"` and its own `lang` (`de` or `en`). Inside a Persian sentence, wrap it in `<bdi>` so it doesn't scramble the order.
- Numbers shown to the learner are Persian digits (`fa()` in `app.js`).
- Desktop: tabs in the top band. Mobile (≤760px): floating bottom bar.
- Radius: 22px cards, 99px buttons, 14px chips. Generous padding.

## Motion
Smooth and alive, never in the way.
- Page change: View Transitions, 0.35s, `cubic-bezier(.2,.8,.2,1)`.
- Buttons: spring on press (`--spring`), lift 2px on hover.
- Correction: words appear one by one like a pen writing (0.07s apart, left to right for German and English); tips rise in after.
- Word card: flips in 3D with a spring.
- Article drill: the right article pops into its slot in its colour; a wrong button shakes once.
- Grade: a red stamp drops in with a spring.
- Progress chart: the line draws itself.
- Liquid Glass: the language switch and the bottom bar are clear frosted glass that stays still. Buttons inside screens keep the CSS look: screens slide in and are redrawn, and glass under them was misdrawn on Android. Without WebGL2 the CSS look above stays, so every glass host must still look right without it.
- `prefers-reduced-motion: reduce` turns all of it off. Keep that rule last in the CSS.

## Never do
- Never show the dictation sentence while the learner is writing (except the 3-second fallback when the device has no voice for that language).
- Never teach a German noun without its article.
- Never edit the files in `glass/liquid-glass/`; change settings in `glass/mount.tsx` and rebuild.
- No CDN files at run time (no Tailwind CDN, no Google Fonts link).
- No Arabic ي or ك in texts; use Persian ی and ک.
- No fake numbers. Every stat on screen comes from the learner's own practice.
- No emoji in the interface.
