// Dikte checking engine: compares what the learner typed with the target
// sentence and explains mistakes like a teacher with a red pen.
// Pure functions only, so it runs in the browser and in Node tests.

export const ZW = '\u200c'; // half-space (ZWNJ)

// Letter families that sound the same in Persian but are written differently.
export const FAMS = [
  { k: 'z', l: 'ز ذ ض ظ', name: 'صدای «ز»', ch: 'زذضظ' },
  { k: 's', l: 'س ص ث', name: 'صدای «س»', ch: 'سصث' },
  { k: 't', l: 'ت ط', name: 'صدای «ت»', ch: 'تط' },
  { k: 'h', l: 'ه ح', name: 'صدای «ه»', ch: 'هح' },
  { k: 'q', l: 'ق غ', name: 'صدای «ق»', ch: 'قغ' },
  { k: 'a', l: 'ا ع ء', name: 'صدای «ا»', ch: 'اعءأئؤآ' },
];
export const famOf = (c) => FAMS.find((f) => f.ch.includes(c)) || null;

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Same spelling rules for both sides: Arabic ye/kaf, diacritics, punctuation, spaces.
export function norm(s) {
  return String(s || '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ۀ/g, 'هٔ')
    .replace(/[\u064B-\u0652\u0654\u0670]/g, '')
    .replace(/[.،,!؟?؛;:«»"'()\-–—…]/g, ' ')
    .replace(/[\u200d\u200e\u200f]/g, '')
    .replace(/\s*\u200c\s*/g, ZW)
    .replace(/\s+/g, ' ')
    .trim();
}

// Character-level edit distance with the list of operations.
export function lcs(a, b) {
  const n = a.length, m = b.length;
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) D[i][0] = i;
  for (let j = 0; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const ops = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      ops.push([a[i - 1] === b[j - 1] ? '=' : '~', a[i - 1], b[j - 1], j - 1]); i--; j--;
    } else if (j > 0 && D[i][j] === D[i][j - 1] + 1) {
      ops.push(['-', null, b[j - 1], j - 1]); j--;
    } else {
      ops.push(['+', a[i - 1], null, j]); i--;
    }
  }
  return { d: D[n][m], ops: ops.reverse() };
}

// Word-level alignment. Two words pair up only if they are fairly close.
export function wordAlign(U, T) {
  const n = U.length, m = T.length;
  const cost = (u, t) => { const r = lcs([...u], [...t]).d / Math.max(u.length, t.length); return r < 0.67 ? r : 9; };
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) D[i][0] = i;
  for (let j = 0; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + cost(U[i - 1], T[j - 1]));
  const out = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && Math.abs(D[i][j] - (D[i - 1][j - 1] + cost(U[i - 1], T[j - 1]))) < 1e-9) { out.push([U[i - 1], T[j - 1]]); i--; j--; }
    else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { out.push([null, T[j - 1]]); j--; }
    else { out.push([U[i - 1], null]); i--; }
  }
  return out.reverse();
}

/**
 * Check one sentence.
 * @returns {{words:Array, tips:Array, lost:number, fam:Object, wrong:Array}}
 *  words: per-word marks (ok | bad | half | miss | extra)
 *  tips:  short teacher notes (max 4)
 *  lost:  points lost (1 per wrong word, 0.5 for a half-space or joined-word slip)
 *  fam:   sound-alike family slips, e.g. { s: 1 }
 *  wrong: [{w, i}] target words to review, with the index of the first wrong letter
 */
export function check(user, target) {
  let u = norm(user);
  const t = norm(target);
  const T = t ? t.split(' ') : [];
  const half = new Set();
  // Half-space words typed with a space or glued together: count as a half mistake.
  for (const w of T) {
    if (!w.includes(ZW)) continue;
    for (const v of [w.split(ZW).join(' '), w.split(ZW).join('')]) {
      const re = new RegExp('(^| )' + escRe(v) + '(?= |$)');
      if (re.test(u)) { u = u.replace(re, '$1' + w); half.add(w); break; }
    }
  }
  // Words that are written as one but were split by a space.
  const joined = new Map();
  for (const w of T) {
    if (w.includes(ZW) || w.length < 4) continue;
    for (let k = 2; k <= w.length - 2; k++) {
      const v = w.slice(0, k) + ' ' + w.slice(k);
      const re = new RegExp('(^| )' + escRe(v) + '(?= |$)');
      if (re.test(u)) { u = u.replace(re, '$1' + w); joined.set(w, v); break; }
    }
  }
  const pairs = wordAlign(u ? u.split(' ') : [], T);
  let lost = 0;
  const words = [], tips = [], fam = {}, wrong = [];
  for (const [a, b] of pairs) {
    if (b === null) { words.push({ k: 'extra', u: a }); lost += 1; tips.push({ l: a, m: 'کلمه «' + a + '» در متن نبود.' }); continue; }
    if (a === null) { words.push({ k: 'miss', t: b }); lost += 1; tips.push({ l: b, m: 'کلمه «' + b + '» جا افتاده بود.' }); wrong.push({ w: b, i: 0 }); continue; }
    if (a === b && joined.has(b)) { words.push({ k: 'half', u: joined.get(b), t: b }); lost += 0.5; tips.push({ l: b, m: '«' + b + '» سرهم نوشته می‌شود، بدون فاصله.' }); continue; }
    if (a === b) {
      if (half.has(b)) { words.push({ k: 'half', u: a.split(ZW).join(' '), t: b }); lost += 0.5; tips.push({ l: b, m: '«' + b.split(ZW)[0] + '» و بقیه کلمه با نیم‌فاصله به هم می‌چسبند، نه با فاصله.' }); }
      else words.push({ k: 'ok', u: a });
      continue;
    }
    const { ops } = lcs([...a], [...b]);
    const marks = new Set();
    for (const [o, x, y, pos] of ops) {
      if (o === '~') {
        marks.add(pos);
        const fx = famOf(x), fy = famOf(y);
        if (fx && fy && fx === fy) {
          fam[fy.k] = (fam[fy.k] || 0) + 1;
          tips.push({ l: y, m: 'در «' + b + '» حرف «' + y + '» می‌آید، نه «' + x + '». هر دو یک صدا دارند؛ شکل کلمه را به خاطر بسپار.' });
        } else tips.push({ l: y, m: 'در «' + b + '» به‌جای «' + x + '» باید «' + y + '» نوشت.' });
      } else if (o === '-') {
        marks.add(pos);
        const name = y === ZW ? 'نیم‌فاصله' : y;
        tips.push({ l: name, m: y === 'و' ? '«' + b + '» یک «و» دارد که خوانده نمی‌شود.' : 'در «' + b + '» حرف «' + name + '» جا افتاده.' });
      } else if (o === '+') tips.push({ l: x, m: 'در «' + b + '» حرف «' + x + '» اضافه است.' });
    }
    const mk = [...marks].sort((p, q) => p - q);
    words.push({ k: 'bad', u: a, t: b, marks: mk });
    lost += 1;
    wrong.push({ w: b, i: mk[0] || 0 });
  }
  return { words, tips: tips.slice(0, 4), lost, fam, wrong };
}

// Grade out of 20 from total points lost.
export const grade = (lost) => Math.max(0, Math.round((20 - lost) * 4) / 4);

// Split a pasted text into sentences.
export function splitSentences(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .split(/(?<=[.!؟?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// Letters a learner tends to mix up, for highlighting a text before practice.
export const HARD = 'ذضظصثطحقغع';
