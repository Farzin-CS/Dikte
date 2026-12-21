// The app shell: header (streak, language, settings), the page in view, and the floating glass dock.
import { useEffect, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogTitle, GlassDialogTrigger } from '@/components/liquid-glass/glass-dialog'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import * as st from '../lib/store.js'
import { LANGS } from '../lib/lessons.js'
import { hasVoice, stop, voiceName } from '../lib/speech.js'
import { S, app, emit, useTick, ROUTES, setLang, type Lang, type Route } from './state'
import { ConfirmDialog, confirm } from './confirm'
import { Icon, fa, VoiceTip, NaturalVoice } from './ui'
import { Seg, Slider, Toggle, Nav, Hold } from './kit'
import Home from './screens/Home'
import Dictation from './screens/Dictation'
import Cards from './screens/Cards'
import Articles from './screens/Articles'
import Write from './screens/Write'
import History from './screens/History'

const SCREENS: Record<Route, () => React.ReactElement> = { home: Home, practice: Dictation, cards: Cards, art: Articles, write: Write, history: History }
const DOCK: { value: Route; label: string; icon: React.ReactNode }[] = [
  { value: 'home', label: 'امروز', icon: Icon.home },
  { value: 'practice', label: 'دیکته', icon: Icon.pen },
  { value: 'cards', label: 'کارت‌ها', icon: Icon.cards },
  { value: 'art', label: 'آرتیکل', icon: Icon.art },
  { value: 'history', label: 'کارنامه', icon: Icon.chart },
]

/* theme: auto follows the device */
const darkMq = matchMedia('(prefers-color-scheme: dark)')
const isDark = () => S.settings.theme === 'dark' || (S.settings.theme === 'auto' && darkMq.matches)
function applyTheme() {
  const th = S.settings.theme
  if (th === 'auto') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.dataset.theme = th
}

let installEvt: any = null
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; emit() })

function Settings() {
  // a voice name is Latin text; <bdi dir="ltr"> keeps its brackets in place inside the Persian line
  const v = (l: Lang) => <li key={l}>{LANGS[l].name}: {hasVoice(l) ? <bdi dir="ltr">{voiceName(l)}</bdi> : 'ندارد'}</li>
  const reset = async () => {
    if (!(await confirm({ title: 'همه آمار پاک شود؟', text: 'کارنامه، کارت‌ها، آرتیکل‌ها و آمار اشتباه‌ها پاک می‌شوند. کلمه‌های خودت و تنظیمات می‌مانند.', yes: 'پاک کن' }))) return
    clear()
  }
  const clear = () => { st.resetAll(); app.P = app.C = app.A = null; emit(); toast('پاک شد') }
  return (
    <GlassDialog>
      <GlassDialogTrigger material="tinted" size="md" className="bg-paper text-ink w-10 !px-0" aria-label="تنظیمات" icon={Icon.gear} />
      <GlassDialogContent>
        <div className="flex items-center justify-between gap-3">
          <GlassDialogTitle>تنظیمات</GlassDialogTitle>
          <GlassDialogClose aria-label="بستن" className="!h-10 !w-10 shrink-0 !px-0">{Icon.x}</GlassDialogClose>
        </div>
        {/* the scroll bar sits on the right, where Android puts it; the content inside stays right to left */}
        <div dir="ltr" className="-mx-1 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-1 pb-2">
        <div dir="rtl" className="grid gap-5 text-[15px]">
          <div className="grid gap-2">
            <span className="font-semibold">ظاهر</span>
            <Seg aria-label="ظاهر" value={S.settings.theme} onValueChange={(t: string) => { S.settings.theme = t; st.save(); applyTheme(); emit() }}
              options={[{ value: 'auto', label: 'خودکار' }, { value: 'light', label: 'روشن' }, { value: 'dark', label: 'تیره' }]} />
          </div>
          <Slider label="سرعت خواندن" min={50} max={120} step={10} value={Math.round(S.settings.rate * 100)} format={(n) => fa(n) + '٪'}
            onChange={(n: number) => { S.settings.rate = n / 100; st.save(); emit() }} />
          <Toggle label="خواندن خودکار کلمه بعد" description="کلمه بعدی خودش پخش می‌شود" checked={S.settings.auto !== false}
            onChange={(on: boolean) => { S.settings.auto = on; st.save(); emit() }} />
          <div className="m-0 grid gap-1 opacity-80">
            <p className="m-0">درس‌های آماده با صدای ضبط‌شده پخش می‌شوند. کلمه‌های خودت با صدای طبیعی، اگر دانلودش کرده باشی؛ وگرنه با صدای دستگاه:</p>
            <ul className="m-0 grid gap-0.5 ps-5">{v('de')}{v('en')}</ul>
          </div>
          <NaturalVoice langs={['de', 'en']} remove />
          <VoiceTip langs={['de', 'en']} intro={false} />
          {installEvt && <GlassDialogClose variant="solid" onClick={async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; emit() }}>نصب دیکته روی دستگاه</GlassDialogClose>}
          <div className="grid gap-2 border-t border-line pt-5">
            <span className="font-semibold">پاک کردن آمار</span>
            <small className="opacity-75">کارنامه، کارت‌ها، آرتیکل‌ها و آمار اشتباه‌ها پاک می‌شوند. کلمه‌های خودت و تنظیمات می‌مانند.</small>
            <Hold label="برای پاک کردن آمار نگه دار" done="پاک شد" hint="دکمه را نگه دار تا آمار پاک شود" onHold={clear}
              onTap={() => toast('دکمه را نگه دار تا پر شود')}
              glass={<GlassDialogClose variant="destructive" onClick={reset}>پاک کردن آمار</GlassDialogClose>} />
          </div>
        </div>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}

