// Dikte 3: German and English spelling practice for Persian speakers.
// Screens: today, dictation, word cards, German articles, my text, history.
import { check, grade, gradeOf, splitSentences, CATS, articleRule, TRICKY } from './check.js';
import { LESSONS, LEVELS, LANGS, ART_NAME, wordsOf } from './lessons.js';
import * as st from './store.js';
import { say, stop, hasVoice } from './speech.js';

const { S } = st;
const $ = (id) => document.getElementById(id);
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROUTES = ['home', 'practice', 'cards', 'art', 'write', 'history'];
const faDate = (iso) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' }); } catch (e) { return iso; } };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ART_COLOR = { der: 'g-der', die: 'g-die', das: 'g-das' };
const KEYS_DE = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
const RULES = [
  ['-ung', 'die', 'die Übung'], ['-heit', 'die', 'die Gesundheit'], ['-keit', 'die', 'die Möglichkeit'], ['-schaft', 'die', 'die Freundschaft'],
  ['-ion', 'die', 'die Information'], ['-tät', 'die', 'die Universität'], ['-chen', 'das', 'das Mädchen'], ['-lein', 'das', 'das Büchlein'],
  ['-um', 'das', 'das Studium'], ['-ling', 'der', 'der Frühling'], ['-ismus', 'der', 'der Tourismus'],
];

let lang = S.settings.lang === 'en' ? 'en' : 'de';
let route = 'home';
let rate = S.settings.rate;
let openHist = null;
let P = null; // dictation in progress
let C = null; // card session in progress
let A = null; // article drill in progress
let cMode = 'mean', cLesson = '';

// A Latin word or sentence inside Persian text.
const lat = (s, l = lang) => '<bdi class="lat" lang="' + l + '">' + esc(s) + '</bdi>';
// A German noun with its article in the article's colour.
const noun = (w) => (w.a ? '<bdi class="noun ' + ART_COLOR[w.a] + '" lang="de"><b>' + w.a + '</b> ' + esc(w.w) + '</bdi>' : lat(w.w, 'en'));
const pickKey = () => 'dikte-pick-' + lang;
let pickId = localStorage.getItem(pickKey()) || lang + '1';

function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2800); }

/* sources: built-in lessons and my texts, for the language in use */
const allSources = () => [
  ...LESSONS.filter((l) => l.lang === lang).map((l) => ({ ...l, kind: 'lesson' })),
  ...S.texts.filter((t) => t.lang === lang).map((t) => ({ ...t, kind: 'text', w: [] })),
];
const source = (id) => allSources().find((x) => x.id === id) || { ...LESSONS.find((l) => l.lang === lang), kind: 'lesson' };
const lessonsOf = () => LESSONS.filter((l) => l.lang === lang);

/* practice day, streak and milestone */
function markPractice() {
  const before = st.streak();
  st.markDay();
  const now = st.streak();
  updateChip();
  return now > before && [3, 7, 14, 30, 60, 100].includes(now) ? now : 0;
}
const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const sayBtn = (text, l, label) => '<button class="sayb" data-say="' + esc(text) + '" data-sl="' + l + '" aria-label="' + esc(label || 'گوش کن') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4zM16 9a4 4 0 010 6M19 6a8 8 0 010 12"/></svg></button>';
const keybar = () => (lang === 'de' ? '<div class="keys" role="group" aria-label="حروف ویژه آلمانی">' + KEYS_DE.map((k) => '<button type="button" data-key="' + k + '" lang="de" aria-label="نوشتن ' + k + '">' + k + '</button>').join('') + '</div>' : '');
const stampHtml = (g) => '<div class="stamp" role="img" aria-label="نمره ' + fa(g) + ' از ۲۰"><div><b>' + fa(g) + '</b><small>از ۲۰</small></div></div>';
const headFor = (g) => (g >= 19 ? 'آفرین! تقریباً بی‌غلط' : g >= 16 ? 'خیلی خوب بود' : g >= 12 ? 'خوب بود، کمی تمرین بیشتر' : 'تمرین بیشتر، نمره بهتر');
const medalHtml = (m) => (m ? '<p class="medal" role="status">' + fa(m) + ' روز پشت سر هم! رکورد تازه‌ای ساختی.</p>' : '');

