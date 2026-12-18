// Dictation: pick a lesson, listen, write, see the red-pen correction, get a grade.
import { useEffect, useRef, useState } from 'react'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { check, grade } from '../../lib/check.js'
import { LANGS, LEVELS, LESSONS, wordsOf } from '../../lib/lessons.js'
import { say, stop } from '../../lib/speech.js'
import { S, app, emit, go, allSources, source, pickId, setPick, markPractice, type Source } from '../state'
import { Dots, FixBox, Icon, KeyBar, Medal, Stamp, Tips, WordChips, fa, headFor } from '../ui'

export function startSession(src: Source | { t: string; id: string; s: string[]; w?: any[] }, kind: 'dict' | 'review' = 'dict') {
  stop()
  app.P = { sid: Date.now(), lang: app.lang, title: src.t, id: src.id, kind, s: src.s, w: (src as any).w || [], i: 0, phase: 'listen', ans: [], res: [], noVoice: false, saved: false, auto: true }
  go('practice')
}
export function startReview() {
  const words = st.boxDue(app.lang).slice(0, 10).map((x: any) => x.w)
  if (!words.length) { toast('امروز کلمه‌ای برای نوشتن دوباره نیست'); return }
  startSession({ t: 'نوشتن دوباره کلمه‌ها', id: 'review', s: words }, 'review')
}

function finish(P: any) {
  P.phase = 'done'
  if (P.saved) return
  P.saved = true
  const lost = P.res.reduce((a: number, r: any) => a + r.lost, 0)
  for (const r of P.res) st.addMist(P.lang, r.fam)
  if (P.kind === 'review') P.s.forEach((w: string, i: number) => st.boxResult(w, P.lang, P.res[i].lost === 0))
  else st.boxAdd(P.res.flatMap((r: any) => r.wrong), P.lang)
  P.milestone = markPractice()
  st.addSession({ id: Date.now().toString(36), date: st.today(), lang: P.lang, kind: P.kind, title: P.title, lost, grade: grade(lost), items: P.s.map((s: string, i: number) => ({ s, a: P.ans[i] || '' })) })
  st.save()
}

/* lesson words that appear in a sentence */
function wordsIn(sentence: string, words: any[]) {
  const s = sentence.toLowerCase()
  return words.filter((w) => new RegExp('(^|[^a-zäöüß])' + w.w.toLowerCase() + '([^a-zäöüß]|$)').test(s) || (w.p && s.includes(w.p.split(' ').pop().toLowerCase())))
}

function Setup() {
  const L = source(pickId())
  const [peek, setPeek] = useState(false)
  const opts = allSources().map((x) => ({ value: x.id, label: (x.kind === 'lesson' ? LEVELS[x.lv as 1] : 'متن من') + ' · ' + x.t }))
  return (
    <section className="paper" aria-labelledby="dTitle">
      <div className="margin" />
      <div className="in">
        <p className="kicker">دیکته {LANGS[app.lang].name}</p>
        <h1 id="dTitle" className="disp text-[clamp(28px,5vw,40px)] leading-[48px]">{L.t}</h1>
        <p className="sub">{L.kind === 'lesson' ? 'سطح ' + LEVELS[L.lv as 1] : 'متن خودم'} · {fa(L.s.length)} جمله · متن پنهان است تا خودت بشنوی</p>
        <div className="max-w-md"><GlassSelect label="درس" options={opts} value={L.id} onValueChange={(v: string | null) => { setPeek(false); setPick(v || '') }} /></div>
        <div className={'lines mt-4' + (peek ? ' peek' : '')} dir="ltr" lang={app.lang} aria-hidden={!peek}>
          {L.s.map((s, i) => <p key={i}>{s}</p>)}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startSession(L)}>شروع دیکته</GlassButton>
          <GlassButton material="tinted" size="lg" className="bg-page text-ink" icon={Icon.eye} aria-pressed={peek} onClick={() => setPeek(!peek)}>{peek ? 'پنهان کن' : 'متن را ببین'}</GlassButton>
          <GlassButton material="tinted" size="lg" className="bg-page text-ink" icon={Icon.plus} onClick={() => go('write')}>ساختن متن خودم</GlassButton>
        </div>
      </div>
    </section>
  )
}

function Result({ P }: { P: any }) {
  const lost = P.res.reduce((a: number, r: any) => a + r.lost, 0)
  const g = grade(lost)
  const wrong = [...new Set<string>(P.res.flatMap((r: any) => r.wrong.map((x: any) => x.w)))]
  const msg = P.kind === 'review'
    ? (wrong.length ? 'کلمه‌های غلط دوباره به خانه ۱ برگشتند.' : 'همه کلمه‌ها یک خانه جلو رفتند.')
    : (wrong.length ? fa(wrong.length) + ' کلمه به جعبه مرور رفت تا دوباره بنویسی.' : 'هیچ کلمه‌ای به جعبه مرور نرفت.')
  const isLesson = LESSONS.some((l: any) => l.id === P.id)
  return (
    <div className="result">
      <Stamp g={g} />
      <h2>{headFor(g)}</h2>
      <p>{msg} زنجیره‌ات {fa(st.streak())} روزه است.</p>
      <Medal m={P.milestone} />
      {wrong.length > 0 && <div className="words lat mb-5 justify-center" dir="ltr">{wrong.map((w) => <span key={w}>{w}</span>)}</div>}
      <div className="flex flex-wrap justify-center gap-3">
        <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.again} onClick={() => startSession(P.kind === 'review' ? { t: P.title, id: 'review', s: P.s } : source(P.id), P.kind)}>دوباره همین</GlassButton>
        {isLesson && <GlassButton material="tinted" size="lg" className="bg-page text-ink" icon={Icon.cards} onClick={() => { app.cLesson = P.id; app.C = null; app.cMode = 'mean'; go('cards') }}>کارت‌های همین درس</GlassButton>}
        <GlassButton material="tinted" size="lg" className="bg-page text-ink" icon={Icon.home} onClick={() => go('home')}>امروز</GlassButton>
      </div>
    </div>
  )
}

