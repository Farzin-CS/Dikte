// Puts the in-phone natural voice into the build: node tools/get-voices.mjs dist
//
// Runs on Netlify after `vite build`. It writes, under <out>/voices/:
//   engine/       the speech engine: ONNX Runtime and the Piper phonemizer (from node_modules)
//   <lang>/       one Piper voice per language, downloaded from rhasspy/piper-voices on Hugging Face,
//                 the model split into parts of 16 MB, with voice.json (settings) and parts.json
// None of this is kept in git. If a download fails the build still finishes without that voice,
// and the app keeps using the device voice for it.
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const out = join(process.argv[2] || 'dist', 'voices')
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/'
const VOICES = {
  de: 'de/de_DE/thorsten/medium/de_DE-thorsten-medium',
  en: 'en/en_US/ljspeech/medium/en_US-ljspeech-medium',
}
const PART = 16 * 1024 * 1024

async function engine() {
  const dir = join(out, 'engine')
  await mkdir(dir, { recursive: true })
  const files = [
    ['node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm', 'ort.wasm'],
    ['node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.wasm', 'phonemize.wasm'],
    ['node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.data', 'phonemize.data'],
  ]
  for (const [from, to] of files) await copyFile(from, join(dir, to))
}

async function get(url) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(res.status + ' ' + url)
      return Buffer.from(await res.arrayBuffer())
    } catch (e) {
      if (i === 3) throw e
      await new Promise((r) => setTimeout(r, 2000 * i))
    }
  }
}

async function voice(lang) {
  const dir = join(out, lang)
  await mkdir(dir, { recursive: true })
  const conf = await get(HF + VOICES[lang] + '.onnx.json')
  const model = await get(HF + VOICES[lang] + '.onnx')
  const parts = Math.ceil(model.length / PART)
  for (let i = 0; i < parts; i++) await writeFile(join(dir, 'model.' + i), model.subarray(i * PART, (i + 1) * PART))
  await writeFile(join(dir, 'voice.json'), conf)
  await writeFile(join(dir, 'parts.json'), JSON.stringify({ parts, size: model.length }))
  console.log(`voice ${lang}: ${(model.length / 1e6).toFixed(1)} MB in ${parts} parts`)
}

await engine()
for (const lang of Object.keys(VOICES)) {
  try { await voice(lang) } catch (e) { console.warn(`voice ${lang} skipped: ${e.message}`) }
}
