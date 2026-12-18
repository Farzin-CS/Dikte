// Reading German and English aloud.
// Built-in lessons play recorded clips of a natural voice (Piper, see tools/make_voice.py).
// Any other text, such as the learner's own texts, uses the same kind of natural voice made inside
// the phone (neural.js) once the learner has downloaded it, and otherwise the best voice the device has.
import { voiceKey } from './voicekey.js';
import { neuralUrl, voiceState } from './neural.js';
import RECORDED from './voice-index.json';

const recorded = new Set(RECORDED);
export const hasRecording = (lang, text) => recorded.has(voiceKey(lang, text));

/* ---------- device voices ---------- */
const voices = {};
const REGION = { de: /^de[-_]DE/i, en: /^en[-_](US|GB)/i };
// Network and "enhanced" voices sound far more natural than the small built-in ones.
const GOOD = /natural|neural|enhanced|premium|online|wavenet|google/i;
const POOR = /compact|espeak|robot/i;
function score(v, lang) {
  let s = 0;
  if (REGION[lang].test(v.lang)) s += 4;
  if (GOOD.test(v.name)) s += 8;
  if (POOR.test(v.name)) s -= 8;
  if (!v.localService) s += 2;
  if (v.default) s += 1;
  return s;
}
function pick(lang) {
  try {
    const vs = speechSynthesis.getVoices().filter((v) => new RegExp('^' + lang, 'i').test(v.lang));
    voices[lang] = vs.sort((a, b) => score(b, lang) - score(a, lang))[0] || null;
  } catch (e) { voices[lang] = null; }
  return voices[lang];
}
try { speechSynthesis.addEventListener('voiceschanged', () => { pick('de'); pick('en'); }); pick('de'); pick('en'); } catch (e) { /* no speech API */ }

export const hasVoice = (lang) => !!(voices[lang] || pick(lang));
/** Name of the device voice used for this language, or '' when there is none. */
export const voiceName = (lang) => (hasVoice(lang) ? voices[lang].name : '');
/** True when the device voice for this language is one of the small, robotic ones. */
export const voiceIsPlain = (lang) => hasVoice(lang) && !GOOD.test(voices[lang].name);

/* ---------- recorded clips ---------- */
const audio = typeof Audio === 'function' ? new Audio() : null;
const blobs = new Map();
let done = null; // resolves the clip that is playing when it is stopped

// A plain fetch (not the audio element's range requests) so the service worker can keep the clip offline.
async function clipUrl(key) {
  if (!blobs.has(key)) {
    const res = await fetch('/audio/' + key + '.mp3');
    if (!res.ok) throw new Error('clip ' + res.status);
    blobs.set(key, URL.createObjectURL(await res.blob()));
  }
  return blobs.get(key);
}

let turn = 0; // a newer say() or stop() makes an older one give up before it plays

async function playClip(key, rate) {
  return playUrl(await clipUrl(key), rate);
}

function playUrl(url, rate) {
  audio.src = url;
  audio.playbackRate = rate;
  audio.preservesPitch = true;
  return new Promise((res, rej) => {
    done = () => res('audio');
    audio.onended = () => { done = null; res('audio'); };
    audio.onerror = () => { done = null; rej(new Error('play')); };
    audio.play().catch((e) => { done = null; rej(e); });
  });
}

/** Change the speed of the clip that is playing, at once. The device voice keeps its speed until it ends. */
export function setRate(rate) {
  if (audio && !audio.paused) audio.playbackRate = rate;
}

export function stop() {
  turn++;
  try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  if (audio) { audio.pause(); if (done) { done(); done = null; } }
}

function speakDevice(text, lang, rate) {
  if (!hasVoice(lang)) return Promise.resolve('none');
  return new Promise((res) => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      const v = voices[lang];
      u.voice = v; u.lang = v.lang; u.rate = 0.85 * rate;
      u.onend = u.onerror = () => res('tts');
      speechSynthesis.speak(u);
    } catch (e) { res('none'); }
  });
}

/**
 * Read text aloud. Resolves with 'audio' (recorded or in-phone natural voice), 'tts' (device voice)
 * or 'none' (no voice for this language on the device).
 */
export async function say(text, lang = 'de', rate = 1) {
  stop();
  const my = turn;
  const key = voiceKey(lang, text);
  if (audio && recorded.has(key)) {
    try { return await playClip(key, rate); } catch (e) { /* fall back */ }
  }
  if (audio && voiceState(lang) === 'ready') {
    try {
      const url = await neuralUrl(lang, text.trim());
      if (my !== turn) return 'audio';
      return await playUrl(url, rate);
    } catch (e) { if (my !== turn) return 'audio'; }
  }
  return speakDevice(text, lang, rate);
}
