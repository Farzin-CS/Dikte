// Dikte 2: screens, navigation and the practice flow.
import { check, grade, FAMS, ZW, HARD, splitSentences } from './check.js';
import { LESSONS, LEVELS } from './lessons.js';
import * as st from './store.js';
import { say, stop, hasVoice } from './speech.js';

const { S } = st;
const $ = (id) => document.getElementById(id);
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROUTES = ['home', 'practice', 'letters', 'write', 'history'];
const faDate = (iso) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' }); } catch (e) { return iso; } };

let route = 'home';
let pickId = localStorage.getItem('dikte-pick') || 'l1'; // lesson or text on the today page
let P = null; // the practice session in progress
let rate = S.settings.rate;
let openHist = null;

function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2800); }

/* sources: built-in lessons and my texts */
const allSources = () => [...LESSONS.map((l) => ({ ...l, kind: 'lesson' })), ...S.texts.map((t) => ({ ...t, kind: 'text' }))];
const source = (id) => allSources().find((x) => x.id === id) || { ...LESSONS[0], kind: 'lesson' };

/* ---------- today ---------- */
function renderHome() {
  const L = source(pickId);
  $('hTitle').textContent = L.t;
  $('hMeta').textContent = (L.kind === 'lesson' ? 'سطح ' + LEVELS[L.lv] : 'متن خودم') + ' · ' + fa(L.s.length) + ' جمله · متن پنهان است تا خودت بشنوی';
  $('hLines').innerHTML = L.s.map((s) => '<p>' + esc(s) + '</p>').join('');
  $('hLines').classList.remove('peek'); $('peekBtn').setAttribute('aria-pressed', 'false');
  const chip = (x) => '<button aria-pressed="' + (x.id === pickId) + '" data-pick="' + x.id + '">' + esc(x.t) + '</button>';
  let h = '';
  for (const lv of [1, 2, 3]) h += '<h3>' + LEVELS[lv] + '</h3><div class="lessons">' + LESSONS.filter((l) => l.lv === lv).map(chip).join('') + '</div>';
  if (S.texts.length) h += '<h3>متن‌های من</h3><div class="lessons">' + S.texts.map(chip).join('') + '</div>';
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
    ? '<b class="okc">دیکته امروز انجام شد.</b> فردا هم بنویس تا زنجیره ' + fa(cur + 1) + ' روزه شود.'
    : (cur ? 'امروز یک دیکته بنویس تا زنجیره ' + fa(cur) + ' روزه‌ات نشکند.' : 'امروز یک دیکته بنویس و زنجیره را شروع کن.');
  $('weekStats').innerHTML = '<span>زنجیره: <b>' + fa(cur) + '</b> روز</span><span>بهترین: <b>' + fa(best) + '</b> روز</span><span>همه دیکته‌ها: <b>' + fa(S.sessions.length) + '</b></span>';

  const cnt = (f) => S.fam[f.k] || 0;
  const mx = Math.max(1, ...FAMS.map(cnt));
  $('famMini').innerHTML = FAMS.map((f) => { const h2 = Math.round(cnt(f) / mx * 85); return '<a href="#letters" style="--h:' + h2 + '" class="' + (h2 > 55 ? 'hot' : '') + '"><b class="hand">' + f.l + '</b><small>' + (cnt(f) ? fa(cnt(f)) + ' اشتباه' : 'بدون اشتباه') + '</small></a>'; }).join('');

  const due = st.boxDue().length;
  const bx = [0, 1, 2, 3, 4].map((b) => S.box.filter((x) => x.b === b).length);
  const bm = Math.max(1, ...bx);
  $('box').innerHTML = bx.map((n, i) => '<div><span style="height:' + Math.max(6, n / bm * 70) + 'px"></span>خانه ' + fa(i + 1) + '</div>').join('');
  $('boxSub').textContent = S.box.length
    ? (due ? fa(due) + ' کلمه امروز منتظر مرور است.' : 'امروز کلمه‌ای برای مرور نیست.') + ' کلمه‌های اشتباه به خانه ۱ می‌روند و با هر درست‌نوشتن جلو می‌روند.'
    : 'هنوز خالی است. کلمه‌هایی که اشتباه بنویسی اینجا می‌آیند تا دوباره تمرین کنی.';
  $('reviewMini').hidden = !due;
}

