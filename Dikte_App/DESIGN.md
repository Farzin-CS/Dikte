# Dikte design file

Read this before changing any screen. It keeps Dikte looking like itself instead of a generic app.

## Idea
A lined school notebook. The learner writes in blue ink; the app corrects in red pen, like a teacher. Calm, warm, a little playful.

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

## Type
- **Vazirmatn** (400, 600, 800): all interface text.
- **Mirza**: anything the learner writes or reads as dictation text (handwriting feel).
- **Lalezar**: big titles and the grade stamp only.
- Fonts are self-hosted in `assets/fonts` so the app works offline.

## Layout
- `dir="rtl"`, `lang="fa"` on the page. Use logical CSS (`inset-inline-start`, `margin-inline-start`), never left/right for layout.
- Numbers shown to the learner are Persian digits (`fa()` in `app.js`).
- Desktop: tabs in the top band. Mobile (≤760px): floating bottom bar.
- Radius: 22px cards, 99px buttons, 14px chips. Generous padding.

## Motion
Smooth and alive, never in the way.
- Page change: View Transitions, 0.35s, `cubic-bezier(.2,.8,.2,1)`.
- Buttons: spring on press (`--spring`), lift 2px on hover.
- Correction: words appear one by one like a pen writing (0.07s apart); tips rise in after.
- Grade: a red stamp drops in with a spring.
- Progress chart: the line draws itself.
- `prefers-reduced-motion: reduce` turns all of it off. Keep that rule last in the CSS.

## Never do
- Never show the dictation sentence while the learner is writing (except the 3-second fallback when the device has no Persian voice).
- No CDN files at run time (no Tailwind CDN, no Google Fonts link).
- No Arabic ي or ك in texts; use Persian ی and ک.
- No fake numbers. Every stat on screen comes from the learner's own practice.
- No emoji in the interface.
