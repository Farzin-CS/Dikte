// Progress: streak and grades, the grade chart, the practice calendar, mistake kinds, the review box and every session.
import { GlassButton } from '@/components/liquid-glass'
import * as st from '../../lib/store.js'
import { CATS, check } from '../../lib/check.js'
import { LANGS } from '../../lib/lessons.js'
import { S, app, emit } from '../state'
import { startReview } from './Dictation'
import { FixBox, Icon, Lat, Noun, fa, faDate } from '../ui'

const KIND: Record<string, string> = { dict: 'دیکته', review: 'نوشتن دوباره', cards: 'کارت', art: 'آرتیکل' }
const LTAG: Record<string, string> = { de: 'آلمانی', en: 'انگلیسی', fa: 'فارسی (نسخه قبل)' }

const Stat = ({ v, l, extra }: { v: string; l: string; extra?: React.ReactNode }) => <div className="stat"><b>{v}</b><small>{l}{extra}</small></div>

function Chart({ list }: { list: any[] }) {
  if (list.length < 2) return <p className="empty">بعد از دو تمرین، نمودار پیشرفت نمره‌هایت اینجا می‌آید.</p>
  const W = 600, H = 200, pad = 28, n = list.length
  const x = (i: number) => W - pad - i * (W - 2 * pad) / (n - 1)
  const y = (g: number) => H - pad - g / 20 * (H - 2 * pad)
  const pts = list.map((r, i) => x(i).toFixed(1) + ',' + y(r.grade).toFixed(1))
  const area = 'M' + pts[0] + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + ' L' + x(0) + ',' + y(0) + 'Z'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'نمودار نمره ' + fa(n) + ' تمرین آخر، از ' + fa(list[0].grade) + ' تا ' + fa(list[n - 1].grade)}>
      {[0, 10, 20].map((g) => <g key={g}><line x1={pad} x2={W - pad} y1={y(g)} y2={y(g)} className="gl" /><text x={pad - 6} y={y(g) + 4} className="gt" textAnchor="end">{fa(g)}</text></g>)}
      <path d={area} className="ar" />
      <polyline points={pts.join(' ')} className="ln" pathLength={1} />
      {list.map((r, i) => <circle key={i} cx={x(i)} cy={y(r.grade)} r={5} className="pt"><title>{r.title + ': ' + fa(r.grade)}</title></circle>)}
    </svg>
  )
}

function Calendar() {
  const set = new Set(S.days)
  const names = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
  const d = new Date(); d.setDate(d.getDate() - 28)
  while (d.getDay() !== 6) d.setDate(d.getDate() - 1) // weeks start on Saturday
  const end = st.today()
  const cells: { iso: string }[] = []
  for (let k = 0; k < 42; k++) { const iso = st.today(d); if (iso > end) break; cells.push({ iso }); d.setDate(d.getDate() + 1) }
  return (
    <div className="cal">
      {names.map((n) => <span className="cd" key={n}>{n}</span>)}
      {cells.map((c) => <i key={c.iso} className={(set.has(c.iso) ? 'on' : '') + (c.iso === end ? ' now' : '')} title={faDate(c.iso)} />)}
    </div>
  )
}

function MistRows({ list, m }: { list: any[]; m: any }) {
  const mx = Math.max(1, ...list.map((c) => m[c.k] || 0))
  return <>{list.map((c) => (
    <div className="famrow" key={c.k}>
      <div><b lang={app.lang}>{c.l}</b></div>
      <div><small>{c.name}</small><div className="bar"><span style={{ width: ((m[c.k] || 0) / mx * 100) + '%' }} /></div></div>
      <strong>{fa(m[c.k] || 0)}</strong>
    </div>
  ))}</>
}

function Detail({ x }: { x: any }) {
  if (x.kind === 'cards' || x.kind === 'art') {
    return <div className="chips">{x.items.map((it: any, i: number) => (
      <span key={i} className={'wchip ' + (it.ok ? 'okw' : 'badw')}>
        {it.a ? <Noun w={{ a: it.a, w: it.s.replace(/^(der|die|das) /, '') }} /> : <Lat lang={x.lang}>{it.s}</Lat>}<span>{(it.fa || '') + (it.ok ? ' ✓' : ' ✗')}</span>
      </span>
    ))}</div>
  }
  if (x.lang === 'fa') return <>{x.items.map((it: any, i: number) => <p key={i} className="hand">{it.a || it.s}</p>)}</>
  return <>{x.items.map((it: any, i: number) => (it.a ? <FixBox key={i} r={check(it.a, it.s, x.lang)} lang={x.lang} label={it.s} /> : <p key={i} className="kbd">نوشته نشد: <Lat lang={x.lang}>{it.s}</Lat></p>))}</>
}