/* ---------- practice ---------- */
function startSession(src, kind) {
  stop();
  P = { title: src.t, id: src.id, kind: kind || src.kind, s: src.s, i: 0, phase: 'listen', ans: [], res: [], noVoice: false, saved: false };
  go('practice');
}
function startReview() {
  const words = st.boxDue().slice(0, 10).map((x) => x.w);
  if (!words.length) { toast('امروز کلمه‌ای برای مرور نیست'); return; }
  startSession({ t: 'مرور کلمه‌ها', id: 'review', s: words, kind: 'review' }, 'review');
}
function renderDots() {
  $('dots').innerHTML = P.s.map((_, i) => { const r = P.res[i]; return '<i class="' + (i === P.i && P.phase !== 'done' ? 'cur' : r ? (r.lost ? 'bad' : 'done') : '') + '"></i>'; }).join('');
}
function markup(r) {
  return r.words.map((w, i) => {
    const d = 'style="animation-delay:' + (i * 0.07).toFixed(2) + 's"';
    if (w.k === 'ok') return '<span class="w ok" ' + d + '><span class="u">' + esc(w.u) + '</span></span>';
    if (w.k === 'extra') return '<span class="w extra" ' + d + '><span class="u">' + esc(w.u) + '</span></span>';
    if (w.k === 'miss') return '<span class="w miss" ' + d + '><span class="u">⁁' + esc(w.t) + '</span></span>';
    if (w.k === 'half') return '<span class="w half" ' + d + '><span class="u">' + esc(w.u) + '</span><span class="c">' + esc(w.t) + '</span></span>';
    const c = [...w.t].map((ch, j) => (w.marks.includes(j) ? '<em>' + esc(ch === ZW ? '‌ـ' : ch) + '</em>' : esc(ch))).join('');
    return '<span class="w bad" ' + d + '><span class="u">' + esc(w.u) + '</span><span class="c">' + c + '</span></span>';
  }).join(' ');
}
function renderPractice() {
  if (!P) {
    $('pTitle').textContent = 'دیکته'; $('dots').innerHTML = '';
    $('pBody').innerHTML = '<p class="empty">هنوز دیکته‌ای شروع نکرده‌ای.</p><div class="actions"><button class="big" data-act="startPick">شروع دیکته امروز</button></div>';
    return;
  }
  $('pTitle').textContent = P.title; renderDots();
  const b = $('pBody');
  if (P.phase === 'done') { renderResult(b); return; }
  const unit = P.kind === 'review' ? 'کلمه' : 'جمله';
  const player = '<div class="player"><button class="play" data-act="play" aria-label="پخش ' + unit + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button><div class="wave" id="wave" aria-hidden="true">' + '<i></i>'.repeat(12) + '</div><div class="seg" role="group" aria-label="سرعت">' + [[0.7, 'آرام'], [1, 'عادی']].map(([v, t]) => '<button data-rate="' + v + '" aria-pressed="' + (rate === v) + '">' + t + '</button>').join('') + '</div><span class="kbd">' + unit + ' ' + fa(P.i + 1) + ' از ' + fa(P.s.length) + '</span></div>';
  const nv = P.noVoice ? '<p class="note"><b>این دستگاه صدای فارسی ندارد.</b> بهتر است یک نفر ' + unit + ' را بلند بخواند. اگر تنها هستی، ' + unit + ' را چند ثانیه نشان می‌دهیم: <button class="ghost sm" data-act="flash">نشان بده</button><span id="flash" class="flash" aria-live="polite"></span></p>' : '';
  if (P.phase === 'listen') {
    b.innerHTML = player + nv + '<label for="ans" class="kbd">چیزی که می‌شنوی را بنویس</label><textarea id="ans" class="answer" placeholder="اینجا بنویس…" autocomplete="off" autocorrect="off" spellcheck="false" dir="rtl">' + esc(P.ans[P.i] || '') + '</textarea><div class="actions"><button class="big" data-act="check">تصحیح کن</button><span class="kbd">Enter برای تصحیح</span></div>';
    const a = $('ans');
    a.addEventListener('input', () => { P.ans[P.i] = a.value; });
    a.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); doCheck(); } });
    return;
  }
  const r = P.res[P.i];
  const tips = r.tips.length
    ? '<div class="tips">' + r.tips.map((t, i) => '<div class="tip" style="animation-delay:' + (0.3 + i * 0.1).toFixed(1) + 's"><span class="l">' + esc(t.l) + '</span><p>' + esc(t.m) + '</p></div>').join('') + '</div>'
    : '<div class="allgood"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>بی‌غلط نوشتی!</div>';
  b.innerHTML = player + '<div class="fix hand" role="img" aria-label="تصحیح: ' + esc(P.s[P.i]) + '">' + markup(r) + '</div>' + tips + '<div class="actions"><button class="big" data-act="next">' + (P.i < P.s.length - 1 ? unit + ' بعد' : 'دیدن نمره') + '</button><button class="ghost" data-act="retry">دوباره بنویس</button></div>';
  b.querySelector('[data-act=next]').focus({ preventScroll: true });
}
function renderResult(b) {
  const lost = P.res.reduce((a, r) => a + r.lost, 0);
  const g = grade(lost);
  const wrong = [...new Set(P.res.flatMap((r) => r.wrong.map((x) => x.w)))];
  const head = g >= 19 ? 'آفرین! تقریباً بی‌غلط' : g >= 16 ? 'خیلی خوب بود' : g >= 12 ? 'خوب بود، کمی تمرین بیشتر' : 'تمرین بیشتر، نمره بهتر';
  const msg = P.kind === 'review'
    ? (wrong.length ? 'کلمه‌های اشتباه دوباره به خانه ۱ برگشتند.' : 'همه کلمه‌ها یک خانه جلو رفتند.')
    : (wrong.length ? fa(wrong.length) + ' کلمه به جعبه مرور رفت تا دوباره ببینی.' : 'هیچ کلمه‌ای به جعبه مرور نرفت.');
  b.innerHTML = '<div class="result"><div class="stamp" role="img" aria-label="نمره ' + fa(g) + ' از ۲۰"><div><b>' + fa(g) + '</b><small>از ۲۰</small></div></div><h2 class="disp" style="font-size:36px;color:var(--pen)">' + head + '</h2><p>' + msg + ' زنجیره‌ات ' + fa(st.streak()) + ' روزه است.</p>' + (P.milestone ? '<p class="medal" role="status">' + fa(P.milestone) + ' روز پشت سر هم! رکورد تازه‌ای ساختی.</p>' : '') + (wrong.length ? '<div class="words" style="justify-content:center;margin-bottom:18px">' + wrong.map((w) => '<span>' + esc(w) + '</span>').join('') + '</div>' : '') + '<div class="actions" style="justify-content:center"><button class="big" data-act="again">دوباره همین</button><a class="ghost" href="#letters">دیدن حروف من</a><a class="ghost" href="#home">امروز</a></div></div>';
}
function doCheck() {
  const a = $('ans');
  const v = (a ? a.value : '').trim();
  if (!v) { toast('اول بشنو و بنویس'); if (a) a.focus(); return; }
  stop();
  P.ans[P.i] = v;
  P.res[P.i] = check(v, P.s[P.i]);
  P.phase = 'checked';
  transition(renderPractice);
}
function finish() {
  P.phase = 'done';
  if (!P.saved) {
    P.saved = true;
    const lost = P.res.reduce((a, r) => a + r.lost, 0);
    for (const r of P.res) st.addFam(r.fam);
    if (P.kind === 'review') P.s.forEach((w, i) => st.boxResult(w, P.res[i].lost === 0));
    else st.boxAdd(P.res.flatMap((r) => r.wrong));
    const before = st.streak();
    st.markDay();
    const now = st.streak();
    if (now > before && [3, 7, 14, 30, 60, 100].includes(now)) P.milestone = now;
    st.addSession({ id: Date.now().toString(36), date: st.today(), title: P.title, kind: P.kind, lost, grade: grade(lost), items: P.s.map((s, i) => ({ s, a: P.ans[i] || '' })) });
    st.save();
    updateChip();
  }
}
async function play() {
  if (!P) return;
  const w = $('wave'); if (w) w.classList.add('on');
  const how = await say(P.s[P.i], rate);
  const w2 = $('wave'); if (w2) w2.classList.remove('on');
  if (how === 'none' && !P.noVoice) { P.noVoice = true; renderPractice(); }
  const a = $('ans'); if (a) a.focus({ preventScroll: true });
}

