// My text: type or paste a text, see its sentences and hard letters, save it and practise it.
import { useState } from 'react'
import { Field } from '@ui-sdk/react/field'
import { GlassButton } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../../lib/store.js'
import { splitSentences, TRICKY } from '../../lib/check.js'
import { LANGS } from '../../lib/lessons.js'
import { S, app, emit, pickId, setPick, source } from '../state'
import { confirm } from '../confirm'
import { startSession } from './Dictation'
import { Icon, fa } from '../ui'

export default function Write() {
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const lname = LANGS[app.lang].name
  const ss: string[] = splitSentences(text)
  const re = new RegExp(TRICKY[app.lang as 'de'].source, TRICKY[app.lang as 'de'].flags)
  let hard = 0
  const preview = ss.map((s, i) => {
    const out: (string | React.ReactElement)[] = []
    let last = 0
    for (const m of s.matchAll(re)) { out.push(s.slice(last, m.index), <mark key={m.index}>{m[0]}</mark>); last = m.index! + m[0].length; hard++ }
    out.push(s.slice(last))
    return <div key={i}>{out}</div>
  })
  const mine = S.texts.filter((t: any) => t.lang === app.lang)

  const save = (andPractice: boolean) => {
    if (!ss.length) { toast('اول متنی بنویس'); return }
    const id = st.addText(name.trim(), ss, app.lang)
    setName(''); setText('')
    setPick(id)
    if (andPractice) startSession(source(id))
    else toast('ذخیره شد')
  }
  const del = async (t: any) => {
    if (!(await confirm({ title: 'این متن پاک شود؟', text: '«' + t.t + '» از متن‌های تو پاک می‌شود. کارنامه‌ات سر جایش می‌ماند.', yes: 'پاک کن' }))) return
    st.delText(t.id)
    if (pickId() === t.id) setPick(app.lang + '1')
    emit()
  }

  return (
    <div className="grid gap-5">
      <section className="paper" aria-labelledby="wTitle">
        <div className="margin" />
        <div className="in">
          <h1 id="wTitle" className="disp text-[clamp(26px,5vw,36px)] leading-[48px]">دیکته {lname} خودت را بساز</h1>
          <p className="sub">متن {lname} را بنویس یا از کتاب بچسبان. دیکته جمله‌ها را جدا می‌کند و حروف سخت را نشان می‌دهد.</p>
          <Field className="mb-4 grid max-w-md gap-1.5">
            <label className="kbd" htmlFor="tName">نام متن</label>
            <GlassInput id="tName" size="lg" className="w-full" placeholder="مثلاً: درس ۳ کتاب" value={name} onChange={(e: any) => setName(e.target.value)} clearLabel="پاک کردن" />
          </Field>
          <label htmlFor="tText" className="kbd">متن</label>
          <textarea id="tText" className="editor" dir="ltr" lang={app.lang} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={app.lang === 'de' ? 'Schreib hier deinen Text…' : 'Type or paste your text here…'} spellCheck={false} />
          <h3 className="h3">پیش‌نمایش</h3>
          <div className="hl" dir="ltr" lang={app.lang}>{ss.length ? preview : <p className="empty" dir="rtl">متنی نوشته نشده.</p>}</div>
          <p className="kbd mt-2">{fa(ss.length)} جمله · {fa(hard)} جای سخت (قرمز){app.lang === 'de' ? '، مثل ä ö ü ß و ie' : '، مثل حرف بی‌صدا و حرف دوتایی'}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.play} disabled={!ss.length} onClick={() => save(true)}>ذخیره و تمرین</GlassButton>
            <GlassButton material="tinted" size="lg" className="bg-page text-ink" disabled={!ss.length} onClick={() => save(false)}>فقط ذخیره</GlassButton>
          </div>
        </div>
      </section>
      <section className="card" aria-labelledby="mineTitle">
        <h2 id="mineTitle">متن‌های من</h2>
        {mine.length ? (
          <div className="grid gap-3">
            {mine.map((t: any) => (
              <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-page p-3">
                <div className="min-w-0 flex-1"><b>{t.t}</b><div className="kbd">{fa(t.s.length)} جمله</div></div>
                <GlassButton material="tinted" size="md" className="bg-pen text-on-pen" icon={Icon.play} onClick={() => startSession(source(t.id))}>تمرین</GlassButton>
                <GlassButton material="tinted" size="md" className="bg-redbg text-red w-10 !px-0" icon={Icon.trash} aria-label={'پاک کردن ' + t.t} onClick={() => del(t)} />
              </div>
            ))}
          </div>
        ) : <p className="empty">هنوز متن {lname} نساخته‌ای.</p>}
      </section>
    </div>
  )
}
