// Which component set the app draws with. iPhone, iPad and computers keep Liquid Glass;
// Android gets the React Bits set, because WebGL glass misdraws on some Android phones.
// ?ui=rb or ?ui=glass forces a set on this device (for testing), ?ui=auto goes back to the default.
// ?pick=1 shows a small panel to try the React Bits choices that are still open.

const q = new URLSearchParams(location.search)
const store = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* blocked */ } }
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

const forced = q.get('ui')
if (forced === 'rb' || forced === 'glass') store('dikte-ui', forced)
if (forced === 'auto') store('dikte-ui', null)
if (q.get('pick') === '1') store('dikte-pick', '1')
if (q.get('pick') === '0') store('dikte-pick', null)

const saved = read('dikte-ui')
export const RB = saved ? saved === 'rb' : /Android/i.test(navigator.userAgent)
export const PICK = RB && read('dikte-pick') === '1'
document.documentElement.dataset.ui = RB ? 'rb' : 'glass'

/* the choices where more than one React Bits pick fits */
export type Look = { nav: 'gooey' | 'dock'; bg: 'soft' | 'dots' | 'none'; title: 'blur' | 'split'; slider: 'wake' | 'elastic' }
const DEFAULT: Look = { nav: 'gooey', bg: 'soft', title: 'blur', slider: 'wake' }
let stored: Partial<Look> = {}
try { stored = JSON.parse(read('dikte-look') || '{}') } catch { /* broken: use the defaults */ }
export const look: Look = { ...DEFAULT, ...stored }
export function setLook<K extends keyof Look>(k: K, v: Look[K]) {
  look[k] = v
  store('dikte-look', JSON.stringify(look))
}

/* a theme colour as a real colour value, for canvas and WebGL components that cannot read CSS variables */
let probe: HTMLElement | null = null
export function cssColor(name: string) {
  if (!probe) { probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe) }
  probe.style.color = 'var(' + name + ')'
  return getComputedStyle(probe).color || '#2340c4'
}