/* ---------- letters ---------- */
function renderLetters() {
  const cnt = (f) => S.fam[f.k] || 0;
  const total = FAMS.reduce((a, f) => a + cnt(f), 0);
  const sorted = [...FAMS].sort((a, b) => cnt(b) - cnt(a));
  $('lTitle').textContent = total ? 'بیشتر «' + sorted[0].l.split(' ').join('» و «') + '» را جابه‌جا می‌نویسی' : 'هنوز حرفی را جابه‌جا ننوشته‌ای';
  const mx = Math.max(1, ...FAMS.map(cnt));
  $('famList').innerHTML = sorted.map((f) => '<div class="famrow"><div><b>' + f.l + '</b></div><div><small>' + f.name + '</small><div class="bar"><span style="width:' + (cnt(f) / mx * 100) + '%"></span></div></div><strong>' + fa(cnt(f)) + '</strong></div>').join('');
  const due = st.boxDue();
  $('reviewWords').innerHTML = due.length
    ? due.slice(0, 12).map((x) => '<span>' + [...x.w].map((c, j) => (j === x.i ? '<em>' + esc(c) + '</em>' : esc(c))).join('') + '</span>').join('')
    : '<p class="empty">' + (S.box.length ? 'امروز کلمه‌ای برای مرور نیست. فردا دوباره سر بزن.' : 'کلمه‌هایی که اشتباه بنویسی اینجا می‌آیند.') + '</p>';
  $('reviewBtn').hidden = !due.length;
}