/* ---------- today ---------- */
function renderHome() {
  const L = source(pickId);
  $('hKicker').textContent = 'دیکته ' + LANGS[lang].name;
  $('hTitle').textContent = L.t;
  $('hMeta').textContent = (L.kind === 'lesson' ? 'سطح ' + LEVELS[L.lv] : 'متن خودم') + ' · ' + fa(L.s.length) + ' جمله · متن پنهان است تا خودت بشنوی';
  $('hLines').setAttribute('lang', lang);
  $('hLines').innerHTML = L.s.map((s) => '<p>' + esc(s) + '</p>').join('');
  $('hLines').classList.remove('peek'); $('peekBtn').setAttribute('aria-pressed', 'false');
  const chip = (x) => '<button aria-pressed="' + (x.id === L.id) + '" data-pick="' + x.id + '">' + esc(x.t) + '</button>';
  let h = '';
  for (const lv of [1, 2, 3]) {
    const ls = lessonsOf().filter((l) => l.lv === lv);
    if (ls.length) h += '<h3>' + LEVELS[lv] + '</h3><div class="lessons">' + ls.map(chip).join('') + '</div>';
  }
  const mine = S.texts.filter((t) => t.lang === lang);
  h += '<h3>متن‌های من</h3><div class="lessons">' + mine.map(chip).join('') + '<a class="addtext" href="#write">+ ساختن متن خودم</a></div>';
  $('pick').innerHTML = h;

  // last 7 days, today last
  const names = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
  const days = new Set(S.days);
  let wk = '';
  for (let k = 6; k >= 0; k--) {
    const d = new Date(); d.setDate(d.getDate() - k);
    const iso = st.today(d);
    wk += '<div><i class="' + (days.has(iso) ? 'done ' : '') + (k === 0 ? 'today' : '') + '"></i>' + names[d.getDay()] + '</div>';
  }
  $('week').innerHTML = wk;
  const done = days.has(st.today()), cur = st.streak(), best = st.bestStreak();
  $('goal').innerHTML = done
    ? '<b class="okc">تمرین امروز انجام شد.</b> فردا هم تمرین کن تا زنجیره ' + fa(cur + 1) + ' روزه شود.'
    : (cur ? 'امروز یک تمرین بکن تا زنجیره ' + fa(cur) + ' روزه‌ات نشکند.' : 'امروز یک تمرین بکن و زنجیره را شروع کن.');
  $('weekStats').innerHTML = '<span>زنجیره: <b>' + fa(cur) + '</b> روز</span><span>بهترین: <b>' + fa(best) + '</b> روز</span><span>همه تمرین‌ها: <b>' + fa(S.sessions.length) + '</b></span>';

  // today's plan
  const t = st.today();
  const dictDone = S.sessions.some((x) => x.date === t && x.lang === lang && (x.kind === 'dict' || x.kind === 'review'));
  const cardsDue = wordsOf(lang).filter((w) => st.cardDue(w.key)).length;
  const row = (ok, title, sub, btn, act) => '<div class="prow' + (ok ? ' ok' : '') + '"><i aria-hidden="true">' + (ok ? '✓' : '') + '</i><div><b>' + title + '</b><small>' + sub + '</small></div>' + (btn ? '<button class="ghost sm" ' + act + '>' + btn + '</button>' : '') + '</div>';
  let plan = row(dictDone, 'یک دیکته', dictDone ? 'امروز نوشتی.' : 'درس «' + esc(L.t) + '»', dictDone ? '' : 'شروع', 'data-act="startPick"');
  plan += row(!cardsDue, 'کارت‌های معنی', cardsDue ? fa(cardsDue) + ' کارت منتظر است.' : 'برای امروز تمام شد.', cardsDue ? 'مرور' : '', 'data-go="cards"');
  if (lang === 'de') {
    const nouns = wordsOf('de').filter((w) => w.a);
    const weak = nouns.filter((w) => { const a = S.arts[w.key]; return !a || a.bad >= a.ok; }).length;
    plan += row(!weak, 'آرتیکل‌ها', weak ? fa(weak) + ' اسم هنوز محکم نشده.' : 'همه را بلدی.', weak ? 'تمرین' : '', 'data-go="art"');
  }
  $('plan').innerHTML = plan;

  // mistakes
  const m = S.mist[lang] || {};
  const cats = CATS[lang];
  const total = cats.reduce((a, c) => a + (m[c.k] || 0), 0);
  $('mistSub').textContent = total ? 'سه نوع اشتباهی که بیشتر داری. همه در کارنامه است.' : 'بعد از اولین دیکته، نوع اشتباه‌هایت اینجا می‌آید.';
  $('mistMini').innerHTML = total ? mistRows([...cats].sort((a, b) => (m[b.k] || 0) - (m[a.k] || 0)).slice(0, 3), m) : '';

  // review box
  const mine2 = st.boxOf(lang);
  const due = st.boxDue(lang).length;
  const bx = [0, 1, 2, 3, 4].map((b) => mine2.filter((x) => x.b === b).length);
  const bm = Math.max(1, ...bx);
  $('box').innerHTML = bx.map((n, i) => '<div><span style="height:' + Math.max(6, n / bm * 70) + 'px"></span>خانه ' + fa(i + 1) + '</div>').join('');
  $('boxSub').textContent = mine2.length
    ? (due ? fa(due) + ' کلمه امروز منتظر است.' : 'امروز کلمه‌ای برای نوشتن دوباره نیست.') + ' کلمه‌های غلط به خانه ۱ می‌روند و با هر درست‌نوشتن جلو می‌روند.'
    : 'هنوز خالی است. کلمه‌هایی که در دیکته غلط بنویسی اینجا می‌آیند تا دوباره بنویسی.';
  $('reviewMini').hidden = !due;
}
function mistRows(list, m) {
  const mx = Math.max(1, ...list.map((c) => m[c.k] || 0));
  return list.map((c) => '<div class="famrow"><div><b lang="' + lang + '">' + esc(c.l) + '</b></div><div><small>' + c.name + '</small><div class="bar"><span style="width:' + ((m[c.k] || 0) / mx * 100) + '%"></span></div></div><strong>' + fa(m[c.k] || 0) + '</strong></div>').join('');
}

/* ---------- dictation ---------- */
function startSession(src, kind) {
  stop();
  P = { lang, title: src.t, id: src.id, kind: kind || 'dict', s: src.s, w: src.w || [], i: 0, phase: 'listen', ans: [], res: [], noVoice: false, saved: false };
  go('practice');
}
function startReview() {
  const words = st.boxDue(lang).slice(0, 10).map((x) => x.w);
  if (!words.length) { toast('امروز کلمه‌ای برای نوشتن دوباره نیست'); return; }
  startSession({ t: 'نوشتن دوباره کلمه‌ها', id: 'review', s: words }, 'review');
}
function renderDots(el, n, i, res, done) {
  el.innerHTML = Array.from({ length: n }, (_, k) => { const r = res[k]; return '<i class="' + (k === i && !done ? 'cur' : r ? (r.ok === false || r.lost ? 'bad' : 'done') : '') + '"></i>'; }).join('');
}
function markup(r) {
  return r.words.map((w, i) => {
    const d = 'style="animation-delay:' + (i * 0.07).toFixed(2) + 's"';
    if (w.k === 'ok') return '<span class="w ok" ' + d + '><span class="u">' + esc(w.u) + '</span></span>';
    if (w.k === 'extra') return '<span class="w extra" ' + d + '><span class="u">' + esc(w.u) + '</span></span>';
    if (w.k === 'miss') return '<span class="w miss" ' + d + '><span class="u">⁁' + esc(w.t) + '</span></span>';
    const c = [...w.t].map((ch, j) => (w.marks.includes(j) ? '<em>' + esc(ch) + '</em>' : esc(ch))).join('');
    return '<span class="w ' + (w.k === 'half' ? 'half' : 'bad') + '" ' + d + '><span class="u">' + esc(w.u) + '</span><span class="c">' + c + '</span></span>';
  }).join(' ');
}
const fixBox = (r, l, label) => '<div class="fix hand" dir="ltr" lang="' + l + '" role="img" aria-label="تصحیح: ' + esc(label) + '">' + markup(r) + '</div>';
const tipsBox = (r) => (r.tips.length
  ? '<div class="tips">' + r.tips.map((t, i) => '<div class="tip" style="animation-delay:' + (0.3 + i * 0.1).toFixed(1) + 's"><span class="l" dir="ltr">' + esc(t.l) + '</span><p>' + esc(t.m) + '</p></div>').join('') + '</div>'
  : '<div class="allgood"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>بی‌غلط نوشتی!</div>');
