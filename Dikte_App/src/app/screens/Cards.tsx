// Word cards: see a word and recall its meaning, or see the meaning and write the word.
import { useEffect, useRef } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { check, gradeOf } from '../../lib/check.js'
import { LANGS } from '../../lib/lessons.js'
import { stop } from '../../lib/speech.js'
import { app, emit, go, allSources, allWords, source, markPractice } from '../state'
import { Dots, ExitBtn, FixBox, Icon, KeyBar, Lat, Medal, Noun, SayButton, Stamp, Tips, WordChips, fa, headFor, shuffle, speak, Btn } from '../ui'

/* words with a meaning: one list, or all of them with my own first */
const pool = () => (app.cLesson ? source(app.cLesson).w : allWords()).filter((w: any) => w.fa)

function startCards(all: boolean) {
  stop()
  const p = pool()
  let list = p.filter((w: any) => st.cardDue(w.key)).sort((x: any, y: any) => ((st.cardOf(x.key) || { b: -1 }).b - (st.cardOf(y.key) || { b: -1 }).b))
  if (all || !list.length) list = shuffle(p)
  list = list.slice(0, 12)
  if (!list.length) { toast('کارتی پیدا نشد'); return }
  app.C = { sid: Date.now(), lang: app.lang, mode: app.cMode, list, i: 0, flipped: false, res: [], phase: 'go', saved: false, title: app.cLesson ? source(app.cLesson).t : 'همه کلمه‌ها' }
  emit()
  if (app.C.mode === 'mean') setTimeout(() => { if (app.C?.phase === 'go') speak(app.C.list[0].full, app.C.lang) }, 400)
}

function finishCards(C: any) {
  C.phase = 'done'
  if (C.saved) return
  C.saved = true
  const right = C.res.filter((r: any) => r && r.ok).length
  C.milestone = markPractice()
  st.addSession({ id: Date.now().toString(36), date: st.today(), lang: C.lang, kind: 'cards', title: 'کارت‌ها: ' + C.title, lost: C.list.length - right, grade: gradeOf(right, C.list.length), items: C.list.map((w: any, i: number) => ({ s: w.full, fa: w.fa, a: w.a || '', ok: !!(C.res[i] && C.res[i].ok) })) })
  st.save()
}
function nextCard(C: any) {
  stop()
  if (C.i < C.list.length - 1) {
    C.i++; C.flipped = false
    if (C.mode === 'mean') setTimeout(() => { if (app.C === C && C.phase === 'go') speak(C.list[C.i].full, C.lang) }, 350)
  } else finishCards(C)
  emit()
}
function answer(C: any, ok: boolean) {
  if (C.phase !== 'go') return
  const w = C.list[C.i]
  if (!C.res[C.i]) C.res[C.i] = { ok, lost: ok ? 0 : 1 }
  st.cardResult(w.key, ok)
  if (C.lang === 'de' && w.a && C.mode === 'write') st.artResult(w.key, C.res[C.i].artOk !== false)
  st.save()
  nextCard(C)
}

