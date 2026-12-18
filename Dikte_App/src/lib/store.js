// Everything the app remembers, kept on the device only.
// It is small, so it all lives in localStorage.

const KEY = 'dikte-v3';
const OLD_KEY = 'dikte-v2';
export const BOX_DAYS = [0, 1, 3, 7, 14]; // Leitner box: days until the next review

export const today = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
};
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return today(d); };

const fresh = () => ({
  v: 3,
  settings: { theme: 'auto', rate: 1, lang: 'de' },
  texts: [],        // my word lists: {id, t, w:[{w, a, fa}], lang, created} (older ones: s:[sentences])
  sessions: [],     // history: {id, date, lang, kind: dict|review|cards|art, title, lost, grade, items}
  mist: { de: {}, en: {} },  // mistake counts per kind (see CATS in check.js)
  box: [],          // misspelled words to write again: {w, i, lang, b, due}
  cards: {},        // flashcards: key -> {b, due}
  arts: {},         // article answers: key -> {ok, bad, b, due}
  days: [],
  learned: 0,
  migrated: false,
});

export const S = load();
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && j.v === 3) {
      const f = fresh();
      return Object.assign(f, j, { settings: Object.assign(f.settings, j.settings), mist: Object.assign(f.mist, j.mist) });
    }
  } catch (e) { /* storage blocked or broken: start fresh */ }
  return fromOld();
}
// Dikte 2 was Persian dictation. Keep practice days, history and settings;
// Persian texts and review words don't fit German or English practice.
function fromOld() {
  const f = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
    if (o && o.v === 2) {
      f.days = o.days || [];
      f.sessions = (o.sessions || []).map((x) => ({ ...x, lang: 'fa', kind: x.kind === 'review' ? 'review' : 'dict' }));
      f.settings.theme = (o.settings && o.settings.theme) || 'auto';
      f.settings.rate = (o.settings && o.settings.rate) || 1;
      f.migrated = true;
    }
  } catch (e) { /* nothing to bring over */ }
  return f;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* full or blocked */ }
}

/* practice days and streak */
export function markDay() {
  const t = today();
  if (!S.days.includes(t)) { S.days.push(t); S.days = S.days.slice(-400); }
}
export function streak() {
  const set = new Set(S.days);
  const d = new Date();
  if (!set.has(today(d))) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
  let n = 0;
  while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function bestStreak() {
  const ds = [...new Set(S.days)].sort();
  let best = 0, run = 0, prev = null;
  for (const iso of ds) {
    const d = new Date(iso + 'T12:00:00');
    run = prev && (d - prev) / 864e5 < 1.5 ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}

/* mistake kinds */
export function addMist(lang, fam) {
  const m = S.mist[lang] || (S.mist[lang] = {});
  for (const k in fam) m[k] = (m[k] || 0) + fam[k];
}

/* misspelled words, written again later */
export function boxAdd(list, lang) {
  for (const { w, i } of list) {
    const x = S.box.find((b) => b.w === w && b.lang === lang);
    if (x) { x.b = 0; x.due = today(); x.i = i; }
    else S.box.push({ w, i, lang, b: 0, due: today() });
  }
}
export const boxDue = (lang) => S.box.filter((x) => x.lang === lang && x.due <= today());
export const boxOf = (lang) => S.box.filter((x) => x.lang === lang);
export function boxResult(w, lang, ok) {
  const x = S.box.find((b) => b.w === w && b.lang === lang);
  if (!x) return;
  if (!ok) { x.b = 0; x.due = addDays(1); return; }
  if (x.b >= BOX_DAYS.length - 1) { S.box = S.box.filter((b) => b !== x); S.learned = (S.learned || 0) + 1; return; } // learned
  x.b++; x.due = addDays(BOX_DAYS[x.b]);
}

/* flashcards: a new card is due today; known cards move up a box */
export const cardOf = (key) => S.cards[key] || null;
export const cardDue = (key) => { const c = S.cards[key]; return !c || c.due <= today(); };
export function cardResult(key, ok) {
  const c = S.cards[key] || (S.cards[key] = { b: 0, due: today() });
  if (!ok) { c.b = 0; c.due = addDays(1); return; }
  if (c.b < BOX_DAYS.length - 1) c.b++;
  else if (!c.done) { c.done = true; S.learned = (S.learned || 0) + 1; }
  c.due = addDays(BOX_DAYS[c.b] || 1);
}

/* articles: right answers move a noun up a box, so it comes back later; a wrong one brings it back tomorrow */
export function artResult(key, ok) {
  const a = S.arts[key] || (S.arts[key] = { ok: 0, bad: 0, b: 0 });
  if (ok) { a.ok++; a.b = Math.min((a.b || 0) + 1, BOX_DAYS.length - 1); a.due = addDays(BOX_DAYS[a.b]); }
  else { a.bad++; a.b = 0; a.due = addDays(1); }
}
export const artDue = (key) => { const a = S.arts[key]; return !a || !a.due || a.due <= today(); };

/* my word lists */
export function addText(t, words, lang) {
  const id = 'u' + Date.now().toString(36);
  S.texts.unshift({ id, t: t || 'کلمه‌های من', w: words.map(({ w, a, fa }) => ({ w, ...(a && { a }), ...(fa && { fa }) })), lang, created: today() });
  save();
  return id;
}
export function delText(id) {
  const x = S.texts.find((t) => t.id === id);
  S.texts = S.texts.filter((t) => t.id !== id);
  save();
  return !!x;
}

/* history */
export function addSession(rec) {
  S.sessions.unshift(rec);
  S.sessions = S.sessions.slice(0, 150);
}

export function resetAll() {
  const keep = { settings: S.settings, texts: S.texts };
  Object.assign(S, fresh(), keep, { migrated: true });
  save();
}