// Words of the lesson that appear in this sentence, with article colour and meaning.
function wordsIn(sentence, words) {
  const s = sentence.toLowerCase();
  const found = words.filter((w) => new RegExp('(^|[^a-zäöüß])' + w.w.toLowerCase() + '([^a-zäöüß]|$)').test(s) || (w.p && s.includes(w.p.split(' ').pop().toLowerCase())));
  if (!found.length) return '';
  return '<div class="inwords"><h3>کلمه‌های این جمله</h3><div class="chips">' + found.map((w) => '<button class="wchip" data-say="' + esc(w.full) + '" data-sl="' + P.lang + '">' + noun(w) + '<span>' + esc(w.fa) + '</span></button>').join('') + '</div></div>';
}
function renderPractice() {
  if (!P) {
    $('pTitle').textContent = 'دیکته ' + LANGS[lang].name; $('dots').innerHTML = '';
    $('pBody').innerHTML = '<p class="empty">هنوز دیکته‌ای شروع نکرده‌ای.</p><div class="actions"><button class="big" data-act="startPick">شروع دیکته امروز</button></div>';
    return;
  }
  $('pTitle').textContent = P.title; renderDots($('dots'), P.s.length, P.i, P.res, P.phase === 'done');
  const b = $('pBody');
  if (P.phase === 'done') { renderResult(b); return; }
  const unit = P.kind === 'review' ? 'کلمه' : 'جمله';
  const player = '<div class="player"><button class="play" data-act="play" aria-label="پخش ' + unit + '">' + playIcon + '</button><div class="wave" id="wave" aria-hidden="true">' + '<i></i>'.repeat(12) + '</div><div class="seg" role="group" aria-label="سرعت">' + [[0.7, 'آرام'], [1, 'عادی']].map(([v, t]) => '<button data-rate="' + v + '" aria-pressed="' + (rate === v) + '">' + t + '</button>').join('') + '</div><span class="kbd">' + unit + ' ' + fa(P.i + 1) + ' از ' + fa(P.s.length) + '</span></div>';
  const nv = P.noVoice ? '<p class="note"><b>این دستگاه صدای ' + LANGS[P.lang].name + ' ندارد.</b> بهتر است یک نفر ' + unit + ' را بلند بخواند. اگر تنها هستی، ' + unit + ' را چند ثانیه نشان می‌دهیم: <button class="ghost sm" data-act="flash">نشان بده</button><span id="flash" class="flash lat" dir="ltr" aria-live="polite"></span></p>' : '';
  if (P.phase === 'listen') {
    b.innerHTML = player + nv + '<label for="ans" class="kbd">چیزی که می‌شنوی را به ' + LANGS[P.lang].name + ' بنویس</label><textarea id="ans" class="answer" dir="ltr" lang="' + P.lang + '" placeholder="' + (P.lang === 'de' ? 'Hier schreiben…' : 'Write here…') + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">' + esc(P.ans[P.i] || '') + '</textarea>' + keybar() + '<div class="actions"><button class="big" data-act="check">تصحیح کن</button><span class="kbd">Enter برای تصحیح</span></div>';
    const a = $('ans');
    a.addEventListener('input', () => { P.ans[P.i] = a.value; });
    a.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doCheck(); } });
    return;
  }
  const r = P.res[P.i];
  b.innerHTML = player + fixBox(r, P.lang, P.s[P.i]) + tipsBox(r) + (P.kind === 'dict' ? wordsIn(P.s[P.i], P.wl || (P.wl = wordsOfSource())) : '') + '<div class="actions"><button class="big" data-act="next">' + (P.i < P.s.length - 1 ? unit + ' بعد' : 'دیدن نمره') + '</button><button class="ghost" data-act="retry">دوباره بنویس</button></div>';
  b.querySelector('[data-act=next]').focus({ preventScroll: true });
}
const wordsOfSource = () => (LESSONS.some((l) => l.id === P.id) ? wordsOf(P.lang, P.id) : wordsOf(P.lang));
function renderResult(b) {
  const lost = P.res.reduce((a, r) => a + r.lost, 0);
  const g = grade(lost);
  const wrong = [...new Set(P.res.flatMap((r) => r.wrong.map((x) => x.w)))];
  const msg = P.kind === 'review'
    ? (wrong.length ? 'کلمه‌های غلط دوباره به خانه ۱ برگشتند.' : 'همه کلمه‌ها یک خانه جلو رفتند.')
    : (wrong.length ? fa(wrong.length) + ' کلمه به جعبه مرور رفت تا دوباره بنویسی.' : 'هیچ کلمه‌ای به جعبه مرور نرفت.');
  const isLesson = LESSONS.some((l) => l.id === P.id);
  b.innerHTML = '<div class="result">' + stampHtml(g) + '<h2 class="disp">' + headFor(g) + '</h2><p>' + msg + ' زنجیره‌ات ' + fa(st.streak()) + ' روزه است.</p>' + medalHtml(P.milestone) + (wrong.length ? '<div class="words lat" dir="ltr" style="justify-content:center;margin-bottom:18px">' + wrong.map((w) => '<span>' + esc(w) + '</span>').join('') + '</div>' : '') + '<div class="actions" style="justify-content:center"><button class="big" data-act="again">دوباره همین</button>' + (isLesson ? '<button class="ghost" data-act="lessonCards">کارت‌های معنی همین درس</button>' : '') + '<a class="ghost" href="#home">امروز</a></div></div>';
}
function doCheck() {
  const a = $('ans');
  const v = (a ? a.value : '').trim();
  if (!v) { toast('اول بشنو و بنویس'); if (a) a.focus(); return; }
  stop();
  P.ans[P.i] = v;
  P.res[P.i] = check(v, P.s[P.i], P.lang);
  P.phase = 'checked';
  transition(renderPractice);
}
function finish() {
  P.phase = 'done';
  if (P.saved) return;
  P.saved = true;
  const lost = P.res.reduce((a, r) => a + r.lost, 0);
  for (const r of P.res) st.addMist(P.lang, r.fam);
  if (P.kind === 'review') P.s.forEach((w, i) => st.boxResult(w, P.lang, P.res[i].lost === 0));
  else st.boxAdd(P.res.flatMap((r) => r.wrong), P.lang);
  P.milestone = markPractice();
  st.addSession({ id: Date.now().toString(36), date: st.today(), lang: P.lang, kind: P.kind, title: P.title, lost, grade: grade(lost), items: P.s.map((s, i) => ({ s, a: P.ans[i] || '' })) });
  st.save();
}
async function play() {
  if (!P) return;
  const w = $('wave'); if (w) w.classList.add('on');
  const how = await say(P.s[P.i], P.lang, rate);
  const w2 = $('wave'); if (w2) w2.classList.remove('on');
  if (how === 'none' && !P.noVoice) { P.noVoice = true; renderPractice(); }
  const a = $('ans'); if (a) a.focus({ preventScroll: true });
}

