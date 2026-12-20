// One name per control, two looks: Liquid Glass (iPhone, iPad, computers) or React Bits (Android).
// Screens use these and never pick a set themselves. See look.ts for how the set is chosen.
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import RubberSegment_ from '@/components/react-bits/RubberSegment/RubberSegment.jsx'
import SquishSwitch_ from '@/components/react-bits/SquishSwitch/SquishSwitch.jsx'
import WakeSlider_ from '@/components/react-bits/WakeSlider/WakeSlider.jsx'
import GlideSelect_ from '@/components/react-bits/GlideSelect/GlideSelect.jsx'
import Counter_ from '@/components/react-bits/Counter/Counter.jsx'
import BlurText_ from '@/components/react-bits/BlurText/BlurText.jsx'
import { RB, PICK, look, setLook, cssColor, type Look } from './look'
import { S, emit, useTick } from './state'

// The React Bits files are plain JavaScript, so their props are not typed.
const [RubberSegment, SquishSwitch, WakeSlider, GlideSelect, Counter, BlurText] = [RubberSegment_, SquishSwitch_, WakeSlider_, GlideSelect_, Counter_, BlurText_] as any[]

// heavier pieces load only when they are shown
const ElasticSlider = lazy(() => import('@/components/react-bits/ElasticSlider/ElasticSlider.jsx')) as any
const SplitText = lazy(() => import('@/components/react-bits/SplitText/SplitText.jsx')) as any
const SoftAurora = lazy(() => import('@/components/react-bits/SoftAurora/SoftAurora.jsx')) as any
const DotGrid = lazy(() => import('@/components/react-bits/DotGrid/DotGrid.jsx')) as any
const GooeyNav = lazy(() => import('@/components/react-bits/GooeyNav/GooeyNav.jsx')) as any
const Dock = lazy(() => import('@/components/react-bits/Dock/Dock.jsx')) as any

const darkMq = matchMedia('(prefers-color-scheme: dark)')
export const isDark = () => S.settings.theme === 'dark' || (S.settings.theme === 'auto' && darkMq.matches)

type Opt = { value: string; label: ReactNode; 'aria-label'?: string; icon?: ReactNode }

/** Segmented choice: Liquid Glass tabs, or React Bits Rubber Segment. */
export function Seg({ value, options, onValueChange, size = 'md', className = '', ...rest }:
  { value: string; options: Opt[]; onValueChange: (v: any) => void; size?: 'sm' | 'md' | 'lg'; className?: string; 'aria-label': string }) {
  if (!RB) return <GlassTabs size={size} className={className} aria-label={rest['aria-label']} value={value} onValueChange={onValueChange} options={options} />
  // the control measures left to right, so it is laid out LTR with the items reversed to read right to left
  return (
    <div dir="ltr" className={'rbseg ' + className}>
      <RubberSegment items={[...options].reverse().map((o) => ({ value: o.value, label: <span className="flex items-center gap-1.5">{o.icon}{o.label}</span> }))}
        value={value} onChange={onValueChange} size={size} aria-label={rest['aria-label']}
        trackColor="color-mix(in srgb, var(--line) 55%, var(--bg))" thumbColor="var(--paper)" textColor="var(--soft)" activeTextColor="var(--pen)" />
    </div>
  )
}

/** Drop-down list. */
export function Pick({ label, options, value, onValueChange }: { label: string; options: { value: string; label: string }[]; value: string; onValueChange: (v: string | null) => void }) {
  if (!RB) return <div className="max-w-md"><GlassSelect label={label} options={options} value={value} onValueChange={onValueChange} /></div>
  return (
    <div className="rbpick grid max-w-md gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <GlideSelect options={options} value={value} onChange={(v: string) => onValueChange(v)} ariaLabel={label} size="lg" menuWidth={320} radius={22} showTags={false}
        accentColor="var(--pen)" surfaceColor="var(--paper)" highlightColor="color-mix(in srgb, var(--pen) 12%, var(--paper))" textColor="var(--ink)" />
    </div>
  )
}

/** On/off setting with a label and a short description. */
export function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (on: boolean) => void }) {
  if (!RB) { const dark = isDark(); return <Switch label={label} description={description} theme={dark ? 'dark' : 'light'} color={dark ? '#8ea2ff' : '#2340c4'} checked={checked} onChange={onChange} /> }
  return (
    <label className="flex items-center justify-between gap-4">
      <span className="grid"><b className="font-semibold">{label}</b><small className="opacity-75">{description}</small></span>
      <span dir="ltr"><SquishSwitch checked={checked} onChange={onChange} aria-label={label} width={60} height={32} radius={16}
        trackColor="color-mix(in srgb, var(--line) 70%, var(--bg))" trackOnColor="var(--pen)" thumbColor="var(--paper)" thumbOnColor="var(--paper)" /></span>
    </label>
  )
}

/** Number slider with a label; the value shows next to the label. */
export function Slider({ label, min, max, step, value, onChange, format = (n: number) => String(n) }:
  { label: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void; format?: (n: number) => string }) {
  useTick()
  if (!RB) { const dark = isDark(); return <div dir="ltr" className="grid"><RangeSlider label={label} theme={dark ? 'dark' : 'light'} color={dark ? '#8ea2ff' : '#2340c4'} min={min} max={max} step={step} value={value} onChange={onChange} /></div> }
  const snap = (n: number) => Math.round(n / step) * step
  return (
    <div className="grid gap-2">
      <div className="flex justify-between"><b className="font-semibold">{label}</b><span className="kbd">{format(value)}</span></div>
      <div dir="ltr" className="text-pen">
        {look.slider === 'wake'
          ? <WakeSlider value={value} min={min} max={max} step={step} onChange={(n: number) => onChange(snap(n))} ariaLabel={label} height={44} restHeight={10} bars={28}
              fillColor="var(--pen)" trackColor="color-mix(in srgb, var(--line) 70%, var(--bg))" />
          : <Suspense fallback={<div className="h-11" />}><ElasticSlider value={value} startingValue={min} maxValue={max} isStepped stepSize={step} onChange={(n: number) => onChange(snap(n))} ariaLabel={label} valuePosition="none" /></Suspense>}
      </div>
    </div>
  )
}