/* ---------- my text ---------- */
function renderWrite() {
  renderPreview();
  $('myTexts').innerHTML = S.texts.length ? S.texts.map((t) => '<div class="item"><div class="head"><h3>' + esc(t.t) + '</h3><span class="small muted">' + fa(t.s.length) + ' جمله</span><div class="actions"><button class="ghost sm" data-play-text="' + t.id + '">تمرین</button><button class="ghost sm danger" data-del="' + t.id + '" aria-label="پاک کردن ' + esc(t.t) + '">پاک کن</button></div></div></div>').join('') : '<p class="empty">هنوز متنی نساخته‌ای.</p>';
}
function renderPreview() {
  const ss = splitSentences($('tText').value);
  let hard = 0;
  const re = new RegExp('[' + HARD + ']', 'g');
  const prev = ss.map((s) => esc(s).replace(/(\S*\u200c\S*)/g, '\u0000$1\u0001').replace(re, (m) => { hard++; return '<mark>' + m + '</mark>'; }).replace(/\u0000/g, '<mark class="zw">').replace(/\u0001/g, '</mark>')).join('<br>');
  $('tPrev').innerHTML = prev || '<p class="empty">متنی نوشته نشده.</p>';
  $('tStats').textContent = fa(ss.length) + ' جمله · ' + fa(hard) + ' حرف هم‌صدای سخت (قرمز) · خط آبی یعنی نیم‌فاصله';
  $('tSave').disabled = $('tSaveOnly').disabled = !ss.length;
}
function saveText(andPractice) {
  const ss = splitSentences($('tText').value);
  if (!ss.length) { toast('اول متنی بنویس'); return; }
  const id = st.addText($('tName').value.trim(), ss);
  $('tName').value = ''; $('tText').value = '';
  pickId = id; localStorage.setItem('dikte-pick', id);
  if (andPractice) startSession(source(id));
  else { renderWrite(); toast('ذخیره شد'); }
}

