// The in-phone natural voice for texts that have no recording, such as the learner's own texts.
// The learner downloads it once per language (Settings or My text); after that it works offline.
// The voice runs in neural.worker.js; this file downloads it, keeps it and plays what it makes.
import { CACHE, ENGINE, modelUrl, confUrl } from './voicefiles.js'

const LS = 'dikte.voice.'
const state = {} // lang -> 'none' | 'loading' | 'ready'
const progress = {} // lang -> 0..1 while loading
const listeners = new Set()
const tell = () => listeners.forEach((f) => f())
/** Re-render when a download moves on. Returns the unsubscribe function. */
export const onVoiceChange = (f) => { listeners.add(f); return () => listeners.delete(f) }

export const voiceState = (lang) => state[lang] || (localStorage.getItem(LS + lang) ? 'ready' : 'none')
export const voiceProgress = (lang) => progress[lang] || 0
export const canDownload = () => typeof caches !== 'undefined' && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined'

/** Size of the download for this language in MB, or 0 when the voice is not on the server. */
export async function voiceSize(lang) {
  try {
    const res = await fetch('/voices/' + lang + '/parts.json', { cache: 'no-store' })
    if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return 0
    const { size } = await res.json()
    const c = await caches.open(CACHE)
    let engine = 0
    for (const u of ENGINE) if (!(await c.match(u))) engine += 34e6 / 3 // about 34 MB for all three
    return Math.round((size + engine) / 1e6)
  } catch (e) { return 0 }
}

async function fetchOkRaw(url, signal) {
  const res = await fetch(url, { cache: 'no-store', signal })
  if (!res.ok) throw new Error(res.status + ' ' + url)
  return res
}

/** Download the voice for a language and keep it on the device. */
const stops = {}
/* stop a download in progress; engine files already saved are kept for next time */
export function cancelDownload(lang) { stops[lang]?.abort() }

export async function downloadVoice(lang) {
  if (voiceState(lang) !== 'none') return
  state[lang] = 'loading'; progress[lang] = 0; tell()
  const ctl = new AbortController(); stops[lang] = ctl
  const fetchOk = (u) => fetchOkRaw(u, ctl.signal)
  try {
    try { await navigator.storage?.persist?.() } catch (e) { /* the browser may say no */ }
    const c = await caches.open(CACHE)
    const { parts, size } = await (await fetchOk('/voices/' + lang + '/parts.json')).json()
    const engine = []
    for (const u of ENGINE) if (!(await c.match(u))) engine.push(u)
    const total = size + engine.length * 12e6
    let got = 0
    const step = (n) => { got += n; progress[lang] = Math.min(0.99, got / total); tell() }
    for (const u of engine) { const b = await (await fetchOk(u)).blob(); await c.put(u, new Response(b)); step(12e6) }
    await c.put(confUrl(lang), new Response(await (await fetchOk(confUrl(lang))).blob()))
    const chunks = []
    for (let i = 0; i < parts; i++) { const b = await (await fetchOk('/voices/' + lang + '/model.' + i)).blob(); chunks.push(b); step(b.size) }
    const model = new Blob(chunks)
    if (model.size !== size) throw new Error('size')
    await c.put(modelUrl(lang), new Response(model))
    localStorage.setItem(LS + lang, '1')
    state[lang] = 'ready'
  } catch (e) {
    state[lang] = 'none'
    throw e
  } finally { delete progress[lang]; delete stops[lang]; tell() }
}

/** Remove the voice for a language from the device. The engine stays while any voice is kept. */
export async function removeVoice(lang) {
  localStorage.removeItem(LS + lang)
  state[lang] = 'none'; tell()
  const c = await caches.open(CACHE)
  await c.delete(modelUrl(lang)); await c.delete(confUrl(lang))
  if (!['de', 'en'].some((l) => localStorage.getItem(LS + l))) for (const u of ENGINE) await c.delete(u)
  made.clear()
}

/* ---------- making speech ---------- */
let worker = null
let seq = 0
const waiting = new Map()
function ask(lang, text) {
  if (!worker) {
    worker = new Worker(new URL('./neural.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => {
      const w = waiting.get(data.id); waiting.delete(data.id)
      if (w) data.error ? w.rej(new Error(data.error)) : w.res(data.audio)
    }
  }
  const id = ++seq
  return new Promise((res, rej) => { waiting.set(id, { res, rej }); worker.postMessage({ id, lang, text }) })
}

/** Start loading the voice in the background, so the first sentence plays sooner. */
export function warmVoice(lang) {
  if (voiceState(lang) === 'ready') ask(lang, null).catch(() => {})
}

const made = new Map() // lang/text -> blob URL, the last 60 sentences
/** A playable URL of the text in the natural voice. Rejects when the voice is not downloaded or fails. */
export async function neuralUrl(lang, text) {
  if (voiceState(lang) !== 'ready') throw new Error('no voice')
  const key = lang + '/' + text
  if (!made.has(key)) {
    let audio
    try { audio = await ask(lang, text) } catch (e) {
      // The browser cleared the files (low storage): offer the download again.
      if (/missing/.test(e.message)) { localStorage.removeItem(LS + lang); state[lang] = 'none'; tell() }
      throw e
    }
    made.set(key, URL.createObjectURL(new Blob([audio], { type: 'audio/wav' })))
    if (made.size > 60) { const [k, u] = made.entries().next().value; URL.revokeObjectURL(u); made.delete(k) }
  }
  return made.get(key)
}