/** A number that rolls to its new value on Android, plain Persian digits elsewhere. */
export function Num({ n, size = 34 }: { n: number; size?: number }) {
  if (!RB) return <>{String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])}</>
  return <span dir="ltr" className="inline-flex align-baseline"><Counter value={n} locale="fa-IR" fontSize={size} textColor="inherit" /></span>
}

/** A page title that comes in word by word on Android. Persian letters join, so it never splits inside a word. */
export function Title({ text }: { text: string }) {
  if (!RB) return <>{text}</>
  if (look.title === 'split') return <Suspense fallback={text}><SplitText text={text} tag="span" splitType="words" textAlign="right" delay={60} duration={0.8} rootMargin="0px" /></Suspense>
  return <BlurText text={text} animateBy="words" direction="top" delay={90} />
}

/** The soft background behind the pages on Android. */
export function Backdrop() {
  useTick()
  const [, re] = useState(0)
  useEffect(() => { const on = () => re((n) => n + 1); darkMq.addEventListener('change', on); return () => darkMq.removeEventListener('change', on) }, [])
  if (!RB || look.bg === 'none') return null
  const dark = isDark()
  return (
    <div className="rbbg" aria-hidden="true">
      <Suspense fallback={null}>
        {look.bg === 'soft'
          ? <SoftAurora key={'a' + dark} color1={cssColor('--bg')} color2={cssColor('--pen')} speed={0.35} brightness={dark ? 0.8 : 1} lightMode={!dark} opacity={dark ? 0.7 : 0.55} enableMouseInteraction={false} clickPulse={false} />
          : <DotGrid key={'d' + dark} dotSize={3} gap={22} baseColor={cssColor('--line')} activeColor={cssColor('--pen')} proximity={110} clickShock={false} opacity={0.8} />}
      </Suspense>
    </div>
  )
}

type NavItem = { value: string; label: string; icon: ReactNode }
/** The bottom bar. */
export function Nav({ items, value, onValueChange, glass }: { items: NavItem[]; value: string; onValueChange: (v: any) => void; glass: ReactNode }) {
  if (!RB) return <>{glass}</>
  const dark = isDark()
  const at = Math.max(0, items.findIndex((x) => x.value === value))
  return (
    <div dir="ltr" className={'rbnav rbnav-' + look.nav}>
      <Suspense fallback={null}>
        {look.nav === 'gooey'
          ? <GooeyNav items={[...items].reverse().map((x) => ({ label: <span className="sr-only">{x.label}</span>, icon: x.icon }))} activeIndex={items.length - 1 - at}
              onChange={(i: number) => onValueChange(items[items.length - 1 - i].value)} theme={dark ? 'dark' : 'light'} color={cssColor('--pen')} activeTextColor={cssColor('--on-pen')} size="md" particleCount={10} />
          : <Dock items={[...items].reverse().map((x) => ({ icon: x.icon, label: x.label, active: x.value === value, onClick: () => onValueChange(x.value) }))}
              theme={dark ? 'dark' : 'light'} baseItemSize={46} magnification={62} panelHeight={64} showBadges={false} accentColor={cssColor('--pen')} />}
      </Suspense>
    </div>
  )
}

/** Only with ?pick=1 on Android: try the open choices on the real app, then tell Claude which you liked. */
const CHOICES: { k: keyof Look; name: string; opts: [string, string][] }[] = [
  { k: 'nav', name: 'نوار پایین', opts: [['gooey', 'Gooey Nav'], ['dock', 'Dock']] },
  { k: 'bg', name: 'پس‌زمینه', opts: [['soft', 'Soft Aurora'], ['dots', 'Dot Grid'], ['none', 'هیچ']] },
  { k: 'title', name: 'تیترها', opts: [['blur', 'Blur Text'], ['split', 'Split Text']] },
  { k: 'slider', name: 'اسلایدر سرعت', opts: [['wake', 'Wake Slider'], ['elastic', 'Elastic Slider']] },
]
export function LookPicker() {
  const [open, setOpenState] = useState(() => sessionStorage.getItem('dikte-pick-open') !== '0')
  const setOpen = (v: boolean) => { sessionStorage.setItem('dikte-pick-open', v ? '1' : '0'); setOpenState(v) }
  useTick()
  if (!PICK) return null
  if (!open) return <button type="button" className="lookpick-fab" onClick={() => setOpen(true)}>طرح</button>
  return (
    <div className="lookpick" role="dialog" aria-label="انتخاب طرح">
      <div className="flex items-center justify-between"><b>کدام را بیشتر دوست داری؟</b><button type="button" onClick={() => setOpen(false)} aria-label="بستن انتخاب طرح">✕</button></div>
      {CHOICES.map((c) => (
        <div key={c.k} className="grid gap-1">
          <small>{c.name}</small>
          <div className="flex flex-wrap gap-1.5">
            {c.opts.map(([v, l]) => (
              <button key={v} type="button" aria-pressed={look[c.k] === v} onClick={() => { setLook(c.k, v as never); emit() }}>{l}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
