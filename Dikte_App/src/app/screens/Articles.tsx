// German articles: pick der, die or das for a noun; the right one shows in its colour and is read aloud.
// My own nouns come first, and each noun comes back on a schedule: tomorrow if missed, later each time it is right.
import { useEffect } from 'react'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { ART_RULES, articleRule, gradeOf, ruleEnd } from '../../lib/check.js'
import { ART_NAME } from '../../lib/lessons.js'
import { stop } from '../../lib/speech.js'
import { S, app, emit, go, markPractice, setLang, allWords, myWords } from '../state'
import { Num } from '../kit'
import { ART_COLOR, Dots, ExitBtn, Icon, Lat, Medal, Noun, SayButton, Stamp, WordChips, fa, headFor, shuffle, speak, Btn } from '../ui'

const RULES = ART_RULES.map(([re, a, sure, ex]: any) => ({ end: ruleEnd(re), a, sure, ex }))
const nounPool = () => allWords('de').filter((w: any) => w.a)
const myNouns = () => myWords('de').filter((w: any) => w.a)
const hardNouns = () => nounPool().filter((w: any) => (S.arts[w.key] || {}).bad > 0)

type Pick = 'all' | 'hard' | 'mine'
function startArts(which: Pick | boolean) {
  stop()
  const hard = which === true || which === 'hard'
  const mine = new Set(myNouns().map((w: any) => w.key))
  const score = (w: any) => { const a = S.arts[w.key]; return a ? a.bad - a.ok : 0.5 }
  // due nouns first, my own before the lessons', then the ones missed most
  const rank = (w: any) => (st.artDue(w.key) ? 0 : 2) + (mine.has(w.key) ? 0 : 1)
  let list = hard ? hardNouns() : which === 'mine' ? myNouns() : nounPool()
  list = shuffle(shuffle(list).sort((x: any, y: any) => rank(x) - rank(y) || score(y) - score(x)).slice(0, 10))
  if (!list.length) { toast('اسمی پیدا نشد'); return }
  app.A = { sid: Date.now(), list, i: 0, phase: 'ask', res: [], saved: false, hard, which }
  emit()
  setTimeout(() => { if (app.A?.phase === 'ask') speak(app.A.list[0].w, 'de') }, 400)
}
function pick(A: any, a: string) {
  if (A.phase !== 'ask' || A.res[A.i]) return
  const w = A.list[A.i]
  const ok = a === w.a
  A.res[A.i] = { ok, pick: a, lost: ok ? 0 : 1 }
  st.artResult(w.key, ok)
  if (!ok) st.addMist('de', { art: 1 })
  st.save()
  emit()
  speak(w.full, 'de')
}
function next(A: any) {
  stop()
  if (A.i < A.list.length - 1) {
    A.i++; emit()
    setTimeout(() => { if (app.A === A && A.phase === 'ask') speak(A.list[A.i].w, 'de') }, 300)
    return
  }
  A.phase = 'done'
  if (!A.saved) {
    A.saved = true
    const right = A.res.filter((r: any) => r.ok).length
    A.milestone = markPractice()
    st.addSession({ id: Date.now().toString(36), date: st.today(), lang: 'de', kind: 'art', title: 'آرتیکل‌ها', lost: A.list.length - right, grade: gradeOf(right, A.list.length), items: A.list.map((w: any, i: number) => ({ s: w.full, fa: w.fa, a: w.a, ok: A.res[i].ok, pick: A.res[i].pick })) })
    st.save()
  }
  emit()
}

function Side() {
  const hard = hardNouns().sort((x: any, y: any) => (S.arts[y.key].bad - S.arts[y.key].ok) - (S.arts[x.key].bad - S.arts[x.key].ok)).slice(0, 12)
  return (
    <aside className="grid content-start gap-5">
      <section className="card">
        <h2>سه رنگ، سه آرتیکل</h2>
        <div className="legend">
          {(['der', 'die', 'das'] as const).map((a) => <div key={a} className={ART_COLOR[a]}><b lang="de">{a}</b><span>{ART_NAME[a]}</span></div>)}
        </div>
      </section>
      <section className="card">
        <h2>قاعده‌های آخر کلمه</h2>
        <p className="sub">این پایان‌ها تقریباً همیشه همین آرتیکل را دارند.</p>
        <div className="rules">{RULES.filter((r) => r.sure).map((r) => <div key={r.end} className={'rule ' + ART_COLOR[r.a]}><b dir="ltr" lang="de">{r.end}</b><Lat lang="de">{r.a}</Lat><small dir="ltr" lang="de">{r.ex}</small></div>)}</div>
        <h3 className="h3">معمولاً، با چند استثنا</h3>
        <div className="rules">{RULES.filter((r) => !r.sure).map((r) => <div key={r.end} className={'rule ' + ART_COLOR[r.a]}><b dir="ltr" lang="de">{r.end}</b><Lat lang="de">{r.a}</Lat><small dir="ltr" lang="de">{r.ex}</small></div>)}</div>
        <p className="sub mt-3">آدم‌ها و حیوان‌های نر بیشتر <Lat lang="de">der</Lat> هستند و ماده‌ها <Lat lang="de">die</Lat>. روزها، ماه‌ها و فصل‌ها همیشه <Lat lang="de">der</Lat> هستند.</p>
      </section>
      <section className="card">
        <h2>اسم‌های سخت من</h2>
        {hard.length ? <WordChips list={hard} lang="de" /> : <p className="empty">هنوز اسم سختی نداری.</p>}
      </section>
    </aside>
  )
}

