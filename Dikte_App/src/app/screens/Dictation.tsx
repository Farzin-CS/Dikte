// Dictation: pick a word list, hear one word at a time, write it, see the red-pen correction, get a grade.
// German nouns are read and written with their article (der Tisch), so spelling and article are learnt together.
import { useEffect, useRef, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { check, grade } from '../../lib/check.js'
import { LANGS, LEVELS } from '../../lib/lessons.js'
import { say, stop, setRate, hasRecording } from '../../lib/speech.js'
import { warmVoice, voiceState } from '../../lib/neural.js'
import { S, app, emit, go, allSources, allWords, source, pickId, setPick, markPractice, type Source } from '../state'
import { Dots, ExitBtn, FixBox, Icon, KeyBar, Medal, Stamp, Tips, WordChips, fa, headFor, Btn, VoiceTip, NaturalVoice } from '../ui'

export function startSession(src: Source | { t: string; id: string; s: string[]; w?: any[] }, kind: 'dict' | 'review' = 'dict') {
  stop()
  if (src.s.some((x) => !hasRecording(app.lang, x))) warmVoice(app.lang)
  app.P = { sid: Date.now(), lang: app.lang, title: src.t, id: src.id, kind, s: src.s, w: src.w || [], i: 0, phase: 'listen', ans: [], res: [], noVoice: false, saved: false, auto: true }
  go('practice')
}
export function startReview() {
  const words = st.boxDue(app.lang).slice(0, 10).map((x: any) => x.w)
  if (!words.length) { toast('امروز کلمه‌ای برای نوشتن دوباره نیست'); return }
  startSession({ t: 'نوشتن دوباره کلمه‌ها', id: 'review', s: words, w: allWords().filter((e: any) => words.includes(e.full)) }, 'review')
}

function finish(P: any) {
  P.phase = 'done'
  if (P.saved) return
  P.saved = true
  const lost = P.res.reduce((a: number, r: any) => a + r.lost, 0)
  for (const r of P.res) st.addMist(P.lang, r.fam)
  if (P.kind === 'review') P.s.forEach((w: string, i: number) => st.boxResult(w, P.lang, P.res[i].lost === 0))
  else st.boxAdd(P.s.flatMap((w: string, i: number) => (P.res[i].lost ? [{ w, i: (P.res[i].wrong[0] || {}).i || 0 }] : [])), P.lang)
  P.milestone = markPractice()
  st.addSession({ id: Date.now().toString(36), date: st.today(), lang: P.lang, kind: P.kind, title: P.title, lost, grade: grade(lost), items: P.s.map((s: string, i: number) => ({ s, a: P.ans[i] || '' })) })
  st.save()
}

function Setup() {
  const L = source(pickId())
  const [peek, setPeek] = useState(false)
  const opts = allSources().map((x) => ({ value: x.id, label: (x.kind === 'lesson' ? LEVELS[x.lv as 1] : 'کلمه‌های من') + ' · ' + x.t }))
  const mine = allSources().some((x) => x.kind === 'text')
  return (
    <section className="paper" aria-labelledby="dTitle">
      <div className="margin" />
      <div className="in">
        <p className="kicker">دیکته {LANGS[app.lang].name}</p>
        <h1 id="dTitle" className="disp text-[clamp(28px,5vw,40px)] leading-[48px]">{L.t}</h1>
        <p className="sub">{L.kind === 'lesson' ? 'سطح ' + LEVELS[L.lv as 1] : 'کلمه‌های خودم'} · {fa(L.s.length)} کلمه · هر کلمه را می‌شنوی و می‌نویسی{app.lang === 'de' ? '. اسم‌ها را با آرتیکلشان بنویس' : ''}</p>
        <div className="max-w-md"><GlassSelect label="فهرست کلمه‌ها" options={opts} value={L.id} onValueChange={(v: string | null) => { setPeek(false); setPick(v || '') }} /></div>
        {peek ? <div className="mt-4"><WordChips list={L.w} lang={app.lang} /></div> : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startSession(L)}>شروع دیکته</Btn>
          <Btn size="lg" className="bg-page text-ink" icon={Icon.eye} aria-pressed={peek} onClick={() => setPeek(!peek)}>{peek ? 'پنهان کن' : 'کلمه‌ها را ببین'}</Btn>
          <Btn size="lg" className="bg-page text-ink" icon={Icon.plus} onClick={() => go('write')}>{mine ? 'کلمه‌های تازه' : 'اضافه کردن کلمه‌های خودم'}</Btn>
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
  const hasCards = P.kind === 'dict' && P.w.some((e: any) => e.fa)
  return (
    <div className="result">
      <Stamp g={g} />
      <h2>{headFor(g)}</h2>
      <p>{msg} زنجیره‌ات {fa(st.streak())} روزه است.</p>
      <Medal m={P.milestone} />
      {wrong.length > 0 && <div className="words lat mb-5 justify-center" dir="ltr">{wrong.map((w) => <span key={w}>{w}</span>)}</div>}
      <div className="flex flex-wrap justify-center gap-3">
        <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.again} onClick={() => startSession(P.kind === 'review' ? { t: P.title, id: 'review', s: P.s, w: P.w } : source(P.id), P.kind)}>دوباره همین</Btn>
        {hasCards && <Btn size="lg" className="bg-page text-ink" icon={Icon.cards} onClick={() => { app.cLesson = P.id; app.C = null; app.cMode = 'mean'; go('cards') }}>کارت معنی همین کلمه‌ها</Btn>}
        <Btn size="lg" className="bg-page text-ink" icon={Icon.home} onClick={() => go('home')}>امروز</Btn>
      </div>
    </div>
  )
}

function Session({ P }: { P: any }) {
  const ans = useRef<HTMLInputElement>(null)
  const nextBtn = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [flash, setFlash] = useState('')
  const unit = 'کلمه'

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
  const entry = r ? P.w.find((e: any) => e.full === P.s[P.i]) : null

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Btn size="xl" className="bg-pen text-on-pen w-16 !px-0" aria-label={'پخش ' + unit} icon={Icon.play} onClick={play} />
        <div className={'wave' + (playing ? ' on' : '')} aria-hidden="true">{Array.from({ length: 12 }, (_, k) => <i key={k} />)}</div>
        <GlassTabs size="sm" aria-label="سرعت خواندن" value={S.settings.rate >= 0.85 ? '1' : '0.7'}
          options={[{ value: '0.7', label: 'آرام' }, { value: '1', label: 'عادی' }]}
          onValueChange={(v: string | null) => { S.settings.rate = Number(v || 1); setRate(S.settings.rate); st.save(); emit() }} />
        <span className="kbd">{unit} {fa(P.i + 1)} از {fa(P.s.length)}</span>
      </div>
      {P.noVoice && P.phase === 'listen' && (
        <div className="note">
          <b>این دستگاه صدای {(LANGS as any)[P.lang].name} ندارد.</b> بهتر است یک نفر {unit} را بلند بخواند. اگر تنها هستی، {unit} را چند ثانیه نشان می‌دهیم.
          <div className="mt-2"><Btn size="sm" className="bg-paper text-ink" onClick={showFlash}>نشان بده</Btn></div>
          <span className="flash lat" dir="ltr" aria-live="polite" style={{ opacity: flash ? 1 : 0 }}>{flash}</span>
          {voiceState(P.lang) !== 'ready' && <NaturalVoice langs={[P.lang]} fallback={<VoiceTip langs={[P.lang]} always intro={false} />} />}
        </div>
      )}
      {P.phase === 'listen' ? (
        <>
          <label htmlFor="ans" className="kbd">کلمه‌ای که می‌شنوی را به {(LANGS as any)[P.lang].name} بنویس{P.lang === 'de' ? '. اسم را با آرتیکلش بنویس، مثل der Tisch' : ''}</label>
          <input id="ans" ref={ans} key={P.i} className="answer one" dir="ltr" lang={P.lang} defaultValue={P.ans[P.i] || ''}
            placeholder={P.lang === 'de' ? 'Hier schreiben…' : 'Write here…'} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done"
            onChange={(e) => { P.ans[P.i] = e.target.value }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); doCheck() } }} />
          <KeyBar target={() => ans.current} />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.check} onClick={doCheck}>تصحیح کن</Btn>
            <span className="kbd">Enter برای تصحیح</span>
          </div>
        </>
      ) : (
        <>
          <FixBox r={r} lang={P.lang} label={P.s[P.i]} />
          <Tips r={r} />
          {entry && (entry.fa || entry.a) && <div className="mt-4"><WordChips list={[entry]} lang={P.lang} /></div>}
          <div ref={nextBtn} className="mt-5 flex flex-wrap gap-3">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.arrow} iconPosition="end" onClick={next}>{P.i < P.s.length - 1 ? unit + ' بعد' : 'دیدن نمره'}</Btn>
            <Btn size="lg" className="bg-page text-ink" icon={Icon.again} onClick={() => { P.phase = 'listen'; P.ans[P.i] = ''; emit() }}>دوباره بنویس</Btn>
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
          <div className="flex min-w-0 items-center gap-3">
            <ExitBtn busy={P.phase !== 'done' && P.res.length > 0} onExit={() => { app.P = null }} />
            <h1 id="pTitle" className="min-w-0 text-[20px]">{P.title}</h1>
          </div>
          <Dots n={P.s.length} i={P.i} res={P.res} done={P.phase === 'done'} />
        </div>
        <Session P={P} key={P.sid} />
      </div>
    </section>
  )
}
