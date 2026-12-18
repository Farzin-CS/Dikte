// App state outside React: the store (saved on the device) plus the practice in progress.
// Any change calls emit(), and every screen that uses useTick() draws again.
import { useSyncExternalStore } from 'react'
import * as st from '../lib/store.js'
import { LESSONS } from '../lib/lessons.js'
import { LANGS } from '../lib/lessons.js'
import { stop } from '../lib/speech.js'
import { toast } from '@/components/liquid-glass/glass-toast'

export const S = st.S as any
export type Lang = 'de' | 'en'
export type Route = 'home' | 'practice' | 'cards' | 'art' | 'write' | 'history'
export const ROUTES: Route[] = ['home', 'practice', 'cards', 'art', 'write', 'history']

const subs = new Set<() => void>()
let tick = 0
export function emit() { tick++; subs.forEach((f) => f()) }
export function useTick() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => tick)
}

if (S.settings.auto === undefined) S.settings.auto = true

export const app = {
  lang: (S.settings.lang === 'en' ? 'en' : 'de') as Lang,
  route: 'home' as Route,
  P: null as any, // dictation in progress
  C: null as any, // word cards in progress
  A: null as any, // article drill in progress
  cMode: 'mean' as 'mean' | 'write',
  cLesson: '',
  openHist: null as string | null,
}

const pickKey = () => 'dikte-pick-' + app.lang
export const pickId = () => localStorage.getItem(pickKey()) || app.lang + '1'
export const setPick = (id: string) => { try { localStorage.setItem(pickKey(), id) } catch { /* blocked */ } emit() }

export type Source = { id: string; t: string; s: string[]; w: any[]; lv?: number; kind: 'lesson' | 'text' }
export const lessonsOf = (): any[] => LESSONS.filter((l: any) => l.lang === app.lang)
export const allSources = (): Source[] => [
  ...lessonsOf().map((l: any) => ({ ...l, kind: 'lesson' as const })),
  ...S.texts.filter((t: any) => t.lang === app.lang).map((t: any) => ({ ...t, kind: 'text' as const, w: [] })),
]
export const source = (id: string): Source => allSources().find((x) => x.id === id) || { ...lessonsOf()[0], kind: 'lesson' }

export function go(r: Route) {
  stop()
  if (location.hash !== '#' + r) history.pushState(null, '', '#' + r)
  app.route = r
  emit()
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
}

/* a practice day, and the streak milestone it reached (0 if none) */
export function markPractice() {
  const before = st.streak()
  st.markDay()
  const now = st.streak()
  return now > before && [3, 7, 14, 30, 60, 100].includes(now) ? now : 0
}

export const doneToday = (kinds: string[]) => S.sessions.some((x: any) => x.date === st.today() && x.lang === app.lang && kinds.includes(x.kind))

export function setLang(l: Lang) {
  if (l === app.lang) return
  stop()
  app.lang = l; S.settings.lang = l; st.save()
  app.C = null; app.A = null; app.cLesson = ''
  emit()
  toast('زبان تمرین: ' + LANGS[l].name)
}
