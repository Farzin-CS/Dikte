// Puts Liquid Glass (github.com/bilalgursen/liquid-glass, MIT) under parts of the
// plain-DOM app. The library files in ./liquid-glass are copied verbatim; this file
// only decides which elements get glass and with which settings.
// Loaded by app.js only when the browser has WebGL2; otherwise the CSS look stays.
import { createRoot, type Root } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { GlassLayer, type GlassLayerProps } from './liquid-glass/glass-layer'

type Rule = { selector: string; props: GlassLayerProps }

// The parts of the app that stay on screen: clear frosted glass that stays still.
// Buttons inside the screens have no glass: screens slide in and are redrawn often, and on an
// Android phone the glass under such a button was drawn in the wrong place over its label.
const RULES: Rule[] = [
  { selector: '#langSeg', props: { material: 'clear', swell: false, blur: 3, tint: 0.55 } },
  { selector: '.bnav', props: { material: 'clear', swell: false, blur: 10, tint: 0.7 } },
]

const roots = new Map<Element, Root>()

function mount(host: Element, props: GlassLayerProps) {
  if (roots.has(host)) return
  host.setAttribute('data-glass-host', '')
  // One root per host, rendered into a detached div and portalled into the host,
  // so a fault in one glass never takes the others down.
  const root = createRoot(document.createElement('div'))
  roots.set(host, root)
  try {
    root.render(createPortal(<GlassLayer {...props} />, host))
  } catch {
    unmount(host)
  }
}

function unmount(host: Element) {
  const root = roots.get(host)
  roots.delete(host)
  host.removeAttribute('data-glass-host')
  host.removeAttribute('data-glass-ready')
  try {
    root?.unmount()
  } catch {
    /* the host is already gone */
  }
}

function scan() {
  for (const [host] of roots) {
    // Gone from the page, or its canvas was wiped by an innerHTML render: start again.
    if (!host.isConnected || !host.querySelector(':scope > canvas')) unmount(host)
  }
  for (const { selector, props } of RULES) {
    for (const host of document.querySelectorAll(selector)) mount(host, props)
  }
}

let queued = false
function schedule() {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    scan()
  })
}

scan()
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true })