/* ---------- word cards ---------- */
function cardPool() { return wordsOf(lang, cLesson || undefined); }
function startCards(all) {
  stop();
  const pool = cardPool();
  let list = pool.filter((w) => st.cardDue(w.key)).sort((x, y) => ((st.cardOf(x.key) || { b: -1 }).b - (st.cardOf(y.key) || { b: -1 }).b));
  if (all || !list.length) list = shuffle(pool);
  list = list.slice(0, 12);
  if (!list.length) { toast('کارتی پیدا نشد'); return; }
  C = { lang, mode: cMode, list, i: 0, flipped: false, res: [], phase: 'go', ans: '', saved: false, title: cLesson ? source(cLesson).t : 'همه کلمه‌ها' };
  transition(renderCards);
  setTimeout(() => { if (C && C.mode === 'mean') say(C.list[0].full, C.lang, rate); }, 400);
}
function renderCards() {
  const b = $('cBody');
  if (!C || C.lang !== lang) {
    C = null;
    $('cDots').innerHTML = '';
    const pool = cardPool();
    const due = pool.filter((w) => st.cardDue(w.key)).length;
    const known = pool.filter((w) => (st.cardOf(w.key) || {}).b >= 3).length;
    const chips = '<button aria-pressed="' + (!cLesson) + '" data-clesson="">همه درس‌ها</button>' + lessonsOf().map((l) => '<button aria-pressed="' + (cLesson === l.id) + '" data-clesson="' + l.id + '">' + esc(l.t) + '</button>').join('');
    b.innerHTML = '<div class="paper"><div class="in"><h2 class="disp big2">معنی کلمه‌ها را با کارت یاد بگیر</h2>' +
      '<p class="sub">هر کارت یک کلمه ' + LANGS[lang].name + ' است' + (lang === 'de' ? ' با آرتیکلش' : '') + '. کارتی که بلد باشی دیرتر برمی‌گردد و کارتی که بلد نباشی فردا دوباره می‌آید.</p>' +
      '<div class="cstats"><div><b>' + fa(due) + '</b><small>کارت امروز</small></div><div><b>' + fa(known) + '</b><small>کارت محکم</small></div><div><b>' + fa(pool.length) + '</b><small>همه کارت‌ها</small></div></div>' +
      '<h3 class="h3">چطور تمرین کنی؟</h3><div class="seg wide" role="group" aria-label="نوع تمرین"><button data-cmode="mean" aria-pressed="' + (cMode === 'mean') + '">کلمه را ببین، معنی را بگو</button><button data-cmode="write" aria-pressed="' + (cMode === 'write') + '">معنی را ببین، کلمه را بنویس</button></div>' +
      '<h3 class="h3">از کدام درس؟</h3><div class="lessons">' + chips + '</div>' +
      '<div class="actions" style="margin-top:22px"><button class="big" data-act="cardsStart">' + playIcon + (due ? 'شروع ' + fa(Math.min(12, due)) + ' کارت' : 'تمرین دوباره کارت‌ها') + '</button>' + (due ? '<button class="ghost" data-act="cardsAll">تمرین همه، حتی کارت‌های محکم</button>' : '') + '</div></div></div>';
    return;
  }
  renderDots($('cDots'), C.list.length, C.i, C.res, C.phase === 'done');
  if (C.phase === 'done') { renderCardsResult(b); return; }
  const w = C.list[C.i];
  const count = '<span class="kbd">کارت ' + fa(C.i + 1) + ' از ' + fa(C.list.length) + '</span>';
  if (C.mode === 'mean') {
    const front = '<div class="face front"><span class="badge">' + LANGS[C.lang].native + '</span><div class="cword hand">' + noun(w) + '</div>' + (w.p ? '' : '') + '<span class="kbd">بزن تا معنی را ببینی</span></div>';
    const back = '<div class="face back"><span class="badge">معنی</span><div class="cmean">' + esc(w.fa) + '</div><div class="cword sm hand">' + noun(w) + '</div>' + (w.p ? '<p class="cplural">جمع: ' + lat(w.p, 'de') + '</p>' : '') + (w.ex ? '<p class="cex" dir="ltr" lang="' + C.lang + '">' + exHtml(w) + '</p>' : '') + '</div>';
    b.innerHTML = '<div class="cardstage"><button class="flip' + (C.flipped ? ' on' : '') + '" data-act="flip" aria-label="' + (C.flipped ? 'معنی: ' + esc(w.fa) : 'کارت: ' + esc(w.full) + '. برای دیدن معنی بزن') + '">' + front + back + '</button>' +
      '<div class="cbar">' + sayBtn(w.full, C.lang, 'شنیدن ' + w.full) + count + '</div>' +
      (C.flipped ? '<div class="actions center"><button class="ghost no" data-act="cardNo">بلد نبودم</button><button class="big yes" data-act="cardYes">بلد بودم</button></div>' : '<div class="actions center"><button class="big" data-act="flip">دیدن معنی</button></div>') +
      '<p class="kbd center">میانبر: فاصله برای برگرداندن، ۱ بلد نبودم، ۲ بلد بودم</p></div>';
    return;
  }
  // write mode: meaning shown, learner writes the word
  if (!C.flipped) {
    b.innerHTML = '<div class="paper"><div class="in"><div class="cask"><span class="badge">معنی</span><div class="cmean">' + esc(w.fa) + '</div>' + sayBtn(w.full, C.lang, 'شنیدن کلمه') + '</div>' +
      '<label for="cAns" class="kbd">کلمه ' + LANGS[C.lang].name + ' را بنویس' + (C.lang === 'de' && w.a ? '، با آرتیکلش (der، die یا das)' : '') + '</label>' +
      '<input id="cAns" class="answer one" dir="ltr" lang="' + C.lang + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="' + esc(C.ans) + '">' + keybar() +
      '<div class="actions"><button class="big" data-act="cardCheck">تصحیح کن</button>' + count + '</div></div></div>';
    const a = $('cAns');
    a.addEventListener('input', () => { C.ans = a.value; });
    a.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); cardCheck(); } });
    setTimeout(() => a.focus({ preventScroll: true }), 60);
    return;
  }
  const r = C.res[C.i].r;
  b.innerHTML = '<div class="paper"><div class="in"><div class="cask"><span class="badge">معنی</span><div class="cmean">' + esc(w.fa) + '</div>' + sayBtn(w.full, C.lang, 'شنیدن کلمه') + '</div>' + fixBox(r, C.lang, w.full) + tipsBox(r) +
    (w.p ? '<p class="cplural">جمع: ' + lat(w.p, 'de') + '</p>' : '') + (w.ex ? '<p class="cex" dir="ltr" lang="' + C.lang + '">' + exHtml(w) + '</p>' : '') +
    '<div class="actions"><button class="big" data-act="cardNext">' + (C.i < C.list.length - 1 ? 'کارت بعد' : 'دیدن نمره') + '</button>' + count + '</div></div></div>';
  b.querySelector('[data-act=cardNext]').focus({ preventScroll: true });
}
function exHtml(w) {
  const re = new RegExp('(' + w.w + ')', 'i');
  return esc(w.ex).replace(re, '<mark>$1</mark>');
}
function cardAnswer(ok) {
  if (!C || C.phase !== 'go') return;
  const w = C.list[C.i];
  if (!C.res[C.i]) C.res[C.i] = { ok, lost: ok ? 0 : 1 };
  st.cardResult(w.key, ok);
  if (C.lang === 'de' && w.a && C.mode === 'write') st.artResult(w.key, C.res[C.i].artOk !== false);
  st.save();
  nextCard();
}
function nextCard() {
  stop();
  if (C.i < C.list.length - 1) { C.i++; C.flipped = false; C.ans = ''; transition(renderCards); if (C.mode === 'mean') setTimeout(() => { if (C && C.phase === 'go') say(C.list[C.i].full, C.lang, rate); }, 350); }
  else finishCards();
}
function cardCheck() {
  const a = $('cAns');
  const v = (a ? a.value : '').trim();
  if (!v) { toast('اول کلمه را بنویس'); if (a) a.focus(); return; }
  const w = C.list[C.i];
  const r = check(v, w.full, C.lang);
  const ok = r.lost === 0;
  const artOk = !(r.fam && r.fam.art);
  C.res[C.i] = { ok, lost: ok ? 0 : 1, r, artOk };
  st.addMist(C.lang, r.fam);
  C.flipped = true;
  transition(renderCards);
  say(w.full, C.lang, rate);
}
function finishCards() {
  C.phase = 'done';
  if (!C.saved) {
    C.saved = true;
    const right = C.res.filter((r) => r && r.ok).length;
    const g = gradeOf(right, C.list.length);
    C.milestone = markPractice();
    st.addSession({ id: Date.now().toString(36), date: st.today(), lang: C.lang, kind: 'cards', title: 'کارت‌ها: ' + C.title, lost: C.list.length - right, grade: g, items: C.list.map((w, i) => ({ s: w.full, fa: w.fa, a: w.a || '', ok: !!(C.res[i] && C.res[i].ok) })) });
    st.save();
  }
  transition(renderCards);
}
function renderCardsResult(b) {
  const right = C.res.filter((r) => r && r.ok).length;
  const g = gradeOf(right, C.list.length);
  const miss = C.list.filter((_, i) => !(C.res[i] && C.res[i].ok));
  b.innerHTML = '<div class="paper"><div class="in"><div class="result">' + stampHtml(g) + '<h2 class="disp">' + headFor(g) + '</h2><p>' + fa(right) + ' کارت از ' + fa(C.list.length) + ' را بلد بودی. کارت‌هایی که بلد نبودی فردا دوباره می‌آیند.</p>' + medalHtml(C.milestone) +
    (miss.length ? '<div class="chips center">' + miss.map((w) => '<button class="wchip" data-say="' + esc(w.full) + '" data-sl="' + C.lang + '">' + noun(w) + '<span>' + esc(w.fa) + '</span></button>').join('') + '</div>' : '') +
    '<div class="actions center"><button class="big" data-act="cardsAgain">دوباره</button><button class="ghost" data-act="cardsSetup">انتخاب درس دیگر</button><a class="ghost" href="#home">امروز</a></div></div></div></div>';
}

