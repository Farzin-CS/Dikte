// Reading German and English aloud with the device's own voices.
const voices = {};
const PREF = { de: /^de[-_]DE/i, en: /^en[-_](US|GB)/i };
function pick(lang) {
  try {
    const vs = speechSynthesis.getVoices();
    voices[lang] = vs.find((v) => PREF[lang].test(v.lang)) || vs.find((v) => new RegExp('^' + lang, 'i').test(v.lang)) || null;
  } catch (e) { voices[lang] = null; }
  return voices[lang];
}
try { speechSynthesis.addEventListener('voiceschanged', () => { pick('de'); pick('en'); }); pick('de'); pick('en'); } catch (e) { /* no speech API */ }

export const hasVoice = (lang) => !!(voices[lang] || pick(lang));

export function stop() {
  try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
}

/** Read text aloud. Resolves with 'tts' or 'none' (no voice for this language on the device). */
export function say(text, lang = 'de', rate = 1) {
  stop();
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
