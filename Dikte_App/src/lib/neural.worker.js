// Turns text into speech with a Piper voice, inside the phone, off the main thread.
// Text -> phoneme ids (Piper phonemizer, espeak-ng in WebAssembly) -> audio (the voice model in ONNX Runtime).
// Every file comes from the 'dikte-voices' cache that neural.js filled; nothing is fetched from the network here.
import * as ort from 'onnxruntime-web/wasm'
import createPiperPhonemize from '@diffusionstudio/piper-wasm/build/piper_phonemize.js'
import { CACHE, ENGINE, modelUrl, confUrl } from './voicefiles.js'

let engine = null // { ort, phonemizeWasm, phonemizeData }
const voices = {} // lang -> Promise<{ session, conf }>

async function file(url) {
  const res = await (await caches.open(CACHE)).match(url)
  if (!res) throw new Error('missing ' + url)
  return res.arrayBuffer()
}

function loadEngine() {
  engine ??= (async () => {
    const [wasm, phonemizeWasm, phonemizeData] = await Promise.all(ENGINE.map(file))
    ort.env.wasm.wasmBinary = wasm
    ort.env.wasm.numThreads = 1 // no SharedArrayBuffer without cross-origin isolation
    return { phonemizeWasm, phonemizeData }
  })()
  return engine
}

function loadVoice(lang) {
  voices[lang] ??= (async () => {
    await loadEngine()
    const conf = JSON.parse(new TextDecoder().decode(await file(confUrl(lang))))
    const session = await ort.InferenceSession.create(new Uint8Array(await file(modelUrl(lang))), { executionProviders: ['wasm'] })
    return { session, conf }
  })()
  voices[lang].catch(() => { delete voices[lang] })
  return voices[lang]
}

async function phonemeIds(text, espeakVoice) {
  const { phonemizeWasm, phonemizeData } = await loadEngine()
  return new Promise((resolve, reject) => {
    createPiperPhonemize({
      wasmBinary: phonemizeWasm,
      getPreloadedPackage: () => phonemizeData.slice(0),
      print: (line) => { try { resolve(JSON.parse(line).phoneme_ids) } catch (e) { reject(e) } },
      printErr: (msg) => reject(new Error(msg)),
    }).then((m) => m.callMain(['-l', espeakVoice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']), reject)
  })
}

function wav(pcm, rate) {
  const buf = new ArrayBuffer(44 + pcm.length * 2)
  const v = new DataView(buf)
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE')
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true)
  str(36, 'data'); v.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true)
  return buf
}

async function speak(lang, text) {
  const { session, conf } = await loadVoice(lang)
  const ids = await phonemeIds(text, conf.espeak.voice)
  const inf = conf.inference
  const feeds = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale, inf.length_scale, inf.noise_w]), [3]),
  }
  if (Object.keys(conf.speaker_id_map || {}).length) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1])
  const { output } = await session.run(feeds)
  return wav(output.data, conf.audio.sample_rate)
}

self.onmessage = async ({ data: { id, lang, text } }) => {
  try {
    if (text == null) { await loadVoice(lang); self.postMessage({ id }); return }
    const audio = await speak(lang, text)
    self.postMessage({ id, audio }, [audio])
  } catch (e) {
    self.postMessage({ id, error: String(e && e.message || e) })
  }
}