/* ---------- German articles ---------- */
function nounPool() { return wordsOf('de').filter((w) => w.a); }
function startArts(hard) {
  stop();
  const pool = nounPool();
  const score = (w) => { const a = S.arts[w.key]; return a ? a.bad - a.ok : 0.5; };
  let list = hard ? pool.filter((w) => (S.arts[w.key] || {}).bad > 0) : pool;
  list = shuffle(list).sort((x, y) => score(y) - score(x)).slice(0, 10);
  list = shuffle(list);
  if (!list.length) { toast('اسمی پیدا نشد'); return; }
  A = { list, i: 0, phase: 'ask', res: [], saved: false, hard };
  transition(renderArt);
}
function renderArt() {
  const b = $('aBody');
  $('aSide').hidden = lang !== 'de';
  if (lang !== 'de') {
    $('aDots').innerHTML = '';
    b.innerHTML = '<div class="paper"><div class="in"><h2 class="disp big2">آرتیکل فقط در آلمانی است</h2><p class="sub">در انگلیسی همه اسم‌ها فقط ' + lat('the', 'en') + ' دارند. برای تمرین der، die و das زبان را آلمانی کن.</p><div class="actions"><button class="big" data-lang-go="de">رفتن به آلمانی</button></div></div></div>';
    return;
  }
  renderArtSide();
  if (!A) {
    $('aDots').innerHTML = '';
    const pool = nounPool();
    const seen = pool.filter((w) => S.arts[w.key]);
    const right = seen.reduce((a, w) => a + S.arts[w.key].ok, 0), all = seen.reduce((a, w) => a + S.arts[w.key].ok + S.arts[w.key].bad, 0);
    const hard = pool.filter((w) => (S.arts[w.key] || {}).bad > 0).length;
    b.innerHTML = '<div class="paper"><div class="in"><h2 class="disp big2">هر اسم را با آرتیکلش حفظ کن</h2><p class="sub">یک اسم می‌بینی و صدایش را می‌شنوی. درست را انتخاب کن: ' + lat('der', 'de') + ' یا ' + lat('die', 'de') + ' یا ' + lat('das', 'de') + '. جواب درست را با رنگش می‌بینی و بلند می‌شنوی تا در ذهنت بماند.</p>' +
      '<div class="cstats"><div><b>' + fa(pool.length) + '</b><small>اسم در درس‌ها</small></div><div><b>' + (all ? fa(Math.round(right / all * 100)) + '٪' : '–') + '</b><small>جواب درست تا حالا</small></div><div><b>' + fa(hard) + '</b><small>اسم سخت</small></div></div>' +
      '<div class="actions"><button class="big" data-act="artStart">' + playIcon + 'شروع ۱۰ اسم</button>' + (hard ? '<button class="ghost" data-act="artHard">فقط اسم‌های سخت من</button>' : '') + '</div></div></div>';
    return;
  }
  renderDots($('aDots'), A.list.length, A.i, A.res, A.phase === 'done');
  if (A.phase === 'done') { renderArtResult(b); return; }
  const w = A.list[A.i];
  const r = A.res[A.i];
  const rule = articleRule(w.w);
  const btns = ['der', 'die', 'das'].map((a, k) => {
    let cls = 'abtn ' + ART_COLOR[a];
    if (r) cls += a === w.a ? ' right' : a === r.pick ? ' wrong' : ' dim';
    return '<button class="' + cls + '" data-art="' + a + '"' + (r ? ' disabled' : '') + ' aria-label="' + a + '، ' + ART_NAME[a] + '"><b lang="de">' + a + '</b><small>' + ART_NAME[a] + ' · ' + fa(k + 1) + '</small></button>';
  }).join('');
  let after = '';
  if (r) {
    after = '<div class="aafter ' + (r.ok ? 'ok' : 'bad') + '" role="status"><b>' + (r.ok ? 'درست است!' : 'آرتیکل درست ' + lat(w.a, 'de') + ' است.') + '</b>' +
      (w.p ? '<p>جمع: ' + lat(w.p, 'de') + ' (جمع همه اسم‌ها ' + lat('die', 'de') + ' است)</p>' : '') +
      (rule ? '<p>قاعده: اسم‌هایی که به ' + lat(rule.end, 'de') + ' ختم می‌شوند همیشه ' + lat(rule.a, 'de') + ' هستند.</p>' : (r.ok ? '' : '<p>این اسم قاعده ساده‌ای ندارد. با رنگش حفظش کن: ' + noun(w) + '</p>')) +
      '</div><div class="actions center"><button class="big" data-act="artNext">' + (A.i < A.list.length - 1 ? 'اسم بعد' : 'دیدن نمره') + '</button></div>';
  }
  const shown = r ? '<span class="slot ' + ART_COLOR[w.a] + '">' + w.a + '</span>' : '<span class="slot q">؟</span>';
  b.innerHTML = '<div class="paper"><div class="in"><div class="astage' + (r ? ' ' + ART_COLOR[w.a] + ' done' : '') + '"><div class="aword hand" dir="ltr" lang="de">' + shown + ' ' + esc(w.w) + '</div><p class="ameaning">' + esc(w.fa) + '</p>' + sayBtn(r ? w.full : w.w, 'de', 'شنیدن اسم') + '</div>' +
    '<div class="abtns" role="group" aria-label="انتخاب آرتیکل">' + btns + '</div>' + after + '<p class="kbd center">اسم ' + fa(A.i + 1) + ' از ' + fa(A.list.length) + ' · میانبر: ۱، ۲، ۳</p></div></div>';
  if (r) b.querySelector('[data-act=artNext]').focus({ preventScroll: true });
}
function artPick(a) {
  if (!A || A.phase !== 'ask' || A.res[A.i]) return;
  const w = A.list[A.i];
  const ok = a === w.a;
  A.res[A.i] = { ok, pick: a, lost: ok ? 0 : 1 };
  st.artResult(w.key, ok);
  if (!ok) st.addMist('de', { art: 1 });
  st.save();
  transition(renderArt);
  say(w.full, 'de', rate);
}
function artNext() {
  stop();
  if (A.i < A.list.length - 1) { A.i++; transition(renderArt); setTimeout(() => { if (A && A.phase === 'ask') say(A.list[A.i].w, 'de', rate); }, 300); return; }
  A.phase = 'done';
  if (!A.saved) {
    A.saved = true;
    const right = A.res.filter((r) => r.ok).length;
    A.milestone = markPractice();
    st.addSession({ id: Date.now().toString(36), date: st.today(), lang: 'de', kind: 'art', title: 'آرتیکل‌ها', lost: A.list.length - right, grade: gradeOf(right, A.list.length), items: A.list.map((w, i) => ({ s: w.full, fa: w.fa, a: w.a, ok: A.res[i].ok, pick: A.res[i].pick })) });
    st.save();
  }
  transition(renderArt);
}
function renderArtResult(b) {
  const right = A.res.filter((r) => r.ok).length;
  const g = gradeOf(right, A.list.length);
  const miss = A.list.filter((_, i) => !A.res[i].ok);
  b.innerHTML = '<div class="paper"><div class="in"><div class="result">' + stampHtml(g) + '<h2 class="disp">' + headFor(g) + '</h2><p>' + fa(right) + ' آرتیکل از ' + fa(A.list.length) + ' درست بود.' + (miss.length ? ' این‌ها را با رنگشان حفظ کن:' : '') + '</p>' + medalHtml(A.milestone) +
    (miss.length ? '<div class="chips center">' + miss.map((w) => '<button class="wchip" data-say="' + esc(w.full) + '" data-sl="de">' + noun(w) + '<span>' + esc(w.fa) + '</span></button>').join('') + '</div>' : '') +
    '<div class="actions center"><button class="big" data-act="artStart">۱۰ اسم دیگر</button>' + (miss.length ? '<button class="ghost" data-act="artHard">فقط اسم‌های سخت</button>' : '') + '<a class="ghost" href="#home">امروز</a></div></div></div></div>';
}
function renderArtSide() {
  $('artRules').innerHTML = RULES.map(([end, a, ex]) => '<div class="rule ' + ART_COLOR[a] + '"><b dir="ltr" lang="de">' + end + '</b><span>' + lat(a, 'de') + '</span><small dir="ltr" lang="de">' + ex + '</small></div>').join('');
  const hard = nounPool().filter((w) => (S.arts[w.key] || {}).bad > 0).sort((x, y) => (S.arts[y.key].bad - S.arts[y.key].ok) - (S.arts[x.key].bad - S.arts[x.key].ok)).slice(0, 12);
  $('hardArts').innerHTML = hard.length ? hard.map((w) => '<button class="wchip" data-say="' + esc(w.full) + '" data-sl="de">' + noun(w) + '<span>' + esc(w.fa) + '</span></button>').join('') : '<p class="empty">هنوز اسم سختی نداری.</p>';
}