/* ---------- history ---------- */
function renderHistory() {
  const ss = S.sessions;
  const last10 = ss.slice(0, 10), prev10 = ss.slice(10, 20);
  const mean = (a) => a.reduce((x, y) => x + y.grade, 0) / a.length;
  const avg = ss.length ? Math.round(mean(last10) * 4) / 4 : 0;
  const trend = prev10.length >= 3 ? Math.round((mean(last10) - mean(prev10)) * 4) / 4 : null;
  $('stats').innerHTML =
    stat(fa(st.streak()), 'روز پشت سر هم') +
    stat(fa(st.bestStreak()), 'بهترین زنجیره') +
    stat(ss.length ? fa(avg) : '–', 'میانگین نمره، ۱۰ دیکته آخر' + (trend ? '<br><span class="' + (trend > 0 ? 'okc' : 'redc') + '">' + (trend > 0 ? '▲ ' : '▼ ') + fa(Math.abs(trend)) + ' نسبت به قبل</span>' : '')) +
    stat(fa(ss.length), 'دیکته نوشته‌شده') +
    stat(fa(ss.reduce((a, x) => a + x.items.length, 0)), 'جمله و کلمه') +
    stat(fa(S.learned || 0), 'کلمه یاد گرفته از جعبه مرور');
  $('chart').innerHTML = chart(ss.slice(0, 20).reverse());
  $('calendar').innerHTML = calendar();
  $('hist').innerHTML = ss.length ? ss.map((x) => {
    let h = '<button class="hrow" data-hist="' + x.id + '" aria-expanded="' + (openHist === x.id) + '"><span class="mini ' + (x.grade >= 17 ? 'good' : '') + '">' + fa(x.grade) + '</span><span><b>' + esc(x.title) + '</b><br><span class="small muted">' + faDate(x.date) + ' · ' + fa(x.items.length) + (x.kind === 'review' ? ' کلمه' : ' جمله') + '</span></span><span class="small muted">' + (openHist === x.id ? 'بستن' : 'دیدن') + '</span></button>';
    if (openHist === x.id) h += '<div class="hdetail">' + x.items.map((it) => '<div class="fix hand">' + (it.a ? markup(check(it.a, it.s)) : '<span class="muted">نوشته نشد</span>') + '</div>').join('') + '</div>';
    return h;
  }).join('') : '<p class="empty">هنوز دیکته‌ای ننوشته‌ای. اولین دیکته را از صفحه «امروز» شروع کن.</p>';
}

