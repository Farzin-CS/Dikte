// My words: type or paste words, one per line, with an optional article and meaning
// ("der Tisch = میز"). Save the list and practise it as dictation, cards and articles.
import { useState } from 'react'
import { Field } from '@ui-sdk/react/field'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { LANGS } from '../../lib/lessons.js'
import { S, app, emit, pickId, setPick, source, parseWords } from '../state'
import { confirm } from '../confirm'
import { startSession } from './Dictation'
import { Icon, fa, Btn, Lat, Noun, VoiceTip, NaturalVoice } from '../ui'

export default function Write() {
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const lname = LANGS[app.lang].name
  const de = app.lang === 'de'
  const words = parseWords(text, app.lang)
  // a capitalised German word with no article is most likely a noun whose article is missing
  const bare = de ? words.filter((w) => !w.a && /^\p{Lu}/u.test(w.w)) : []
  const mine = S.texts.filter((t: any) => t.lang === app.lang)

  const save = (andPractice: boolean) => {
    if (!words.length) { toast('اول چند کلمه بنویس'); return }
    const id = st.addText(name.trim(), words, app.lang)
    setName(''); setText('')
    setPick(id)
    if (andPractice) startSession(source(id))
    else toast('ذخیره شد')
  }
  const del = async (t: any) => {
    if (!(await confirm({ title: 'این فهرست پاک شود؟', text: '«' + t.t + '» از کلمه‌های تو پاک می‌شود. کارنامه‌ات سر جایش می‌ماند.', yes: 'پاک کن' }))) return
    st.delText(t.id)
    if (pickId() === t.id) setPick('')
    emit()
  }

  return (
    <div className="grid gap-5">
      <section className="paper" aria-labelledby="wTitle">
        <div className="in">
          <h1 id="wTitle" className="disp text-[clamp(26px,5vw,36px)] leading-[48px]">کلمه‌های {lname} خودت را اضافه کن</h1>
          <p className="sub">
            هر کلمه را در یک خط بنویس. معنی فارسی را بعد از = بنویس تا کارت معنی هم داشته باشی.
            {de && <> اسم‌ها را با آرتیکلشان بنویس تا در تمرین آرتیکل هم بیایند: <span className="whitespace-nowrap"><Lat lang="de">der Tisch = میز</Lat></span></>}
            {!de && <> مثلاً: <span className="whitespace-nowrap"><Lat lang="en">kitchen = آشپزخانه</Lat></span></>}
          </p>
          <Field className="mb-4 grid max-w-md gap-1.5">
            <label className="kbd" htmlFor="tName">نام فهرست</label>
            <GlassInput id="tName" size="lg" className="w-full" placeholder="مثلاً: درس ۳ کتاب" value={name} onChange={(e: any) => setName(e.target.value)} clearLabel="پاک کردن" />
          </Field>
          <label htmlFor="tText" className="kbd">کلمه‌ها</label>
          <textarea id="tText" className="editor" dir="ltr" lang={app.lang} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={de ? 'der Tisch = میز\ndie Lampe = چراغ\nschnell = سریع' : 'kitchen = آشپزخانه\nwrite = نوشتن'}
            autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
          <h3 className="h3">پیش‌نمایش</h3>
          {words.length ? (
            <div className="chips">{words.map((w) => <span key={w.full} className="wchip"><Noun w={w} />{w.fa && <span>{w.fa}</span>}</span>)}</div>
          ) : <p className="empty">کلمه‌ای نوشته نشده.</p>}
          {bare.length > 0 && (
            <div className="note mt-3" role="status">
              <b>این اسم‌ها آرتیکل ندارند:</b> <Lat lang="de">{bare.map((w) => w.w).join('، ')}</Lat>. آرتیکلشان را جلویشان بنویس (der، die یا das) تا در دیکته و تمرین آرتیکل درست بیایند.
            </div>
          )}
          <div className="mt-3"><NaturalVoice fallback={<VoiceTip />} /></div>
          <p className="kbd mt-2">{fa(words.length)} کلمه{de ? ' · ' + fa(words.filter((w) => w.a).length) + ' اسم با آرتیکل' : ''} · {fa(words.filter((w) => w.fa).length)} با معنی</p>
          <div className="act mt-5 flex flex-wrap gap-3">
            <Btn size="lg" className="bg-pen text-on-pen" icon={Icon.play} disabled={!words.length} onClick={() => save(true)}>ذخیره و دیکته</Btn>
            <Btn size="lg" className="bg-page text-ink" disabled={!words.length} onClick={() => save(false)}>فقط ذخیره</Btn>
          </div>
        </div>
      </section>
      <section className="card" aria-labelledby="mineTitle">
        <h2 id="mineTitle">کلمه‌های من</h2>
        {mine.length ? (
          <div className="grid gap-3">
            {mine.map((t: any) => {
              const src = source(t.id)
              return (
                <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-page p-3">
                  <div className="min-w-0 flex-1"><b>{t.t}</b><div className="kbd">{fa(src.s.length)} کلمه</div></div>
                  <Btn size="md" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startSession(src)}>دیکته</Btn>
                  <Btn size="md" className="bg-redbg text-red w-10 !px-0" icon={Icon.trash} aria-label={'پاک کردن ' + t.t} onClick={() => del(t)} />
                </div>
              )
            })}
          </div>
        ) : <p className="empty">هنوز کلمه {lname} اضافه نکرده‌ای.</p>}
        <p className="kbd mt-3">کلمه‌ها فقط روی همین دستگاه و در همین مرورگر ذخیره می‌شوند. اگر داده‌های سایت را پاک کنی، پاک می‌شوند.</p>
      </section>
    </div>
  )
}
