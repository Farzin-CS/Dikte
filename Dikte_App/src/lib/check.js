// Dikte checking engine for German and English dictation.
// Compares what the learner typed with the target and explains each mistake
// in Persian, like a teacher with a red pen.
// Pure functions only, so it runs in the browser and in Node tests.

const FI = '\u2068', PI = '\u2069'; // keep Latin words readable inside Persian sentences
const q = (s) => '«' + FI + s + PI + '»';

// Kinds of mistake we count, per language. They feed "my mistakes".
export const CATS = {
  de: [
    { k: 'case', l: 'Aa', name: 'حرف بزرگ اسم‌ها' },
    { k: 'art', l: 'der', name: 'آرتیکل (der / die / das)' },
    { k: 'uml', l: 'ä ö ü', name: 'حروف اوملاوت' },
    { k: 'sz', l: 'ß', name: 'ß و ss' },
    { k: 'dbl', l: 'tt', name: 'حرف دوتایی' },
    { k: 'ie', l: 'ie', name: 'ie و ei' },
    { k: 'end', l: 'd/t', name: 'd، b و g آخر کلمه' },
    { k: 'other', l: '…', name: 'بقیه حروف' },
  ],
  en: [
    { k: 'case', l: 'Aa', name: 'حرف بزرگ' },
    { k: 'dbl', l: 'ss', name: 'حرف دوتایی' },
    { k: 'silent', l: 'kn', name: 'حرف بی‌صدا' },
    { k: 'ie', l: 'ie', name: 'ie و ei' },
    { k: 'vow', l: 'a e', name: 'حرف صدادار' },
    { k: 'other', l: '…', name: 'بقیه حروف' },
  ],
};

export const ARTICLES = ['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines'];
const VOW = 'aeiouy';
const UML = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'Ä': 'Ae', 'Ö': 'Oe', 'Ü': 'Ue' };

