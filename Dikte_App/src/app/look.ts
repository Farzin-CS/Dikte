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

// On Android the Liquid Glass engine stays off: its WebGL copy of the page made the settings
// window and the toasts lag there, and the glass parts left (gear button, dialog, toast) draw
// with their plain CSS look instead. The engine asks for a WebGL2 context without depth or
// stencil; Gooey Nav asks for one with neither option set, so it keeps working.
if (RB) {
  const get = HTMLCanvasElement.prototype.getContext as any
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, opts?: any) {
    if (type === 'webgl2' && opts && opts.depth === false && opts.stencil === false) return null
    return get.call(this, type, opts)
  } as any
}

/* a theme colour as a real colour value, for the bottom bar, which draws on a canvas and cannot read CSS variables */
let probe: HTMLElement | null = null
export function cssColor(name: string) {
  if (!probe) { probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe) }
  probe.style.color = 'var(' + name + ')'
  return getComputedStyle(probe).color || '#2340c4'
}