function readHash(): Route {
  const h = location.hash.slice(1) as Route
  return ROUTES.includes(h) ? h : 'home'
}

export default function App() {
  useTick()
  const [, force] = useState(0)
  useEffect(() => {
    applyTheme()
    app.route = readHash()
    if (location.hash !== '#' + app.route) history.replaceState(null, '', '#' + app.route)
    emit()
    const onHash = () => { const r = readHash(); if (r !== app.route) { stop(); app.route = r; emit(); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) } }
    const onTheme = () => force((n) => n + 1)
    addEventListener('hashchange', onHash); addEventListener('popstate', onHash); darkMq.addEventListener('change', onTheme)
    if (S.migrated && !localStorage.getItem('dikte-v3-hello')) {
      localStorage.setItem('dikte-v3-hello', '1')
      setTimeout(() => toast('دیکته حالا برای املای آلمانی و انگلیسی است. زنجیره و کارنامه‌ات سر جایش است.'), 600)
    }
    return () => { removeEventListener('hashchange', onHash); removeEventListener('popstate', onHash); darkMq.removeEventListener('change', onTheme) }
  }, [])
  const Screen = SCREENS[app.route]
  const n = st.streak()
  const dockValue = app.route === 'write' ? 'practice' : app.route
  // During a round the bottom bar steps aside, as in Duolingo: the words get the screen and the X leaves the round.
  const busy = (r: any) => r && r.phase !== 'done'
  const inRound = (app.route === 'practice' && busy(app.P)) || (app.route === 'cards' && busy(app.C)) || (app.route === 'art' && busy(app.A))
  const toRoute = (r: Route) => { stop(); if (location.hash !== '#' + r) history.pushState(null, '', '#' + r); app.route = r; emit(); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-4 pb-2">
        <a href="#home" className="disp text-[30px] text-pen no-underline" aria-label="دیکته، صفحه امروز">دیکته</a>
        <span className="flex items-center gap-1 rounded-full bg-paper px-3 py-1 text-[14px] font-bold text-red shadow-sm" aria-label={n ? 'زنجیره ' + fa(n) + ' روزه' : 'زنجیره هنوز شروع نشده'}>
          {Icon.flame}<span className="hidden min-[400px]:inline">{n ? fa(n) + ' روز' : 'شروع کن'}</span><span className="min-[400px]:hidden">{fa(n)}</span>
        </span>
        <div className="ms-auto flex items-center gap-3">
          <Seg size="md" aria-label="زبان تمرین" value={app.lang} onValueChange={(l: Lang) => setLang(l)}
            options={[{ value: 'de', label: <span lang="de">DE</span>, 'aria-label': 'آلمانی' }, { value: 'en', label: <span lang="en">EN</span>, 'aria-label': 'انگلیسی' }]} />
          <Settings />
        </div>
      </header>
      <main className={`mx-auto max-w-5xl px-4 pt-3 ${inRound ? "pb-10" : "pb-36"}`}>
        <div className="screen" key={app.route + app.lang}><Screen /></div>
      </main>
      {!inRound && <div className="dockfade" aria-hidden="true" />}
      {!inRound && <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-[max(14px,env(safe-area-inset-bottom))]" aria-label="بخش‌ها">
        <Nav items={DOCK} value={dockValue} onValueChange={toRoute}
          glass={<GlassTabs size="lg" className="dock" highlightClassName="bg-[color-mix(in_srgb,var(--pen)_16%,var(--paper))]" aria-label="بخش‌ها" value={dockValue} onValueChange={toRoute}
            options={DOCK.map((d) => ({ value: d.value, icon: d.icon, 'aria-label': d.label, label: <span className="hidden min-[520px]:inline">{d.label}</span> }))} />} />
      </nav>}
      <GlassToaster side="top" align="center" />
      <ConfirmDialog />
    </>
  )
}
