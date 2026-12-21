// Turns what a learner types or pastes into a word list: one word per line (or comma separated),
// an optional article in German, and an optional meaning. It takes what people actually type:
// "der Tisch = میز", "der Tisch: میز", "der Tisch - میز", "der Tisch – میز", a tab between them,
// or the meaning first ("میز = der Tisch").
const SEP = /\s*(?:=|:|\t|→|\s[-–—]\s|[–—])\s*/;
const LATIN = /[A-Za-zÄÖÜäöüß]/;
const LETTER = /\p{L}/u;

export function parseWords(text, lang) {
  const out = [];
  const seen = new Set();
  for (const line of String(text || '').split(/\n+/)) {
    const parts = SEP.test(line) ? [line] : line.split(/[,;،؛]+/);
    for (const raw of parts) {
      const cut = raw.split(SEP);
      let left = cut[0] || '';
      let mean = cut.slice(1).join(' ').trim();
      // meaning written first: the Persian side has no Latin letters, the other side does
      if (mean && !LATIN.test(left) && LATIN.test(mean)) [left, mean] = [mean, left.trim()];
      let w = left.replace(/\s+/g, ' ').replace(/^[\s.!?"'«»()-]+|[\s.!?"'«»()]+$/g, '');
      let a = '';
      const m = lang === 'de' ? w.match(/^(der|die|das)\s+(\S.*)$/i) : null;
      if (m) { a = m[1].toLowerCase(); w = m[2].charAt(0).toUpperCase() + m[2].slice(1); }
      if (!LETTER.test(w)) continue;
      const full = a ? a + ' ' + w : w;
      if (seen.has(full)) continue;
      seen.add(full);
      out.push({ w, ...(a && { a }), ...(mean && { fa: mean }), full });
    }
  }
  return out;
}