/* ---------- my text ---------- */
function renderWrite() {
  $('wTitle').textContent = 'دیکته ' + LANGS[lang].name + ' خودت را بساز';
  $('wSub').textContent = 'متن ' + LANGS[lang].name + ' را بنویس یا از کتاب بچسبان. دیکته جمله‌ها را جدا می‌کند و حروف سخت را نشان می‌دهد.';
  $('tText').setAttribute('lang', lang);
  $('tText').placeholder = lang === 'de' ? 'Schreib hier deinen Text…' : 'Type or paste your text here…';
  renderPreview();
  const mine = S.texts.filter((t) => t.lang === lang);
  $('myTexts').innerHTML = mine.length ? mine.map((t) => '<div class="item"><div class="head"><h3>' + esc(t.t) + '</h3><span class="small muted">' + fa(t.s.length) + ' جمله</span><div class="actions"><button class="ghost sm" data-play-text="' + t.id + '">تمرین</button><button class="ghost sm danger" data-del="' + t.id + '" aria-label="پاک کردن ' + esc(t.t) + '">پاک کن</button></div></div></div>').join('') : '<p class="empty">هنوز متن ' + LANGS[lang].name + ' نساخته‌ای.</p>';
}
function renderPreview() {
  const ss = splitSentences($('tText').value);
  let hard = 0;
  const re = new RegExp(TRICKY[lang].source, TRICKY[lang].flags);
  const prev = ss.map((s) => esc(s).replace(re, (m) => { hard++; return '<mark>' + m + '</mark>'; })).join('<br>');
  $('tPrev').innerHTML = prev || '<p class="empty" dir="rtl">متنی نوشته نشده.</p>';
  $('tStats').textContent = fa(ss.length) + ' جمله · ' + fa(hard) + ' جای سخت (قرمز)' + (lang === 'de' ? '، مثل ä ö ü ß و ie' : '، مثل حرف بی‌صدا و حرف دوتایی');
  $('tSave').disabled = $('tSaveOnly').disabled = !ss.length;
}
function saveText(andPractice) {
  const ss = splitSentences($('tText').value);
  if (!ss.length) { toast('اول متنی بنویس'); return; }
  const id = st.addText($('tName').value.trim(), ss, lang);
  $('tName').value = ''; $('tText').value = '';
  pickId = id; localStorage.setItem(pickKey(), id);
  if (andPractice) startSession(source(id));
  else { renderWrite(); toast('ذخیره شد'); }
}

