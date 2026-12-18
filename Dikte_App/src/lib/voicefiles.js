// Where the in-phone natural voice keeps its files. Shared by neural.js and neural.worker.js.
// tools/get-voices.mjs puts them under /voices/ at build time; the app keeps them in this cache.
export const CACHE = 'dikte-voices'
export const ENGINE = ['/voices/engine/ort.wasm', '/voices/engine/phonemize.wasm', '/voices/engine/phonemize.data']
export const modelUrl = (lang) => '/voices/' + lang + '/model.onnx'
export const confUrl = (lang) => '/voices/' + lang + '/voice.json'
