// Small pieces every screen uses: Persian digits, Latin words inside Persian text,
// coloured nouns, the grade stamp, the red-pen correction and the special-letter keys.
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { say, stop, hasVoice, voiceIsPlain } from '../lib/speech.js'
import { canDownload, cancelDownload, downloadVoice, onVoiceChange, removeVoice, voiceProgress, voiceSize, voiceState } from '../lib/neural.js'
import { toast } from '@/components/liquid-glass/glass-toast'
import { LANGS } from '../lib/lessons.js'
import { S, app, emit } from './state'
import { confirm } from './confirm'

export const fa = (n: number | string) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]).replace('.', '٫')
export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export const faDate = (iso: string) => { try { return new Date(iso + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' }) } catch { return iso } }
export const ART_COLOR: Record<string, string> = { der: 'g-der', die: 'g-die', das: 'g-das' }
export const headFor = (g: number) => (g >= 19 ? 'آفرین! تقریباً بی‌غلط' : g >= 16 ? 'خیلی خوب بود' : g >= 12 ? 'خوب بود، کمی تمرین بیشتر' : 'تمرین بیشتر، نمره بهتر')
export const speak = (text: string, lang: string = app.lang) => say(text, lang, S.settings.rate)

/**
 * A button inside page content. It keeps the glass buttons' shape, sizes and colours in plain CSS
 * (a light rim and a soft shadow) and draws no WebGL: glass drawn inside scrolling cards could show
 * pieces of other glass on some Android phones. Fixed glass (header, dock, dialogs) stays real glass.
 */
type BtnSize = 'sm' | 'md' | 'lg' | 'xl'
const BTN_SIZE: Record<BtnSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
}
export const Btn = ({ size = 'md', icon, iconPosition = 'end', className = '', children, type = 'button', ...rest }:
  { size?: BtnSize; icon?: ReactNode; iconPosition?: 'start' | 'end' } & ComponentProps<'button'>) => (
  <button type={type} className={`btn inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap select-none [&_svg]:shrink-0 ${BTN_SIZE[size]} ${className}`} {...rest}>
    {icon && iconPosition === 'start' && icon}
    {children}
    {icon && iconPosition === 'end' && icon}
  </button>
)

/** A Latin word or sentence inside Persian text. */
export const Lat = ({ children, lang = app.lang }: { children: ReactNode; lang?: string }) => <bdi className="lat" lang={lang}>{children}</bdi>
/** A German noun with its article in the article's colour; an English word as it is. */
export const Noun = ({ w }: { w: any }) => (w.a ? <bdi className={'noun ' + ART_COLOR[w.a]} lang="de"><b>{w.a}</b> {w.w}</bdi> : <Lat lang="en">{w.w}</Lat>)

/* icons: 24px line icons, drawn in the text colour */
const I = ({ d, fill }: { d: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)
export const Icon = {
  home: <I d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z" />,
  pen: <I d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  cards: <I d="M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2zM9 9h6M9 13h4" />,
  art: <I d="M4 7h16M4 12h10M4 17h7M17 15l2 2 3-4" />,
  chart: <I d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  gear: <I d="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />,
  play: <I fill d="M8 5v14l11-7z" />,
  sound: <I d="M11 5L6 9H3v6h3l5 4zM16 9a4 4 0 010 6M19 6a8 8 0 010 12" />,
  eye: <I d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z" />,
  check: <I d="M5 12l5 5 9-10" />,
  x: <I d="M6 6l12 12M18 6L6 18" />,
  again: <I d="M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0012 3M19 9A7 7 0 007 6" />,
  flame: <I fill d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z" />,
  plus: <I d="M12 5v14M5 12h14" />,
  trash: <I d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  arrow: <I d="M19 12H5M11 6l-6 6 6 6" />,
  download: <I d="M12 4v12M6 10l6 6 6-6M5 20h14" />,
}

/** How to get a better device voice, for texts that have no recording. Shows only for languages whose device voice is missing or plain, unless always is set. */
export function VoiceTip({ langs = [app.lang], always = false, intro = true }: { langs?: string[]; always?: boolean; intro?: boolean }) {
  const need = langs.filter((l) => voiceState(l) !== 'ready' && (always || !hasVoice(l) || voiceIsPlain(l)))
  if (!need.length) return null
  const name = need.map((l) => (LANGS as any)[l].name).join(' و ')
  const native = need.map((l, i) => <span key={l}>{i ? ' یا ' : ''}<bdi lang={l}>{(LANGS as any)[l].native}</bdi></span>)
  const ua = navigator.userAgent
  const where = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
    ? <>در آیفون: تنظیمات ‹ دسترس‌پذیری ‹ محتوای گفتاری ‹ صداها ‹ {native}، و یک صدای <bdi>Enhanced</bdi> یا <bdi>Premium</bdi> را دانلود کن.</>
    : /Android/.test(ua)
      ? <>در اندروید معمولاً: تنظیمات ‹ سیستم ‹ زبان‌ها ‹ خروجی متن به گفتار ‹ موتور <bdi>Google</bdi> ‹ نصب داده صوتی ‹ {native}، و صدای با کیفیت بالا را نصب کن.</>
      : <>در کامپیوتر، مرورگر <bdi>Edge</bdi> یا <bdi>Chrome</bdi> صدای طبیعی‌تری دارد.</>
  return <p className="note">{intro && 'کلمه‌های خودت با صدای خود دستگاه خوانده می‌شوند. '}برای صدای {name} بهتر: {where}</p>
}

/**
 * The in-phone natural voice for the learner's own texts: download it once per language, see the
 * progress, and (with remove) take it off again. Shows fallback when this browser or server can't offer it.
 */
export function NaturalVoice({ langs = [app.lang], remove = false, fallback = null }: { langs?: string[]; remove?: boolean; fallback?: ReactNode }) {
  const [, tick] = useState(0)
  const [size, setSize] = useState<Record<string, number> | null>(null)
  useEffect(() => { const off = onVoiceChange(() => tick((n) => n + 1)); return () => { off() } }, [])
  const key = langs.join()
  useEffect(() => {
    let live = true
    if (!canDownload()) { setSize({}); return }
    Promise.all(langs.map(async (l) => [l, await voiceSize(l)] as const)).then((r) => live && setSize(Object.fromEntries(r)))
    return () => { live = false }
  }, [key])
  if (!size) return null
  const shown = langs.filter((l) => size[l] || voiceState(l) === 'ready')
  if (!shown.length) return <>{fallback}</>
  const get = async (l: string) => {
    try { await downloadVoice(l); toast('صدای طبیعی ' + (LANGS as any)[l].name + ' آماده است') }
    catch (e: any) {
      if (e?.name === 'AbortError') { toast('دانلود لغو شد'); return }
      console.warn('voice download', e); toast('دانلود کامل نشد. اینترنت را بررسی کن و دوباره بزن.')
    }
  }
  return (
    <div className="grid gap-2">
      {shown.map((l) => {
        const name = (LANGS as any)[l].name
        const st = voiceState(l)
        if (st === 'ready') return (
          <p key={l} className="note !m-0 flex items-center justify-between gap-3">
            <span>صدای طبیعی {name} روی این گوشی است و کلمه‌های خودت را هم با آن می‌خواند.</span>
            {remove && <Btn size="sm" className="bg-paper text-ink" onClick={() => removeVoice(l)}>حذف</Btn>}
          </p>
        )
        if (st === 'loading') {
          const pc = Math.round(voiceProgress(l) * 100)
          return (
            <div key={l} className="note !m-0" role="status">
              <div className="flex items-center justify-between gap-3">
                <span>دانلود صدای طبیعی {name}… {fa(pc)}٪</span>
                <Btn size="sm" className="bg-paper text-ink" onClick={() => cancelDownload(l)}>لغو</Btn>
              </div>
              <div className="meter" aria-hidden="true"><span style={{ width: pc + '%' }} /></div>
            </div>
          )
        }
        return (
          <div key={l} className="note !m-0 grid gap-2">
            <span>کلمه‌های خودت را هم با صدای طبیعی {name} بشنو. یک بار دانلود می‌شود (حدود {fa(size[l])} مگابایت) و بعد بدون اینترنت هم کار می‌کند.</span>
            <Btn size="md" className="bg-pen text-on-pen justify-self-start" icon={Icon.download} iconPosition="start" onClick={() => get(l)}>دانلود صدای طبیعی {name}</Btn>
          </div>
        )
      })}
    </div>
  )
}

/** Listen to a word or sentence. */
export const SayButton = ({ text, lang, label = 'گوش کن' }: { text: string; lang?: string; label?: string }) => (
  <Btn size="md" className="bg-page text-pen w-10 !px-0" aria-label={label} icon={Icon.sound} onClick={() => speak(text, lang)} />
)

/** Leave a practice before its end. Asks first when answers would be lost. */
export function ExitBtn({ busy, onExit }: { busy: boolean; onExit: () => void }) {
  const run = async () => {
    if (busy && !(await confirm({ title: 'تمرین را می‌بندی؟', text: 'جواب‌های همین دور ذخیره نمی‌شوند. هر وقت خواستی دوباره شروع کن.', yes: 'بستن' }))) return
    stop(); onExit(); emit()
  }
  return <Btn size="md" className="bg-page text-ink w-10 !px-0" aria-label="بستن تمرین" icon={Icon.x} onClick={run} />
}

export const Dots = ({ n, i, res, done }: { n: number; i: number; res: any[]; done?: boolean }) => (
  <div className="dots" aria-hidden="true">
    {Array.from({ length: n }, (_, k) => { const r = res[k]; return <i key={k} className={k === i && !done ? 'cur' : r ? (r.ok === false || r.lost ? 'bad' : 'done') : ''} /> })}
  </div>
)

export const Stamp = ({ g }: { g: number }) => (
  <div className="stamp" role="img" aria-label={'نمره ' + fa(g) + ' از ۲۰'}><div><b>{fa(g)}</b><small>از ۲۰</small></div></div>
)
export const Medal = ({ m }: { m: number }) => (m ? <p className="medal" role="status">{fa(m)} روز پشت سر هم! رکورد تازه‌ای ساختی.</p> : null)

/** The red-pen correction of one sentence or word. */
export function FixBox({ r, lang, label }: { r: any; lang: string; label: string }) {
  return (
    <div className="fix hand" dir="ltr" lang={lang} role="img" aria-label={'تصحیح: ' + label}>
      {r.words.map((w: any, i: number) => {
        const style = { animationDelay: (i * 0.07).toFixed(2) + 's' }
        const sp = i ? ' ' : ''
        if (w.k === 'ok' || w.k === 'extra') return <span key={i}>{sp}<span className={'w ' + w.k} style={style}><span className="u">{w.u}</span></span></span>
        if (w.k === 'miss') return <span key={i}>{sp}<span className="w miss" style={style}><span className="u">⁁{w.t}</span></span></span>
        return (
          <span key={i}>{sp}<span className={'w ' + (w.k === 'half' ? 'half' : 'bad')} style={style}>
            <span className="u">{w.u}</span>
            <span className="c">{[...w.t].map((ch: string, j: number) => (w.marks.includes(j) ? <em key={j}>{ch}</em> : ch))}</span>
          </span></span>
        )
      })}
    </div>
  )
}
export function Tips({ r }: { r: any }) {
  if (!r.tips.length) return <div className="allgood">{Icon.check}بی‌غلط نوشتی!</div>
  return (
    <div className="tips">
      {r.tips.map((t: any, i: number) => (
        <div className="tip" key={i} style={{ animationDelay: (0.3 + i * 0.1).toFixed(1) + 's' }}><span className="l" dir="ltr">{t.l}</span><p>{t.m}</p></div>
      ))}
    </div>
  )
}

/** ä ö ü ß as glass keys. They type into the given box without taking the focus from it. */
export function KeyBar({ target }: { target: () => HTMLInputElement | HTMLTextAreaElement | null }) {
  if (app.lang !== 'de') return null
  const type = (k: string) => {
    const el = target()
    if (!el) return
    const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? el.value.length
    const v = el.value.slice(0, s) + k + el.value.slice(e)
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!
    setter.call(el, v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.selectionStart = el.selectionEnd = s + k.length
    el.focus({ preventScroll: true })
  }
  const key = (k: string) => (
    <button type="button" key={k} lang="de" aria-label={'نوشتن ' + k} onPointerDown={(e) => e.preventDefault()} onClick={() => type(k)}>{k}</button>
  )
  return (
    <div dir="ltr" className="mt-3 flex flex-wrap gap-3" role="group" aria-label="حروف ویژه آلمانی">
      <div className="keys btn bg-page text-ink">{['ä', 'ö', 'ü'].map(key)}<i aria-hidden="true" />{key('ß')}</div>
      <div className="keys btn bg-page text-ink">{['Ä', 'Ö', 'Ü'].map(key)}</div>
    </div>
  )
}

/** Words of a lesson as chips: tap to hear. */
export const WordChips = ({ list, lang, okOf }: { list: any[]; lang: string; okOf?: (w: any, i: number) => boolean | undefined }) => (
  <div className="chips">
    {list.map((w, i) => {
      const ok = okOf?.(w, i)
      return (
        <button key={w.key || i} type="button" className={'wchip' + (ok === true ? ' okw' : ok === false ? ' badw' : '')} onClick={() => speak(w.full, lang)}>
          <Noun w={w} /><span>{w.fa}</span>
        </button>
      )
    })}
  </div>
)