export default function History() {
  const ss = S.sessions
  const mean = (a: any[]) => a.reduce((t, r) => t + r.grade, 0) / a.length
  const last10 = ss.slice(0, 10), prev10 = ss.slice(10, 20)
  const avg = ss.length ? Math.round(mean(last10) * 4) / 4 : 0
  const trend = prev10.length >= 3 ? Math.round((mean(last10) - mean(prev10)) * 4) / 4 : null
  const arts: any[] = Object.values(S.arts)
  const aOk = arts.reduce((a, x) => a + x.ok, 0), aAll = arts.reduce((a, x) => a + x.ok + x.bad, 0)
  const m = S.mist[app.lang] || {}
  const cats = CATS[app.lang as 'de']
  const box = st.boxOf(app.lang)
  const due = st.boxDue(app.lang).length
  const bx = [0, 1, 2, 3, 4].map((b) => box.filter((x: any) => x.b === b).length)
  const bm = Math.max(1, ...bx)

  return (
    <div className="grid gap-5">
      <h1 className="disp text-[32px]">کارنامه</h1>
      <div className="stats">
        <Stat v={fa(st.streak())} l="روز پشت سر هم" />
        <Stat v={fa(st.bestStreak())} l="بهترین زنجیره" />
        <Stat v={ss.length ? fa(avg) : '–'} l="میانگین نمره، ۱۰ تمرین آخر" extra={trend ? <><br /><span className={trend > 0 ? 'okc' : 'redc'}>{trend > 0 ? '▲ ' : '▼ '}{fa(Math.abs(trend))} نسبت به قبل</span></> : null} />
        <Stat v={fa(ss.length)} l="تمرین انجام‌شده" />
        <Stat v={fa(S.learned || 0)} l="کلمه یادگرفته" />
        <Stat v={aAll ? fa(Math.round(aOk / aAll * 100)) + '٪' : '–'} l="آرتیکل درست" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="card chart"><h2>نمره‌ها</h2><p className="sub">۲۰ تمرین آخر، قدیمی‌ترین در سمت راست.</p><Chart list={ss.slice(0, 20).reverse()} /></section>
        <section className="card"><h2>روزهای تمرین</h2><p className="sub">پنج هفته آخر.</p><Calendar /></section>
        <section className="card">
          <h2>جعبه مرور</h2>
          <div className="box" aria-hidden="true">{bx.map((n, i) => <div key={i}><span style={{ height: Math.max(6, n / bm * 70) + 'px' }} />خانه {fa(i + 1)}</div>)}</div>
          <p className="sub">{box.length ? (due ? fa(due) + ' کلمه امروز منتظر است.' : 'امروز کلمه‌ای برای نوشتن دوباره نیست.') + ' کلمه‌های غلط به خانه ۱ می‌روند و با هر درست‌نوشتن جلو می‌روند.' : 'هنوز خالی است. کلمه‌هایی که در دیکته غلط بنویسی اینجا می‌آیند تا دوباره بنویسی.'}</p>
          {due > 0 && <GlassButton material="tinted" size="lg" className="bg-pen text-on-pen" icon={Icon.pen} onClick={startReview}>نوشتن دوباره {fa(Math.min(10, due))} کلمه</GlassButton>}
        </section>
        <section className="card">
          <h2>اشتباه‌های من در {LANGS[app.lang].name}</h2>
          {cats.some((c: any) => m[c.k]) ? <MistRows list={[...cats].sort((a: any, b: any) => (m[b.k] || 0) - (m[a.k] || 0))} m={m} /> : <p className="empty">هنوز اشتباهی ثبت نشده.</p>}
        </section>
      </div>
      <section aria-labelledby="hTitle">
        <h2 id="hTitle" className="mb-3 text-[19px]">همه تمرین‌ها</h2>
        {ss.length ? (
          <div className="grid gap-3">
            {ss.map((x: any) => {
              const open = app.openHist === x.id
              return (
                <div key={x.id} className="grid gap-3">
                  <button type="button" className="hrow" aria-expanded={open} onClick={() => { app.openHist = open ? null : x.id; emit() }}>
                    <span className={'mini' + (x.grade >= 17 ? ' good' : '')}>{fa(x.grade)}</span>
                    <span><b>{x.title}</b><br /><span className="kbd">{faDate(x.date)} · {LTAG[x.lang] || ''} · {KIND[x.kind] || 'دیکته'} · {fa(x.items.length)}{x.kind === 'dict' ? ' جمله' : ' کلمه'}</span></span>
                    <span className="kbd">{open ? 'بستن' : 'دیدن'}</span>
                  </button>
                  {open && <div className="hdetail"><Detail x={x} /></div>}
                </div>
              )
            })}
          </div>
        ) : <p className="empty">هنوز تمرینی نکرده‌ای. اولین تمرین را از صفحه «امروز» شروع کن.</p>}
      </section>
    </div>
  )
}