const Example = ({ w, lang }: { w: any; lang: string }) => {
  if (!w.ex) return null
  const parts = w.ex.split(new RegExp('(' + w.w + ')', 'i'))
  return <p className="cex" dir="ltr" lang={lang}>{parts.map((p: string, i: number) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</p>
}

function Setup() {
  const p = pool()
  const due = p.filter((w: any) => st.cardDue(w.key)).length
  const known = p.filter((w: any) => (st.cardOf(w.key) || {}).b >= 3).length
  const opts = [{ value: 'all', label: 'همه کلمه‌ها' }, ...allSources().filter((x) => x.w.some((w: any) => w.fa)).map((x) => ({ value: x.id, label: (x.kind === 'text' ? 'کلمه‌های من · ' : '') + x.t }))]
  return (
    <section className="paper" aria-labelledby="cTitle">
      <div className="margin" />
      <div className="in">
        <h1 id="cTitle" className="disp text-[clamp(26px,5vw,36px)] leading-[48px]">معنی کلمه‌ها را با کارت یاد بگیر</h1>
        <p className="sub">هر کارت یک کلمه {LANGS[app.lang].name} است{app.lang === 'de' ? ' با آرتیکلش' : ''}. کارتی که بلد باشی دیرتر برمی‌گردد و کارتی که بلد نباشی فردا دوباره می‌آید.</p>
        <div className="cstats">
          <div><b>{fa(due)}</b><small>کارت امروز</small></div>
          <div><b>{fa(known)}</b><small>کارت محکم</small></div>
          <div><b>{fa(p.length)}</b><small>همه کارت‌ها</small></div>
        </div>
        <h3 className="h3">چطور تمرین کنی؟</h3>
        <GlassTabs aria-label="نوع تمرین" value={app.cMode} onValueChange={(v: 'mean' | 'write') => { app.cMode = v; emit() }}
          options={[{ value: 'mean', label: 'معنی را بگو', icon: Icon.eye }, { value: 'write', label: 'کلمه را بنویس', icon: Icon.pen }]} />
        <p className="kbd mt-2">{app.cMode === 'mean' ? 'کلمه را می‌بینی و می‌شنوی، معنی‌اش را به یاد می‌آوری.' : 'معنی را می‌بینی و کلمه را می‌نویسی.'}</p>
        <h3 className="h3">از کدام فهرست؟</h3>
        <div className="max-w-md"><GlassSelect label="فهرست" options={opts} value={app.cLesson || 'all'} onValueChange={(v: string | null) => { app.cLesson = !v || v === 'all' ? '' : v; emit() }} /></div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startCards(false)}>{due ? 'شروع ' + fa(Math.min(12, due)) + ' کارت' : 'تمرین دوباره کارت‌ها'}</Btn>
          {due > 0 && <Btn size="lg" className="bg-page text-ink" onClick={() => startCards(true)}>تمرین همه کارت‌ها</Btn>}
        </div>
      </div>
    </section>
  )
}

function Result({ C }: { C: any }) {
  const right = C.res.filter((r: any) => r && r.ok).length
  const g = gradeOf(right, C.list.length)
  const miss = C.list.filter((_: any, i: number) => !(C.res[i] && C.res[i].ok))
  return (
    <div className="result">
      <Stamp g={g} />
      <h2>{headFor(g)}</h2>
      <p>{fa(right)} کارت از {fa(C.list.length)} را بلد بودی. کارت‌هایی که بلد نبودی فردا دوباره می‌آیند.</p>
      <Medal m={C.milestone} />
      {miss.length > 0 && <div className="mb-5 flex justify-center"><WordChips list={miss} lang={C.lang} /></div>}
      <div className="flex flex-wrap justify-center gap-3">
        <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.again} onClick={() => startCards(true)}>دوباره</Btn>
        <Btn size="lg" className="bg-page text-ink" onClick={() => { app.C = null; emit() }}>فهرست دیگر</Btn>
        <Btn size="lg" className="bg-page text-ink" icon={Icon.home} onClick={() => go('home')}>امروز</Btn>
      </div>
    </div>
  )
}

function Mean({ C }: { C: any }) {
  const w = C.list[C.i]
  const flip = () => { C.flipped = !C.flipped; emit() }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as Element
      if (t.closest?.('input,textarea,select,[role=dialog]') || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.replace(/[۱۲]/, (c) => String('۱۲'.indexOf(c) + 1))
      if (k === ' ') { e.preventDefault(); flip() }
      else if (C.flipped && k === '1') answer(C, false)
      else if (C.flipped && k === '2') answer(C, true)
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [C])
  return (
    <>
      <button type="button" className={'flip' + (C.flipped ? ' on' : '')} onClick={flip} aria-label={C.flipped ? 'معنی: ' + w.fa : 'کارت: ' + w.full + '. برای دیدن معنی بزن'}>
        <div className="face front"><span className="badge">{(LANGS as any)[C.lang].native}</span><div className="cword hand"><Noun w={w} /></div><span className="kbd">بزن تا معنی را ببینی</span></div>
        <div className="face back"><span className="badge">معنی</span><div className="cmean">{w.fa}</div><div className="cword sm hand"><Noun w={w} /></div>
          {w.p && <p className="cplural">جمع: <Lat lang="de">{w.p}</Lat></p>}<Example w={w} lang={C.lang} /></div>
      </button>
      <div className="mt-4 flex items-center justify-between gap-3">
        <SayButton text={w.full} lang={C.lang} label={'شنیدن ' + w.full} />
        <span className="kbd">کارت {fa(C.i + 1)} از {fa(C.list.length)}</span>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {C.flipped ? (
          <>
            <Btn size="lg" className="bg-redbg text-red" icon={Icon.x} onClick={() => answer(C, false)}>بلد نبودم</Btn>
            <Btn size="lg" className="bg-ok text-on-pen" icon={Icon.check} onClick={() => answer(C, true)}>بلد بودم</Btn>
          </>
        ) : <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.eye} onClick={flip}>دیدن معنی</Btn>}
      </div>
      <p className="kbd mt-3 text-center">میانبر: فاصله برای برگرداندن، ۱ بلد نبودم، ۲ بلد بودم</p>
    </>
  )
}

