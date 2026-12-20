// Which component set the app draws with. iPhone, iPad and computers keep Liquid Glass;
// Android gets the React Bits set, because WebGL glass misdraws on some Android phones.
// ?ui=rb or ?ui=glass forces a set on this device (for testing), ?ui=auto goes back to the default.

const q = new URLSearchParams(location.search)
const store = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* blocked */ } }
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

const forced = q.get('ui')
if (forced === 'rb' || forced === 'glass') store('dikte-ui', forced)
if (forced === 'auto') store('dikte-ui', null)

const saved = read('dikte-ui')
export const RB = saved ? saved === 'rb' : /Android/i.test(navigator.userAgent)
document.documentElement.dataset.ui = RB ? 'rb' : 'glass'

/* a theme colour as a real colour value, for the bottom bar, which draws on a canvas and cannot read CSS variables */
let probe: HTMLElement | null = null
export function cssColor(name: string) {
  if (!probe) { probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe) }
  probe.style.color = 'var(' + name + ')'
  return getComputedStyle(probe).color || '#2340c4'
}
