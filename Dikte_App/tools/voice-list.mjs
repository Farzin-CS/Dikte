// Prints every text the app reads aloud from the built-in lessons, as JSON lines for
// tools/make_voice.py: each sentence, each word's full form ("der Name") and bare form ("Name"),
// and every single word of the sentences (the review drill reads single words).
import { LESSONS } from '../src/lib/lessons.js';
import { norm, voiceKey } from '../src/lib/voicekey.js';

const out = new Map();
const add = (lang, text) => { const t = norm(text); if (t) out.set(voiceKey(lang, t), { lang, text: t, key: voiceKey(lang, t) }); };
for (const l of LESSONS) {
  for (const s of l.s) {
    add(l.lang, s);
    for (const w of s.split(/\s+/)) add(l.lang, w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''));
  }
  for (const w of l.w) { add(l.lang, w.w); if (w.a) add(l.lang, w.a + ' ' + w.w); }
}
for (const v of out.values()) console.log(JSON.stringify(v));
