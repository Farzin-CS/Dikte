// One name per control, two looks: Liquid Glass (iPhone, iPad, computers) or React Bits (Android).
// Screens use these and never pick a set themselves. See look.ts for how the set is chosen.
import { lazy, Suspense, type ReactNode } from 'react'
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
import HoldButton_ from '@/components/react-bits/HoldButton/HoldButton.jsx'
import { RB, cssColor } from './look'
import { S, useTick } from './state'

// The React Bits files are plain JavaScript, so their props are not typed.
const [RubberSegment, SquishSwitch, WakeSlider, GlideSelect, Counter, BlurText, HoldButton] = [RubberSegment_, SquishSwitch_, WakeSlider_, GlideSelect_, Counter_, BlurText_, HoldButton_] as any[]

// the bottom bar loads after the page, so it does not slow the first paint
const GooeyNav = lazy(() => import('@/components/react-bits/GooeyNav/GooeyNav.jsx')) as any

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
        value={value} onChange={onValueChange} size={size === 'sm' ? 'md' : 'lg'} aria-label={rest['aria-label']}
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
      <span dir="ltr"><SquishSwitch checked={checked} onChange={onChange} aria-label={label} width={64} height={36} radius={18}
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
        <WakeSlider value={value} min={min} max={max} step={step} onChange={(n: number) => onChange(snap(n))} ariaLabel={label} height={44} restHeight={10} bars={28}
          fillColor="var(--pen)" trackColor="color-mix(in srgb, var(--line) 70%, var(--bg))" />
      </div>
    </div>
  )
}

/** A number that rolls to its new value on Android, plain Persian digits elsewhere. */
export function Num({ n, size = 30 }: { n: number; size?: number }) {
  if (!RB) return <>{String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])}</>
  return <span dir="ltr" className="inline-flex align-baseline"><Counter value={n} locale="fa-IR" fontSize={size} textColor="inherit" /></span>
}

/** A page title that comes in word by word on Android. Persian letters join, so it never splits inside a word. */
export function Title({ text }: { text: string }) {
  if (!RB) return <>{text}</>
  return <BlurText text={text} animateBy="words" direction="top" delay={90} />
}

type NavItem = { value: string; label: string; icon: ReactNode }
/** The bottom bar. */
export function Nav({ items, value, onValueChange, glass }: { items: NavItem[]; value: string; onValueChange: (v: any) => void; glass: ReactNode }) {
  if (!RB) return <>{glass}</>
  const dark = isDark()
  const at = Math.max(0, items.findIndex((x) => x.value === value))
  return (
    <div dir="ltr" className="rbnav">
      <Suspense fallback={null}>
        <GooeyNav items={[...items].reverse().map((x) => ({ label: x.label, icon: x.icon }))} activeIndex={items.length - 1 - at}
          onChange={(i: number) => onValueChange(items[items.length - 1 - i].value)} theme={dark ? 'dark' : 'light'} color={cssColor('--pen')} activeTextColor={cssColor('--on-pen')} size="md" particleCount={10} />
      </Suspense>
    </div>
  )
}

/** A step that cannot be undone. Android: hold the button until it fills (a tap only says to hold).
 *  Elsewhere: the glass-look button given as `glass`, which asks first. */
export function Hold({ label, done, hint, onHold, onTap, glass }: { label: string; done: string; hint: string; onHold: () => void; onTap: () => void; glass: ReactNode }) {
  if (!RB) return <>{glass}</>
  return (
    <HoldButton className="rbhold w-full" size="lg" radius={24} holdTime={1600} doneLabel={done} hint={hint} onHold={onHold} onTap={onTap}
      backgroundColor="var(--redbg)" textColor="var(--red)" fillColor="var(--red)" fillTextColor="#fff">{label}</HoldButton>
  )
}