/* ---------- history ---------- */
const KIND = { dict: 'دیکته', review: 'نوشتن دوباره', cards: 'کارت', art: 'آرتیکل' };
const LTAG = { de: 'آلمانی', en: 'انگلیسی', fa: 'فارسی (نسخه قبل)' };
function renderHistory() {
  const ss = S.sessions;
  const last10 = ss.slice(0, 10), prev10 = ss.slice(10, 20);
  const mean = (a) => a.reduce((x, y) => x + y.grade, 0) / a.length;
  const avg = ss.length ? Math.round(mean(last10) * 4) / 4 : 0;
  const trend = prev10.length >= 3 ? Math.round((mean(last10) - mean(prev10)) * 4) / 4 : null;
  const arts = Object.values(S.arts);
  const aOk = arts.reduce((a, x) => a + x.ok, 0), aAll = arts.reduce((a, x) => a + x.ok + x.bad, 0);
  $('stats').innerHTML =
    stat(fa(st.streak()), 'روز پشت سر هم') +
    stat(fa(st.bestStreak()), 'بهترین زنجیره') +
    stat(ss.length ? fa(avg) : '–', 'میانگین نمره، ۱۰ تمرین آخر' + (trend ? '<br><span class="' + (trend > 0 ? 'okc' : 'redc') + '">' + (trend > 0 ? '▲ ' : '▼ ') + fa(Math.abs(trend)) + ' نسبت به قبل</span>' : '')) +
    stat(fa(ss.length), 'تمرین انجام‌شده') +
    stat(fa(S.learned || 0), 'کلمه یادگرفته') +
    stat(aAll ? fa(Math.round(aOk / aAll * 100)) + '٪' : '–', 'آرتیکل درست');
  $('chart').innerHTML = chart(ss.slice(0, 20).reverse());
  $('calendar').innerHTML = calendar();
  const m = S.mist[lang] || {};
  const cats = CATS[lang];
  $('mistTitle').textContent = 'اشتباه‌های من در ' + LANGS[lang].name;
  $('mistList').innerHTML = cats.some((c) => m[c.k]) ? mistRows([...cats].sort((a, b) => (m[b.k] || 0) - (m[a.k] || 0)), m) : '<p class="empty">هنوز اشتباهی ثبت نشده.</p>';
  $('hist').innerHTML = ss.length ? ss.map((x) => {
    const n = x.items.length;
    let h = '<button class="hrow" data-hist="' + x.id + '" aria-expanded="' + (openHist === x.id) + '"><span class="mini ' + (x.grade >= 17 ? 'good' : '') + '">' + fa(x.grade) + '</span><span><b>' + esc(x.title) + '</b><br><span class="small muted">' + faDate(x.date) + ' · ' + (LTAG[x.lang] || '') + ' · ' + (KIND[x.kind] || 'دیکته') + ' · ' + fa(n) + (x.kind === 'dict' ? ' جمله' : ' کلمه') + '</span></span><span class="small muted">' + (openHist === x.id ? 'بستن' : 'دیدن') + '</span></button>';
    if (openHist === x.id) h += '<div class="hdetail">' + histDetail(x) + '</div>';
    return h;
  }).join('') : '<p class="empty">هنوز تمرینی نکرده‌ای. اولین دیکته را از صفحه «امروز» شروع کن.</p>';
}
function histDetail(x) {
  if (x.kind === 'cards' || x.kind === 'art') {
    return '<div class="chips">' + x.items.map((it) => '<span class="wchip ' + (it.ok ? 'okw' : 'badw') + '">' + (it.a ? noun({ a: it.a, w: it.s.replace(/^(der|die|das) /, '') }) : lat(it.s, x.lang)) + '<span>' + esc(it.fa || '') + (it.ok ? ' ✓' : ' ✗') + '</span></span>').join('') + '</div>';
  }
  if (x.lang === 'fa') return x.items.map((it) => '<p class="hand">' + esc(it.a || it.s) + '</p>').join('');
  return x.items.map((it) => (it.a ? fixBox(check(it.a, it.s, x.lang), x.lang, it.s) : '<p class="muted">نوشته نشد: ' + lat(it.s, x.lang) + '</p>')).join('');
}