// Same rules for both sides: curly quotes, punctuation and spaces.
export function norm(s) {
  return String(s || '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[„“”"«»‹›]/g, ' ')
    .replace(/[.,!?;:()[\]{}–—…/\\]/g, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/g, '$1') // quotes around words, not inside (don't stays)
    .replace(/\s-+\s|^-+|-+$/g, ' ')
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
  const cost = (u, t) => {
    const a = u.toLowerCase(), b = t.toLowerCase();
    if (ARTICLES.includes(a) && ARTICLES.includes(b)) return 0.5; // der vs die: same slot
    const r = lcs([...a], [...b]).d / Math.max(a.length, b.length);
    return r < 0.67 ? r : 9;
  };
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

const isUpper = (c) => c !== c.toLowerCase() && c === c.toUpperCase();

// Name the kind of a letter mistake inside one word.
function classify(lang, ops, a, b) {
  const lb = b.toLowerCase();
  for (const [o, x, y, pos] of ops) {
    const xl = x && x.toLowerCase(), yl = y && y.toLowerCase();
    if (o === '~' && xl === yl) continue; // case only, handled by the caller
    if (lang === 'de') {
      if ((y && 'äöüß'.includes(yl)) || (x && 'äöüß'.includes(xl))) return yl === 'ß' || xl === 'ß' ? 'sz' : 'uml';
      if (o === '~' && pos === b.length - 1 && ({ d: 't', b: 'p', g: 'k' }[yl] === xl)) return 'end';
    }
    if (o === '-' && (lb[pos - 1] === yl || lb[pos + 1] === yl)) return 'dbl';
    if (o === '+' && (a[pos - 1] && a[pos - 1].toLowerCase() === xl)) return 'dbl';
    if (/ie|ei/.test(lb.slice(Math.max(0, pos - 1), pos + 2)) && xl && yl && 'ie'.includes(xl) && 'ie'.includes(yl)) return 'ie';
    if (lang === 'en' && o === '-' && /^kn|^wr|mb$|gh|^wh|alk|stle|sten|mn$|^ps/.test(lb) && 'kwbhgtnlp'.includes(yl)) return 'silent';
    if (lang === 'en' && o === '~' && VOW.includes(xl) && VOW.includes(yl)) return 'vow';
  }
  return 'other';
}

/**
 * Check one sentence (or one word).
 * @param {string} user   what the learner typed
 * @param {string} target the correct text
 * @param {'de'|'en'} lang
 * @returns {{words:Array, tips:Array, lost:number, fam:Object, wrong:Array}}
 *  words: per-word marks (ok | bad | half | miss | extra)
 *  tips:  short teacher notes in Persian (max 4)
 *  lost:  points lost (1 per wrong word, 0.5 for a capital-letter slip, ae for ä or ss for ß)
 *  fam:   mistake kinds, e.g. { art: 1, case: 1 }
 *  wrong: [{w, i}] target words to review, with the index of the first wrong letter
 */
export function check(user, target, lang = 'de') {
  const u = norm(user), t = norm(target);
  const U = u ? u.split(' ') : [], T = t ? t.split(' ') : [];
  const pairs = wordAlign(U, T);
  let lost = 0;
  const words = [], tips = [], fam = {}, wrong = [];
  const add = (k) => { fam[k] = (fam[k] || 0) + 1; };
  pairs.forEach(([a, b], idx) => {
    if (b === null) { words.push({ k: 'extra', u: a }); lost += 1; tips.push({ l: a, m: 'کلمه ' + q(a) + ' در متن نبود.' }); return; }
    if (a === null) {
      words.push({ k: 'miss', t: b }); lost += 1; wrong.push({ w: b, i: 0 });
      if (lang === 'de' && ARTICLES.includes(b.toLowerCase())) { add('art'); tips.push({ l: b, m: 'آرتیکل ' + q(b) + ' جا افتاده بود. در آلمانی اسم بدون آرتیکل نمی‌آید.' }); }
      else tips.push({ l: b, m: 'کلمه ' + q(b) + ' جا افتاده بود.' });
      return;
    }
    if (a === b) { words.push({ k: 'ok', u: a }); return; }
    const al = a.toLowerCase(), bl = b.toLowerCase();
    // der / die / das
    if (lang === 'de' && ARTICLES.includes(al) && ARTICLES.includes(bl) && al !== bl) {
      words.push({ k: 'bad', u: a, t: b, marks: [...b].map((_, j) => j), art: true }); lost += 1; add('art'); wrong.push({ w: b, i: 0 });
      tips.push({ l: b, m: 'آرتیکل درست اینجا ' + q(b) + ' است، نه ' + q(a) + '. آرتیکل را همیشه همراه اسم حفظ کن.' });
      return;
    }
    // only capital letters differ
    if (al === bl) {
      const marks = [...b].map((c, j) => (c !== a[j] ? j : -1)).filter((j) => j >= 0);
      words.push({ k: 'half', u: a, t: b, marks }); lost += 0.5; add('case');
      const up = isUpper(b[0]);
      let m;
      if (lang === 'de') m = up ? (idx === 0 ? q(b) + ' اول جمله است و با حرف بزرگ شروع می‌شود.' : q(b) + ' اسم است. در آلمانی همه اسم‌ها با حرف بزرگ نوشته می‌شوند.') : q(b) + ' با حرف کوچک نوشته می‌شود؛ فقط اسم‌ها و اول جمله حرف بزرگ دارند.';
      else m = up ? (b === 'I' ? 'در انگلیسی ' + q('I') + ' (من) همیشه بزرگ نوشته می‌شود.' : idx === 0 ? q(b) + ' اول جمله است و با حرف بزرگ شروع می‌شود.' : q(b) + ' اسم خاص یا روز و ماه است و با حرف بزرگ شروع می‌شود.') : q(b) + ' با حرف کوچک نوشته می‌شود.';
      tips.push({ l: b, m });
      return;
    }
    // ae for ä, ss for ß: right sound, missing special letter
    if (lang === 'de') {
      let swapped = a;
      for (const [ch, dg] of Object.entries(UML)) swapped = swapped.split(dg).join(ch);
      const viaSs = a.replace(/ss/g, 'ß');
      if ((swapped === b || viaSs === b) && /[äöüßÄÖÜ]/.test(b)) {
        const sz = viaSs === b;
        const marks = [...b].map((c, j) => ('äöüßÄÖÜ'.includes(c) ? j : -1)).filter((j) => j >= 0);
        words.push({ k: 'half', u: a, t: b, marks }); lost += 0.5; add(sz ? 'sz' : 'uml');
        tips.push({ l: sz ? 'ß' : b.match(/[äöüÄÖÜ]/)[0], m: sz ? 'در ' + q(b) + ' حرف ' + q('ß') + ' می‌آید. ss هم خوانده می‌شود، ولی املای درست ß است. از دکمه ß زیر جعبه استفاده کن.' : 'در ' + q(b) + ' حرف اوملاوت می‌آید. نوشتن ae یا oe قابل فهم است، ولی املای درست ä ö ü است. از دکمه‌های زیر جعبه استفاده کن.' });
        return;
      }
    }
    // a real spelling mistake
    const { ops } = lcs([...a], [...b]);
    const cat = classify(lang, ops, a, b);
    const marks = new Set();
    for (const [o, , , pos] of ops) if (o === '~' || o === '-') marks.add(pos);
    const mk = [...marks].sort((p, r) => p - r);
    words.push({ k: 'bad', u: a, t: b, marks: mk }); lost += 1; add(cat); wrong.push({ w: b, i: mk[0] || 0 });
    tips.push({ l: b, m: tipFor(lang, cat, a, b, ops) });
  });
  return { words, tips: tips.slice(0, 4), lost, fam, wrong };
}

function tipFor(lang, cat, a, b, ops) {
  const first = ops.find(([o]) => o !== '=');
  const [o, x, y] = first || [];
  const base = o === '~' ? 'در ' + q(b) + ' به‌جای ' + q(x) + ' باید ' + q(y) + ' نوشت.' : o === '-' ? 'در ' + q(b) + ' حرف ' + q(y) + ' جا افتاده.' : 'در ' + q(b) + ' حرف ' + q(x) + ' اضافه است.';
  switch (cat) {
    case 'uml': return base + ' دو نقطه روی حرف (اوملاوت) صدا را عوض می‌کند: ' + q('schon') + ' با ' + q('schön') + ' فرق دارد.';
    case 'sz': return base + ' بعد از صدای کشیده ß می‌آید (Straße)، بعد از صدای کوتاه ss (Wasser).';
    case 'dbl': return base + ' حرف دوتایی یعنی صدای قبلش کوتاه است.';
    case 'ie': return base + (lang === 'de' ? ' ie مثل «ای» کشیده خوانده می‌شود و ei مثل «آی».' : ' قاعده معروف: i پیش از e، مگر بعد از c (receive).');
    case 'end': return base + ' آخر کلمه d مثل t شنیده می‌شود. جمعش را بگو تا صدای درست را بشنوی: Hund، Hunde.';
    case 'silent': return base + ' این حرف نوشته می‌شود ولی خوانده نمی‌شود. شکل کلمه را به خاطر بسپار.';
    case 'vow': return base + ' در انگلیسی صدای حرف‌های صدادار با نوشتنشان یکی نیست؛ کلمه را با شکلش حفظ کن.';
    default: return base;
  }
}

// Grade out of 20 from total points lost.
export const grade = (lost) => Math.max(0, Math.round((20 - lost) * 4) / 4);
// Grade out of 20 from a share of right answers.
export const gradeOf = (right, total) => (total ? Math.round(right / total * 20 * 4) / 4 : 0);

// Split a pasted text into sentences.
export function splitSentences(text) {
  return String(text || '')
    .replace(/\r/g, '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// German noun endings that tell the article. sure: almost no exceptions; the rest hold for most nouns.
export const ART_RULES = [
  [/ung$/, 'die', 1, 'die Übung'], [/heit$/, 'die', 1, 'die Gesundheit'], [/keit$/, 'die', 1, 'die Möglichkeit'],
  [/schaft$/, 'die', 1, 'die Freundschaft'], [/ion$/, 'die', 1, 'die Information'], [/tät$/, 'die', 1, 'die Universität'],
  [/chen$/, 'das', 1, 'das Mädchen'], [/lein$/, 'das', 1, 'das Büchlein'], [/um$/, 'das', 1, 'das Studium'],
  [/ling$/, 'der', 1, 'der Frühling'], [/ismus$/, 'der', 1, 'der Tourismus'],
  [/ei$/, 'die', 0, 'die Bäckerei'], [/ik$/, 'die', 0, 'die Musik'], [/ur$/, 'die', 0, 'die Natur'],
  [/ment$/, 'das', 0, 'das Dokument'], [/o$/, 'das', 0, 'das Auto'], [/e$/, 'die', 0, 'die Lampe'],
];
export const ruleEnd = (re) => '-' + re.source.replace('$', '');
export function articleRule(noun) {
  const n = noun.toLowerCase();
  for (const [re, a, sure] of ART_RULES) if (re.test(n)) return { a, end: ruleEnd(re), sure: !!sure };
  return null;
}

// Letters that trip learners up, for marking a text before practice.
export const TRICKY = {
  de: /ä|ö|ü|ß|Ä|Ö|Ü|ie|ei|tz|ck|ss|dt/g,
  en: /^kn|kn|wr|mb\b|gh|wh|ough|ie|ei|ss|ll|tt|pp|rr|cc|mm/gi,
};
