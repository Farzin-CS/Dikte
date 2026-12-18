// The glass kit draws every piece of glass on one shared WebGL2 canvas and copies each piece out
// to its own place. On some Android phones the copy can come back with a piece drawn for another
// glass (a ghost of the header inside a button). Asking for a kept drawing buffer makes each copy
// read what was just drawn. This only adds an option when the canvas is created; the kit itself is
// unchanged. It runs before the kit makes its canvas, so import it first.
const own = HTMLCanvasElement.prototype.getContext
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: Record<string, unknown>) {
  if (type === 'webgl2') options = { ...options, preserveDrawingBuffer: true }
  return (own as (this: HTMLCanvasElement, t: string, o?: unknown) => RenderingContext | null).call(this, type, options)
} as typeof own
export {}