function Setup() {
  const pool = nounPool()
  const seen = pool.filter((w: any) => S.arts[w.key])
  const right = seen.reduce((a: number, w: any) => a + S.arts[w.key].ok, 0), all = seen.reduce((a: number, w: any) => a + S.arts[w.key].ok + S.arts[w.key].bad, 0)
  const hard = hardNouns().length
  const mine = myNouns().length
  const due = pool.filter((w: any) => st.artDue(w.key)).length
  return (
    <>
      <h1 className="disp text-[clamp(26px,5vw,36px)] leading-[48px]">هر اسم را با آرتیکلش حفظ کن</h1>
      <p className="sub">یک اسم می‌بینی و صدایش را می‌شنوی. درست را انتخاب کن: <Lat lang="de">der</Lat> یا <Lat lang="de">die</Lat> یا <Lat lang="de">das</Lat>. جواب درست را با رنگش می‌بینی و بلند می‌شنوی تا در ذهنت بماند.</p>
      <div className="cstats">
        <div><b><Num n={due} /></b><small>اسم برای امروز</small></div>
        <div><b>{all ? fa(Math.round(right / all * 100)) + '٪' : '–'}</b><small>جواب درست تا حالا</small></div>
        <div><b><Num n={hard} /></b><small>اسم سخت</small></div>
      </div>
      <div className="act mt-6 flex flex-wrap gap-3">
        <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startArts('all')}>شروع ۱۰ اسم</Btn>
        {mine > 0 && <Btn size="lg" className="bg-page text-ink" onClick={() => startArts('mine')}>فقط اسم‌های خودم ({fa(mine)})</Btn>}
        {hard > 0 && <Btn size="lg" className="bg-page text-ink" onClick={() => startArts('hard')}>فقط اسم‌های سخت من</Btn>}
      </div>
      <p className="kbd mt-3">{mine ? 'اسم‌هایی که خودت اضافه کرده‌ای اول می‌آیند. ' : 'اسم‌های خودت را با آرتیکل در «کلمه‌های من» اضافه کن تا اینجا اول بیایند. '}اسمی که درست بزنی دیرتر برمی‌گردد و اسمی که غلط بزنی فردا دوباره می‌آید.</p>
    </>
  )
}

