// App state outside React: the store (saved on the device) plus the practice in progress.
// Any change calls emit(), and every screen that uses useTick() draws again.
import { useSyncExternalStore } from 'react'
import * as st from '../lib/store.js'
import { LESSONS, LANGS, wordsOf } from '../lib/lessons.js'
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
const myLists = () => S.texts.filter((t: any) => t.lang === app.lang)
/* the list to practise: the one picked last, else my newest list, else the first lesson */
export const pickId = () => localStorage.getItem(pickKey()) || (myLists()[0] || {}).id || app.lang + '1'
export const setPick = (id: string) => { try { localStorage.setItem(pickKey(), id) } catch { /* blocked */ } emit() }

/* A word list to practise. s: what is read aloud and written, one word each (German nouns with
   their article, "der Tisch"); w: the same words with meaning, article and plural. */
export type Source = { id: string; t: string; s: string[]; w: any[]; lv?: number; kind: 'lesson' | 'text' }
export const lessonsOf = (): any[] => LESSONS.filter((l: any) => l.lang === app.lang)

/* "der Tisch = میز" per line (or comma separated) into words. The article and meaning are optional. */
export function parseWords(text: string, lang: Lang) {
  const out: { w: string; a?: string; fa?: string; full: string }[] = []
  const seen = new Set<string>()
  for (const line of String(text || '').split(/\n+/)) {
    const parts = line.includes('=') ? [line] : line.split(/[,;،؛]+/)
    for (const raw of parts) {
      const [left, ...rest] = raw.split('=')
      let w = left.replace(/\s+/g, ' ').replace(/^[\s.!?"'«»()-]+|[\s.!?"'«»()]+$/g, '')
      const fa = rest.join('=').trim()
      let a = ''
      const m = lang === 'de' ? w.match(/^(der|die|das)\s+(\S.*)$/i) : null
      if (m) { a = m[1].toLowerCase(); w = m[2].charAt(0).toUpperCase() + m[2].slice(1) }
      if (!/\p{L}/u.test(w)) continue
      const full = a ? a + ' ' + w : w
      if (seen.has(full)) continue
      seen.add(full)
      out.push({ w, ...(a && { a }), ...(fa && { fa }), full })
    }
  }
  return out
}
/* the words of one of my lists; lists saved before word lists held sentences, so take their words */
function wordsOfText(t: any, lang: string) {
  const list = t.w || parseWords([...new Set<string>(t.s.join(' ').split(/\s+/))].filter((x: string) => x.replace(/[^\p{L}]/gu, '').length > 1).join('\n'), lang as Lang)
  return list.map((e: any) => { const full = e.a ? e.a + ' ' + e.w : e.w; return { ...e, full, key: lang + ':' + full, lesson: t.id, ex: '' } })
}
/* all my own words in this language, newest list first */
export function myWords(lang: string = app.lang) {
  const seen = new Set<string>()
  return S.texts.filter((t: any) => t.lang === lang).flatMap((t: any) => wordsOfText(t, lang)).filter((e: any) => !seen.has(e.key) && !!seen.add(e.key))
}
/* my words first, then the lessons' */
export function allWords(lang: string = app.lang) {
  const mine = myWords(lang)
  const keys = new Set(mine.map((e: any) => e.key))
  return [...mine, ...wordsOf(lang).filter((e: any) => !keys.has(e.key))]
}
export const allSources = (): Source[] => [
  ...myLists().map((t: any) => { const w = wordsOfText(t, app.lang); return { id: t.id, t: t.t, kind: 'text' as const, w, s: w.map((e: any) => e.full) } }),
  ...lessonsOf().map((l: any) => { const w = wordsOf(app.lang, l.id); return { id: l.id, t: l.t, lv: l.lv, kind: 'lesson' as const, w, s: w.map((e: any) => e.full) } }),
]
export const source = (id: string): Source => { const all = allSources(); return all.find((x) => x.id === id) || all.find((x) => x.kind === 'lesson')! }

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
