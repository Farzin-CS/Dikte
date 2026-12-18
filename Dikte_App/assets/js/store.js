// Everything the app remembers, kept on the device only.
// It is small, so it all lives in localStorage.
import { splitSentences } from './check.js';

const KEY = 'dikte-v2';
const BOX_DAYS = [0, 1, 3, 7, 14]; // Leitner review box: days until the next review

export const today = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
};
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return today(d); };

const fresh = () => ({ v: 2, settings: { theme: 'auto', rate: 1 }, texts: [], sessions: [], fam: {}, box: [], days: [], learned: 0, migrated: false });

export const S = load();
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && j.v === 2) return Object.assign(fresh(), j, { settings: Object.assign(fresh().settings, j.settings) });
  } catch (e) { /* storage blocked or broken: start fresh */ }
  return fresh();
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

/* sound-alike letter counts */
export function addFam(fam) {
  for (const k in fam) S.fam[k] = (S.fam[k] || 0) + fam[k];
}

/* review box */
export function boxAdd(list) {
  for (const { w, i } of list) {
    const x = S.box.find((b) => b.w === w);
    if (x) { x.b = 0; x.due = today(); x.i = i; }
    else S.box.push({ w, i, b: 0, due: today() });
  }
}
export const boxDue = () => S.box.filter((x) => x.due <= today());
export function boxResult(w, ok) {
  const x = S.box.find((b) => b.w === w);
  if (!x) return;
  if (!ok) { x.b = 0; x.due = addDays(1); return; }
  if (x.b >= BOX_DAYS.length - 1) { S.box = S.box.filter((b) => b !== x); S.learned = (S.learned || 0) + 1; return; } // learned
  x.b++; x.due = addDays(BOX_DAYS[x.b]);
}

/* my texts */
export function addText(t, sentences) {
  const id = 'u' + Date.now().toString(36);
  S.texts.unshift({ id, t: t || 'متن من', s: sentences, created: today() });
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
  S.sessions = S.sessions.slice(0, 100);
}

/* bring over texts made in the first version of Dikte */
const OLD_DEFAULTS = ['سلام و احوالپرسی', 'فصل بهار', 'علم و دانش', 'تاریخ ایران', 'شعر و ادبیات'];
export async function migrateOld() {
  if (S.migrated) return 0;
  S.migrated = true; save();
  try {
    if (!indexedDB.databases) return 0;
    const list = await indexedDB.databases();
    if (!list.some((d) => d.name === 'DikteAppDB')) return 0;
    const d = await new Promise((res, rej) => { const r = indexedDB.open('DikteAppDB'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    if (!d.objectStoreNames.contains('diktas')) { d.close(); return 0; }
    const rows = await new Promise((res) => { const q = d.transaction('diktas').objectStore('diktas').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); });
    d.close();
    let n = 0;
    for (const r of rows) {
      if (!r || !r.text || OLD_DEFAULTS.includes(r.title)) continue;
      const s = splitSentences(r.text);
      if (!s.length || S.texts.some((t) => t.s.join(' ') === s.join(' '))) continue;
      S.texts.push({ id: 'm' + (r.id || n) + Date.now().toString(36), t: r.title || 'متن من', s, created: today() });
      n++;
    }
    save();
    return n;
  } catch (e) { return 0; }
}

export function resetAll() {
  const keep = S.settings;
  Object.assign(S, fresh(), { settings: keep, migrated: true });
  save();
}
