// Temporary check: runs the in-phone voice pipeline (same steps as src/lib/neural.worker.js) in Node
// on the files tools/get-voices.mjs put in dist/voices, and writes one WAV per language.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as ort from 'onnxruntime-web'
const require = createRequire(import.meta.url)
const create = require('@diffusionstudio/piper-wasm/build/piper_phonemize.js')
const V = 'dist/voices/'
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length)
const pw = readFileSync(V + 'engine/phonemize.wasm'), pd = ab(readFileSync(V + 'engine/phonemize.data'))
ort.env.wasm.numThreads = 1
const ids = (text, voice) => new Promise((res, rej) => create({ wasmBinary: pw, getPreloadedPackage: () => pd.slice(0), print: (l) => res(JSON.parse(l).phoneme_ids), printErr: rej })
  .then((m) => m.callMain(['-l', voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data'])))
for (const [lang, text] of [['de', 'Mein Hund heißt Bello und er läuft sehr schnell.'], ['en', 'My dog is called Bello and he runs very fast.']]) {
  const conf = JSON.parse(readFileSync(V + lang + '/voice.json', 'utf8'))
  const { parts } = JSON.parse(readFileSync(V + lang + '/parts.json', 'utf8'))
  const model = Buffer.concat(Array.from({ length: parts }, (_, i) => readFileSync(V + lang + '/model.' + i)))
  const s = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] })
  const p = await ids(text, conf.espeak.voice); const inf = conf.inference
  const t = Date.now()
  const { output } = await s.run({ input: new ort.Tensor('int64', BigInt64Array.from(p, BigInt), [1, p.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(p.length)]), [1]), scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale, inf.length_scale, inf.noise_w]), [3]) })
  const pcm = output.data, sr = conf.audio.sample_rate
  let peak = 0, sq = 0; for (const x of pcm) { peak = Math.max(peak, Math.abs(x)); sq += x * x }
  console.log(lang, 'ids', p.length, 'seconds', (pcm.length / sr).toFixed(2), 'peak', peak.toFixed(3), 'rms', Math.sqrt(sq / pcm.length).toFixed(3), 'ms', Date.now() - t)
  const b = Buffer.alloc(44 + pcm.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(pcm.length * 2, 40)
  pcm.forEach((x, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2))
  writeFileSync('check-' + lang + '.wav', b)
}