const stat = (v, l) => '<div class="stat"><b>' + v + '</b><small>' + l + '</small></div>';
// Grade trend of the last 20 sessions, oldest on the right (RTL reading order).
function chart(list) {
  if (list.length < 2) return '<p class="empty">بعد از دو تمرین، نمودار پیشرفت نمره‌هایت اینجا می‌آید.</p>';
  const W = 600, H = 200, pad = 28, n = list.length;
  const x = (i) => W - pad - i * (W - 2 * pad) / (n - 1);
  const y = (g) => H - pad - g / 20 * (H - 2 * pad);
  const pts = list.map((r, i) => x(i).toFixed(1) + ',' + y(r.grade).toFixed(1));
  const grid = [0, 10, 20].map((g) => '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + y(g) + '" y2="' + y(g) + '" class="gl"/><text x="' + (pad - 6) + '" y="' + (y(g) + 4) + '" class="gt" text-anchor="end">' + fa(g) + '</text>').join('');
  const area = 'M' + pts[0] + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + ' L' + x(0) + ',' + y(0) + 'Z';
  const dots = list.map((r, i) => '<circle cx="' + x(i) + '" cy="' + y(r.grade) + '" r="5" class="pt"><title>' + esc(r.title) + ': ' + fa(r.grade) + '</title></circle>').join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="نمودار نمره ' + fa(n) + ' تمرین آخر، از ' + fa(list[0].grade) + ' تا ' + fa(list[n - 1].grade) + '">' + grid + '<path d="' + area + '" class="ar"/><polyline points="' + pts.join(' ') + '" class="ln" pathLength="1"/>' + dots + '</svg>';
}
// Last 5 weeks of practice days.
function calendar() {
  const set = new Set(S.days);
  const names = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const d = new Date(); d.setDate(d.getDate() - 28);
  while (d.getDay() !== 6) d.setDate(d.getDate() - 1); // start on a Saturday
  let h = names.map((n) => '<span class="cd">' + n + '</span>').join('');
  const end = st.today();
  for (let k = 0; k < 42; k++) {
    const iso = st.today(d);
    if (iso > end) break;
    h += '<i class="' + (set.has(iso) ? 'on' : '') + (iso === end ? ' now' : '') + '" title="' + faDate(iso) + '"></i>';
    d.setDate(d.getDate() + 1);
  }
  return h;
}

/* ---------- shell ---------- */
function updateChip() { const n = st.streak(); $('streakChip').innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>' + (n ? 'زنجیره ' + fa(n) + ' روزه' : 'امروز را شروع کن'); }
function renderLang() { document.querySelectorAll('#langSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang)); }
function setLang(l) {
  if (l === lang) return;
  stop();
  lang = l; S.settings.lang = l; st.save();
  pickId = localStorage.getItem(pickKey()) || lang + '1';
  C = null; A = null; cLesson = '';
  if (P && P.lang !== lang && route === 'practice') P = null;
  renderLang();
  transition(render);
  toast('زبان تمرین: ' + LANGS[lang].name);
}
function render() {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + route));
  document.querySelectorAll('[data-r]').forEach((a) => { if (a.dataset.r === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (route === 'practice' && P && P.lang !== lang) P = null;
  ({ home: renderHome, practice: renderPractice, cards: renderCards, art: renderArt, write: renderWrite, history: renderHistory })[route]();
}
function transition(fn) {
  if (document.startViewTransition && !reduced()) document.startViewTransition(fn); else fn();
}
function go(r) {
  stop();
  if (location.hash !== '#' + r) history.pushState(null, '', '#' + r);
  transition(() => { route = r; render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
}
function onHash() { const h = location.hash.slice(1); if (ROUTES.includes(h) && h !== route) { stop(); transition(() => { route = h; render(); window.scrollTo({ top: 0, behavior: 'instant' }); }); } }
addEventListener('popstate', onHash);
addEventListener('hashchange', onHash);

// Special-letter buttons type into the answer box without stealing focus.
document.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-key]')) e.preventDefault(); });
function typeKey(k) {
  const el = document.querySelector('#ans, #cAns');
  if (!el) return;
  const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? el.value.length;
  el.value = el.value.slice(0, s) + k + el.value.slice(e);
  el.selectionStart = el.selectionEnd = s + k.length;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a');
  if (!t) return;
  const d = t.dataset;
  if (d.key) { typeKey(d.key); return; }
  if (d.say) { say(d.say, d.sl || lang, rate); return; }
  if (d.lang && t.closest('#langSeg')) { setLang(d.lang); return; }
  if (d.langGo) { setLang(d.langGo); return; }
  if (d.go) { go(d.go); return; }
  if (d.pick) { pickId = d.pick; localStorage.setItem(pickKey(), pickId); transition(renderHome); return; }
  if (d.rate && t.closest('#pBody')) { rate = +d.rate; S.settings.rate = rate; st.save(); renderPractice(); return; }
  if (d.playText) { startSession(source(d.playText)); return; }
  if (d.del) { if (confirm('این متن پاک شود؟')) { st.delText(d.del); if (pickId === d.del) pickId = lang + '1'; renderWrite(); } return; }
  if (d.hist) { openHist = openHist === d.hist ? null : d.hist; renderHistory(); return; }
  if (d.cmode) { cMode = d.cmode; renderCards(); return; }
  if (d.clesson !== undefined) { cLesson = d.clesson; transition(renderCards); return; }
  if (d.art) { artPick(d.art); return; }
  switch (d.act) {
    case 'play': play(); break;
    case 'flash': { const f = $('flash'); if (f) { f.textContent = P.s[P.i]; f.style.opacity = 1; clearTimeout(f._h); f._h = setTimeout(() => { f.style.opacity = 0; setTimeout(() => { f.textContent = ''; }, 400); }, 3000); } break; }
    case 'check': doCheck(); break;
    case 'retry': P.phase = 'listen'; P.ans[P.i] = ''; transition(renderPractice); break;
    case 'next': if (P.i < P.s.length - 1) { P.i++; P.phase = 'listen'; transition(renderPractice); setTimeout(() => { if (P && route === 'practice') play(); }, 350); } else { finish(); transition(renderPractice); } break;
    case 'again': startSession(P.kind === 'review' ? { t: P.title, id: 'review', s: P.s } : source(P.id), P.kind); break;
    case 'lessonCards': cLesson = P.id; C = null; cMode = 'mean'; go('cards'); break;
    case 'review': startReview(); break;
    case 'startPick': startSession(source(pickId)); break;
    case 'cardsStart': startCards(false); break;
    case 'cardsAll': startCards(true); break;
    case 'cardsAgain': startCards(true); break;
    case 'cardsSetup': C = null; transition(renderCards); break;
    case 'flip': if (C) { C.flipped = !C.flipped; renderCards(); } break;
    case 'cardYes': cardAnswer(true); break;
    case 'cardNo': cardAnswer(false); break;
    case 'cardCheck': cardCheck(); break;
    case 'cardNext': cardAnswer(C.res[C.i].ok); break;
    case 'artStart': startArts(false); break;
    case 'artHard': startArts(true); break;
    case 'artNext': artNext(); break;
  }
});
// Keyboard shortcuts for cards and articles.
document.addEventListener('keydown', (e) => {
  const tg = e.target instanceof Element ? e.target : document.body;
  if (tg.closest('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.replace(/[۱۲۳]/, (c) => String('۱۲۳'.indexOf(c) + 1));
  if (route === 'cards' && C && C.phase === 'go' && C.mode === 'mean') {
    if (k === ' ' || k === 'Enter') { if (!tg.closest('button') || k === ' ') { e.preventDefault(); C.flipped = !C.flipped; renderCards(); } }
    else if (C.flipped && k === '1') cardAnswer(false);
    else if (C.flipped && k === '2') cardAnswer(true);
  } else if (route === 'art' && A && A.phase === 'ask' && !A.res[A.i] && ['1', '2', '3'].includes(k)) {
    artPick(['der', 'die', 'das'][+k - 1]);
  }
});
$('startBtn').onclick = () => startSession(source(pickId));
$('peekBtn').onclick = () => { const on = $('hLines').classList.toggle('peek'); $('peekBtn').setAttribute('aria-pressed', on); };
$('tText').addEventListener('input', renderPreview);
$('tSave').onclick = () => saveText(true);
$('tSaveOnly').onclick = () => saveText(false);

/* settings */
function applyTheme() { const th = S.settings.theme; if (th === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = th; }
function renderSettings() {
  document.querySelectorAll('#themeSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.theme === S.settings.theme));
  document.querySelectorAll('#rateSeg button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.rate === rate));
  const v = (l) => (hasVoice(l) ? 'صدای ' + LANGS[l].name + ' دارد' : 'صدای ' + LANGS[l].name + ' ندارد');
  $('voiceInfo').textContent = 'این دستگاه ' + v('de') + ' و ' + v('en') + '.' + (hasVoice('de') && hasVoice('en') ? '' : ' صدای نبودن را می‌توانی در تنظیمات زبان گوشی یا کامپیوتر نصب کنی، یا یک نفر جمله‌ها را بلند بخواند.');
}
$('setBtn').onclick = () => { renderSettings(); $('settings').showModal(); };
$('themeSeg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.theme = b.dataset.theme; st.save(); applyTheme(); renderSettings(); };
$('rateSeg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; rate = +b.dataset.rate; S.settings.rate = rate; st.save(); renderSettings(); };
$('resetBtn').onclick = () => { if (confirm('کارنامه، کارت‌ها، آرتیکل‌ها و آمار اشتباه‌ها پاک شود؟ متن‌های خودت می‌مانند.')) { st.resetAll(); P = C = A = null; updateChip(); render(); renderSettings(); toast('پاک شد'); } };
$('settings').addEventListener('click', (e) => { if (e.target === $('settings')) $('settings').close(); });
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('installRow').hidden = false; });
$('installBtn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('installRow').hidden = true; };

/* start */
applyTheme();
updateChip();
renderLang();
const h0 = location.hash.slice(1);
route = ROUTES.includes(h0) && h0 !== 'practice' ? h0 : 'home';
if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
render();
if (S.migrated && !localStorage.getItem('dikte-v3-hello')) { localStorage.setItem('dikte-v3-hello', '1'); setTimeout(() => toast('دیکته حالا برای املای آلمانی و انگلیسی است. زنجیره و کارنامه‌ات سر جایش است.'), 600); }
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* Liquid Glass: loaded only where WebGL2 exists; everywhere else the plain CSS look stays. */
function hasWebGL2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }
if (hasWebGL2()) {
  const loadGlass = () => import('../vendor/glass.js').catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(loadGlass, { timeout: 1500 }); else setTimeout(loadGlass, 300);
}