function Session({ P }: { P: any }) {
  const ans = useRef<HTMLTextAreaElement>(null)
  const nextBtn = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [flash, setFlash] = useState('')
  const unit = P.kind === 'review' ? 'کلمه' : 'جمله'
  const words = useRef<any[] | null>(null)

  const play = async () => {
    setPlaying(true)
    const how = await say(P.s[P.i], P.lang, S.settings.rate)
    setPlaying(false)
    if (how === 'none' && !P.noVoice) { P.noVoice = true; emit() }
    ans.current?.focus({ preventScroll: true })
  }
  // read the next sentence by itself once it is on screen (a setting)
  useEffect(() => {
    if (P.phase === 'listen' && P.auto && S.settings.auto) { P.auto = false; const h = setTimeout(play, 350); return () => clearTimeout(h) }
    if (P.phase === 'checked') nextBtn.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [P.i, P.phase])

  const doCheck = () => {
    const v = (ans.current?.value || '').trim()
    if (!v) { toast('اول بشنو و بنویس'); ans.current?.focus(); return }
    stop()
    P.ans[P.i] = v
    P.res[P.i] = check(v, P.s[P.i], P.lang)
    P.phase = 'checked'
    emit()
  }
  const next = () => {
    if (P.i < P.s.length - 1) { P.i++; P.phase = 'listen'; P.auto = true } else finish(P)
    emit()
  }
  const showFlash = () => { setFlash(P.s[P.i]); setTimeout(() => setFlash(''), 3000) }

  if (P.phase === 'done') return <Result P={P} />
  const r = P.res[P.i]
  if (P.kind === 'dict' && !words.current) words.current = LESSONS.some((l: any) => l.id === P.id) ? wordsOf(P.lang, P.id) : wordsOf(P.lang)
  const inWords = r && P.kind === 'dict' ? wordsIn(P.s[P.i], words.current || []) : []

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <GlassButton material="tinted" size="xl" className="bg-pen text-on-pen w-16 !px-0" aria-label={'پخش ' + unit} icon={Icon.play} onClick={play} />
        <div className={'wave' + (playing ? ' on' : '')} aria-hidden="true">{Array.from({ length: 12 }, (_, k) => <i key={k} />)}</div>
        <GlassTabs size="sm" aria-label="سرعت خواندن" value={S.settings.rate >= 0.85 ? '1' : '0.7'}
          options={[{ value: '0.7', label: 'آرام' }, { value: '1', label: 'عادی' }]}
          onValueChange={(v: string | null) => { S.settings.rate = Number(v || 1); st.save(); emit() }} />
        <span className="kbd">{unit} {fa(P.i + 1)} از {fa(P.s.length)}</span>
      </div>
      {P.noVoice && P.phase === 'listen' && (
        <div className="note">
          <b>این دستگاه صدای {(LANGS as any)[P.lang].name} ندارد.</b> بهتر است یک نفر {unit} را بلند بخواند. اگر تنها هستی، {unit} را چند ثانیه نشان می‌دهیم.
          <div className="mt-2"><GlassButton material="tinted" size="sm" className="bg-paper text-ink" onClick={showFlash}>نشان بده</GlassButton></div>
          <span className="flash lat" dir="ltr" aria-live="polite" style={{ opacity: flash ? 1 : 0 }}>{flash}</span>
        </div>
      )}
      {P.phase === 'listen' ? (
        <>
          <label htmlFor="ans" className="kbd">چیزی که می‌شنوی را به {(LANGS as any)[P.lang].name} بنویس</label>
          <textarea id="ans" ref={ans} key={P.i} className="answer" dir="ltr" lang={P.lang} defaultValue={P.ans[P.i] || ''}
            placeholder={P.lang === 'de' ? 'Hier schreiben…' : 'Write here…'} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            onChange={(e) => { P.ans[P.i] = e.target.value }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); doCheck() } }} />
          <KeyBar target={() => ans.current} />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.check} onClick={doCheck}>تصحیح کن</GlassButton>
            <span className="kbd">Enter برای تصحیح</span>
          </div>
        </>
      ) : (
        <>
          <FixBox r={r} lang={P.lang} label={P.s[P.i]} />
          <Tips r={r} />
          {inWords.length > 0 && <><h3 className="h3">کلمه‌های این جمله</h3><WordChips list={inWords} lang={P.lang} /></>}
          <div ref={nextBtn} className="mt-5 flex flex-wrap gap-3">
            <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.arrow} iconPosition="end" onClick={next}>{P.i < P.s.length - 1 ? unit + ' بعد' : 'دیدن نمره'}</GlassButton>
            <GlassButton material="tinted" size="lg" className="bg-page text-ink" icon={Icon.again} onClick={() => { P.phase = 'listen'; P.ans[P.i] = ''; emit() }}>دوباره بنویس</GlassButton>
          </div>
        </>
      )}
    </>
  )
}

export default function Dictation() {
  const P = app.P && app.P.lang === app.lang ? app.P : null
  if (!P) return <Setup />
  return (
    <section className="paper" aria-labelledby="pTitle">
      <div className="margin" />
      <div className="in">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 id="pTitle" className="text-[20px]">{P.title}</h1>
          <Dots n={P.s.length} i={P.i} res={P.res} done={P.phase === 'done'} />
        </div>
        <Session P={P} key={P.sid} />
      </div>
    </section>
  )
}
