// Today: one clear "do this now" card and the streak. Everything else has its own page.
import * as st from '../../lib/store.js'
import { LANGS } from '../../lib/lessons.js'
import { S, app, go, pickId, source, doneToday, allWords, myWords } from '../state'
import { startSession, startReview } from './Dictation'
import { fa, Icon, Btn } from '../ui'
import { Num, Title } from '../kit'

type Step = { key: string; done: boolean; kicker: string; title: string; why: string; btn: string; run: () => void }

function steps(): Step[] {
  const L = source(pickId())
  const lname = LANGS[app.lang].name
  const due = st.boxDue(app.lang).length
  const cardsDue = allWords(app.lang).filter((w: any) => w.fa && st.cardDue(w.key)).length
  const list: Step[] = [{
    key: 'dict', done: doneToday(['dict', 'review']), kicker: 'دیکته ' + lname + (L.kind === 'text' ? ' · کلمه‌های من' : ''), title: L.t,
    why: fa(L.s.length) + ' کلمه را یکی‌یکی می‌شنوی و می‌نویسی. بعد هر غلط را با خودکار قرمز می‌بینی.',
    btn: 'شروع دیکته', run: () => startSession(L),
  }]
  if (due) list.push({
    key: 'review', done: doneToday(['review']), kicker: 'نوشتن دوباره', title: fa(due) + ' کلمه منتظر است',
    why: 'کلمه‌هایی که قبلاً غلط نوشتی. هر بار درست بنویسی، دیرتر برمی‌گردند.',
    btn: 'نوشتن دوباره', run: startReview,
  })
  list.push({
    key: 'cards', done: doneToday(['cards']) || !cardsDue, kicker: 'کارت‌های معنی', title: cardsDue ? fa(Math.min(12, cardsDue)) + ' کارت برای امروز' : 'کارت‌های امروز تمام شد',
    why: 'کلمه را می‌بینی و می‌شنوی و معنی‌اش را به یاد می‌آوری.',
    btn: 'مرور کارت‌ها', run: () => { app.C = null; go('cards') },
  })
  if (app.lang === 'de') list.push({
    key: 'art', done: doneToday(['art']), kicker: 'آرتیکل‌ها', title: 'der، die یا das؟',
    why: '۱۰ اسم با رنگ آرتیکلشان. هر اسم را با آرتیکلش حفظ کن.',
    btn: 'تمرین آرتیکل', run: () => { app.A = null; go('art') },
  })
  return list
}

export default function Home() {
  const all = steps()
  const next = all.find((s) => !s.done)
  const doneN = all.filter((s) => s.done).length
  const cur = st.streak(), best = st.bestStreak()
  const days = new Set(S.days)
  const practiced = days.has(st.today())
  const names = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
  const mine = myWords(app.lang)
  const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { iso: st.today(d), n: names[d.getDay()], today: k === 6 } })

  return (
    <div className="grid gap-5">
      <section className="paper" aria-labelledby="nowTitle">
        <div className="margin" />
        <div className="in">
          {next ? (
            <>
              <p className="kicker">کار بعدی تو · {next.kicker}</p>
              <h1 id="nowTitle" className="disp text-[clamp(30px,6vw,44px)] leading-[48px] text-pen"><Title key={next.key + next.title} text={next.title} /></h1>
              <p className="hand mt-0 text-[22px] leading-[48px]">{next.why}</p>
              <div className="my-3"><div className="meter" role="img" aria-label={fa(doneN) + ' از ' + fa(all.length) + ' کار امروز انجام شد'}><span style={{ width: (doneN / all.length) * 100 + '%' }} /></div>
                <p className="kbd mt-2">{fa(doneN)} از {fa(all.length)} کار امروز انجام شد</p></div>
              <Btn size="xl" className="bg-pen text-on-pen mt-2 min-w-[220px]" icon={Icon.play} onClick={next.run}>{next.btn}</Btn>
            </>
          ) : (
            <>
              <p className="kicker">امروز</p>
              <h1 id="nowTitle" className="disp text-[clamp(30px,6vw,44px)] leading-[48px] text-ok">کارهای امروز تمام شد</h1>
              <p className="hand mt-0 text-[22px] leading-[48px]">آفرین. اگر حوصله داری، یک دیکته دیگر بنویس. فردا کارهای تازه منتظرت است.</p>
              <Btn size="xl" className="bg-page text-ink mt-2 min-w-[220px]" icon={Icon.again} onClick={() => go('practice')}>یک دیکته دیگر</Btn>
            </>
          )}
        </div>
      </section>

      <section className="card" aria-labelledby="mineTitle">
        <h2 id="mineTitle">کلمه‌های خودم</h2>
        <p className="sub">{mine.length
          ? fa(mine.length) + ' کلمه ' + LANGS[app.lang].name + ' از خودت داری. دیکته، کارت‌ها' + (app.lang === 'de' ? ' و تمرین آرتیکل' : '') + ' اول سراغ همین‌ها می‌روند.'
          : 'کلمه‌هایی که سر کلاس یا در کتاب یاد می‌گیری را اضافه کن. دیکته، کارت‌ها' + (app.lang === 'de' ? ' و تمرین آرتیکل' : '') + ' اول سراغ همین‌ها می‌روند.'}</p>
        <Btn size="lg" className={mine.length ? 'bg-page text-ink' : 'bg-pen text-on-pen'} icon={Icon.plus} onClick={() => go('write')}>{mine.length ? 'کلمه‌های تازه' : 'اضافه کردن کلمه‌های خودم'}</Btn>
      </section>

      <section className="card" aria-labelledby="streakTitle">
        <div className="flex items-center gap-4">
          <span className="flame scale-150" aria-hidden="true">{Icon.flame}</span>
          <div className="flex-1">
            <h2 id="streakTitle" className="!mb-0"><span className="disp text-[34px] text-pen"><Num n={cur} size={34} /></span> روز پشت سر هم</h2>
            <p className="sub !mb-0">بهترین زنجیره: {fa(best)} روز</p>
          </div>
        </div>
        <div className="week mt-4" aria-label="هفت روز گذشته">
          {week.map((d) => <div key={d.iso}><i className={(days.has(d.iso) ? 'done ' : '') + (d.today ? 'today' : '')} />{d.n}</div>)}
        </div>
        <p className="mt-4 mb-0 text-[15px]">
          {practiced ? <><b className="okc">تمرین امروز انجام شد.</b> فردا هم تمرین کن تا زنجیره {fa(cur + 1)} روزه شود.</>
            : cur ? <>امروز یک تمرین بکن تا زنجیره {fa(cur)} روزه‌ات نشکند.</> : <>امروز یک تمرین بکن و زنجیره را شروع کن.</>}
        </p>
      </section>
    </div>
  )
}