const stat = (v, l) => '<div class="stat"><b>' + v + '</b><small>' + l + '</small></div>';
// Grade trend of the last 20 dictations, oldest on the right (RTL reading order).
function chart(list) {
  if (list.length < 2) return '<p class="empty">بعد از دو دیکته، نمودار پیشرفت نمره‌هایت اینجا می‌آید.</p>';
  const W = 600, H = 200, pad = 28, n = list.length;
  const x = (i) => W - pad - i * (W - 2 * pad) / (n - 1);
  const y = (g) => H - pad - g / 20 * (H - 2 * pad);
  const pts = list.map((r, i) => x(i).toFixed(1) + ',' + y(r.grade).toFixed(1));
  const grid = [0, 10, 20].map((g) => '<line x1="' + pad + '" x2="' + (W - pad) + '" y1="' + y(g) + '" y2="' + y(g) + '" class="gl"/><text x="' + (pad - 6) + '" y="' + (y(g) + 4) + '" class="gt" text-anchor="end">' + fa(g) + '</text>').join('');
  const area = 'M' + pts[0] + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + ' L' + x(0) + ',' + y(0) + 'Z';
  const dots = list.map((r, i) => '<circle cx="' + x(i) + '" cy="' + y(r.grade) + '" r="5" class="pt"><title>' + esc(r.title) + ': ' + fa(r.grade) + '</title></circle>').join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="نمودار نمره ' + fa(n) + ' دیکته آخر، از ' + fa(list[0].grade) + ' تا ' + fa(list[n - 1].grade) + '">' + grid + '<path d="' + area + '" class="ar"/><polyline points="' + pts.join(' ') + '" class="ln" pathLength="1"/>' + dots + '</svg>';
}
// Last 5 weeks of practice days.
function calendar() {
  const set = new Set(S.days);
  const names = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const d = new Date(); d.setDate(d.getDate() - 28);
  // start on a Saturday so columns are Persian weekdays
  while (d.getDay() !== 6) d.setDate(d.getDate() - 1);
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
function render() {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + route));
  document.querySelectorAll('[data-r]').forEach((a) => { if (a.dataset.r === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  ({ home: renderHome, practice: renderPractice, letters: renderLetters, write: renderWrite, history: renderHistory })[route]();
}
function transition(fn) {
  if (document.startViewTransition && !reduced()) document.startViewTransition(fn); else fn();
}
function go(r) {
  if (r !== 'practice') stop();
  if (location.hash !== '#' + r) history.pushState(null, '', '#' + r);
  transition(() => { route = r; render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
}
addEventListener('popstate', () => { const h = location.hash.slice(1); if (ROUTES.includes(h) && h !== route) { stop(); transition(() => { route = h; render(); }); } });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (ROUTES.includes(h) && h !== route) { stop(); transition(() => { route = h; render(); }); } });

document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a');
  if (!t) return;
  const d = t.dataset;
  if (d.pick) { pickId = d.pick; localStorage.setItem('dikte-pick', pickId); transition(renderHome); return; }
  if (d.rate && t.closest('#pBody')) { rate = +d.rate; S.settings.rate = rate; st.save(); renderPractice(); return; }
  if (d.playText) { startSession(source(d.playText)); return; }
  if (d.del) { if (confirm('این متن پاک شود؟')) { st.delText(d.del); if (pickId === d.del) pickId = 'l1'; renderWrite(); } return; }
  if (d.hist) { openHist = openHist === d.hist ? null : d.hist; renderHistory(); return; }
  switch (d.act) {
    case 'play': play(); break;
    case 'flash': { const f = $('flash'); if (f) { f.textContent = P.s[P.i]; f.style.opacity = 1; clearTimeout(f._h); f._h = setTimeout(() => { f.style.opacity = 0; setTimeout(() => { f.textContent = ''; }, 400); }, 3000); } break; }
    case 'check': doCheck(); break;
    case 'retry': P.phase = 'listen'; P.ans[P.i] = ''; transition(renderPractice); break;
    case 'next': if (P.i < P.s.length - 1) { P.i++; P.phase = 'listen'; transition(renderPractice); setTimeout(play, 350); } else { finish(); transition(renderPractice); } break;
    case 'again': startSession(P.kind === 'review' ? { t: P.title, id: 'review', s: P.s, kind: 'review' } : source(P.id), P.kind); break;
    case 'review': startReview(); break;
    case 'startPick': startSession(source(pickId)); break;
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
  $('voiceInfo').textContent = hasVoice()
    ? 'این دستگاه صدای فارسی دارد و جمله‌ها را می‌خواند.'
    : 'این دستگاه صدای فارسی ندارد. یک نفر جمله‌ها را بلند بخواند، یا صدای فارسی را در تنظیمات گوشی یا کامپیوتر نصب کن.';
}
$('setBtn').onclick = () => { renderSettings(); $('settings').showModal(); };
$('themeSeg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.theme = b.dataset.theme; st.save(); applyTheme(); renderSettings(); };
$('rateSeg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; rate = +b.dataset.rate; S.settings.rate = rate; st.save(); renderSettings(); };
$('resetBtn').onclick = () => { if (confirm('کارنامه، آمار حروف و جعبه مرور پاک شود؟ متن‌های خودت می‌مانند.')) { const keep = S.texts; st.resetAll(); S.texts = keep; st.save(); updateChip(); render(); renderSettings(); toast('پاک شد'); } };
$('settings').addEventListener('click', (e) => { if (e.target === $('settings')) $('settings').close(); });
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('installRow').hidden = false; });
$('installBtn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('installRow').hidden = true; };

/* start */
applyTheme();
updateChip();
const h0 = location.hash.slice(1);
route = ROUTES.includes(h0) && h0 !== 'practice' ? h0 : 'home';
if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
render();
st.migrateOld().then((n) => { if (n) { toast(fa(n) + ' متن از نسخه قبلی دیکته آمد'); render(); } });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