function Write({ C }: { C: any }) {
  const w = C.list[C.i]
  const inp = useRef<HTMLInputElement>(null)
  const nextBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!C.flipped) { const h = setTimeout(() => inp.current?.focus({ preventScroll: true }), 60); return () => clearTimeout(h) }
    nextBox.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [C.i, C.flipped])
  const doCheck = () => {
    const v = (inp.current?.value || '').trim()
    if (!v) { toast('اول کلمه را بنویس'); inp.current?.focus(); return }
    const r = check(v, w.full, C.lang)
    C.res[C.i] = { ok: r.lost === 0, lost: r.lost === 0 ? 0 : 1, r, artOk: !(r.fam && (r.fam as any).art) }
    st.addMist(C.lang, r.fam)
    C.flipped = true
    emit()
    speak(w.full, C.lang)
  }
  const count = <span className="kbd">کارت {fa(C.i + 1)} از {fa(C.list.length)}</span>
  return (
    <>
      <div className="cask"><span className="badge">معنی</span><div className="cmean">{w.fa}</div><SayButton text={w.full} lang={C.lang} label="شنیدن کلمه" /></div>
      {!C.flipped ? (
        <>
          <label htmlFor="cAns" className="kbd">کلمه {(LANGS as any)[C.lang].name} را بنویس{C.lang === 'de' && w.a ? '، با آرتیکلش (der، die یا das)' : ''}</label>
          <input id="cAns" ref={inp} key={C.i} className="answer one" dir="ltr" lang={C.lang} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); doCheck() } }} />
          <KeyBar target={() => inp.current} />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.check} onClick={doCheck}>تصحیح کن</Btn>{count}
          </div>
        </>
      ) : (
        <>
          <FixBox r={C.res[C.i].r} lang={C.lang} label={w.full} />
          <Tips r={C.res[C.i].r} />
          {w.p && <p className="cplural mt-3">جمع: <Lat lang="de">{w.p}</Lat></p>}
          <Example w={w} lang={C.lang} />
          <div ref={nextBox} className="mt-5 flex flex-wrap items-center gap-3">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.arrow} iconPosition="end" onClick={() => answer(C, C.res[C.i].ok)}>{C.i < C.list.length - 1 ? 'کارت بعد' : 'دیدن نمره'}</Btn>{count}
          </div>
        </>
      )}
    </>
  )
}

export default function Cards() {
  const C = app.C && app.C.lang === app.lang ? app.C : null
  if (!C) return <Setup />
  return (
    <section className={C.mode === 'write' || C.phase === 'done' ? 'paper' : ''} aria-labelledby="cTitle2">
      {(C.mode === 'write' || C.phase === 'done') && <div className="margin" />}
      <div className={C.mode === 'write' || C.phase === 'done' ? 'in' : ''}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <ExitBtn busy={C.phase !== 'done' && C.res.length > 0} onExit={() => { app.C = null }} />
            <h1 id="cTitle2" className="min-w-0 text-[20px]">{C.title}</h1>
          </div>
          <Dots n={C.list.length} i={C.i} res={C.res} done={C.phase === 'done'} />
        </div>
        <div key={C.sid}>{C.phase === 'done' ? <Result C={C} /> : C.mode === 'mean' ? <Mean C={C} /> : <Write C={C} />}</div>
      </div>
    </section>
  )
}