function Ask({ A }: { A: any }) {
  const w = A.list[A.i]
  const r = A.res[A.i]
  const rule = articleRule(w.w)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as Element
      if (t.closest?.('input,textarea,[role=dialog]') || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.replace(/[۱۲۳]/, (c) => String('۱۲۳'.indexOf(c) + 1))
      if (['1', '2', '3'].includes(k)) pick(A, ['der', 'die', 'das'][+k - 1])
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [A])
  return (
    <>
      <div className={'astage' + (r ? ' ' + ART_COLOR[w.a] + ' done' : '')}>
        <div className="aword hand" dir="ltr" lang="de">
          {r ? <span className={'slot ' + ART_COLOR[w.a]}>{w.a}</span> : <span className="slot q">؟</span>} {w.w}
        </div>
        <p className="ameaning">{w.fa}</p>
        <div className="flex justify-center"><SayButton text={r ? w.full : w.w} lang="de" label="شنیدن اسم" /></div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3" role="group" aria-label="انتخاب آرتیکل" dir="ltr">
        {(['der', 'die', 'das'] as const).map((a, k) => {
          const look = !r ? 'bg-gbg text-g' : a === w.a ? 'bg-g text-paper' : a === r.pick ? 'bg-red text-paper' : 'bg-page text-soft'
          return (
            <div key={a} className={ART_COLOR[a]}>
              <Btn size="xl" className={look + ' w-full'} disabled={!!r} aria-label={a + '، ' + ART_NAME[a]} onClick={() => pick(A, a)}>
                <span className="flex flex-col items-center leading-tight"><b lang="de" className="text-[22px]">{a}</b><small className="text-[12px] opacity-80">{ART_NAME[a]}<span className="hint"> · {fa(k + 1)}</span></small></span>
              </Btn>
            </div>
          )
        })}
      </div>
      {r && (
        <>
          <div className={'aafter ' + (r.ok ? 'ok' : 'bad')} role="status">
            <b>{r.ok ? 'درست است!' : <>آرتیکل درست <Lat lang="de">{w.a}</Lat> است.</>}</b>
            {w.p && <p>جمع: <Lat lang="de">{w.p}</Lat> (جمع همه اسم‌ها <Lat lang="de">die</Lat> است)</p>}
            {rule && rule.a === w.a ? <p>قاعده: اسم‌هایی که به <Lat lang="de">{String(rule.end)}</Lat> ختم می‌شوند {rule.sure ? 'همیشه' : 'معمولاً'} <Lat lang="de">{String(rule.a)}</Lat> هستند.</p>
              : rule ? <p>استثنا: بیشتر اسم‌هایی که به <Lat lang="de">{String(rule.end)}</Lat> ختم می‌شوند <Lat lang="de">{String(rule.a)}</Lat> هستند، ولی این یکی <Lat lang="de">{w.a}</Lat> است. با رنگش حفظش کن: <Noun w={w} /></p>
              : !r.ok && <p>این اسم قاعده ساده‌ای ندارد. با رنگش حفظش کن: <Noun w={w} /></p>}
          </div>
          <div className="act mt-5 flex justify-center">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.arrow} iconPosition="end" autoFocus onClick={() => next(A)}>{A.i < A.list.length - 1 ? 'اسم بعد' : 'دیدن نمره'}</Btn>
          </div>
        </>
      )}
      <p className="kbd mt-4 text-center">اسم {fa(A.i + 1)} از {fa(A.list.length)}<span className="hint"> · میانبر: ۱، ۲، ۳</span></p>
    </>
  )
}

function Result({ A }: { A: any }) {
  const right = A.res.filter((r: any) => r.ok).length
  const g = gradeOf(right, A.list.length)
  const miss = A.list.filter((_: any, i: number) => !A.res[i].ok)
  return (
    <div className="result">
      <Stamp g={g} />
      <h2>{headFor(g)}</h2>
      <p>{fa(right)} آرتیکل از {fa(A.list.length)} درست بود.{miss.length ? ' این‌ها را با رنگشان حفظ کن:' : ''}</p>
      <Medal m={A.milestone} />
      {miss.length > 0 && <div className="mb-5 flex justify-center"><WordChips list={miss} lang="de" /></div>}
      <div className="act flex flex-wrap justify-center gap-3">
        <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.again} onClick={() => startArts(A.which === 'mine' ? 'mine' : 'all')}>۱۰ اسم دیگر</Btn>
        {miss.length > 0 && <Btn size="lg" className="bg-page text-ink" onClick={() => startArts('hard')}>فقط اسم‌های سخت</Btn>}
        <Btn size="lg" className="bg-page text-ink" icon={Icon.home} onClick={() => go('home')}>امروز</Btn>
      </div>
    </div>
  )
}

export default function Articles() {
  if (app.lang !== 'de') {
    return (
      <section className="paper"><div className="margin" /><div className="in">
        <h1 className="disp text-[clamp(26px,5vw,36px)] leading-[48px]">آرتیکل فقط در آلمانی است</h1>
        <p className="sub">در انگلیسی همه اسم‌ها فقط <Lat lang="en">the</Lat> دارند. برای تمرین der، die و das زبان را آلمانی کن.</p>
        <Btn size="lg" className="bg-pen text-on-pen" onClick={() => setLang('de')}>رفتن به آلمانی</Btn>
      </div></section>
    )
  }
  const A = app.A
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="paper"><div className="margin" /><div className="in">
        {A && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <ExitBtn busy={A.phase !== 'done' && A.res.length > 0} onExit={() => { app.A = null }} />
              <h1 className="min-w-0 text-[20px]">{A.hard ? 'اسم‌های سخت' : A.which === 'mine' ? 'اسم‌های خودم' : 'آرتیکل‌ها'}</h1>
            </div>
            <Dots n={A.list.length} i={A.i} res={A.res} done={A.phase === 'done'} />
          </div>
        )}
        <div key={A ? A.sid + ':' + A.i : 'setup'}>{!A ? <Setup /> : A.phase === 'done' ? <Result A={A} /> : <Ask A={A} />}</div>
      </div></section>
      <Side />
    </div>
  )
}
