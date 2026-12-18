// Reading sentences aloud with the device's Persian voice.
let voice = null;
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /^fa/i.test(v.lang)) || vs.find((v) => /persian|farsi/i.test(v.name)) || null;
  } catch (e) { voice = null; }
  return voice;
}
try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { /* no speech API */ }

export const hasVoice = () => !!(voice || pickVoice());

export function stop() {
  try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
}

/** Read one sentence. Resolves with 'tts' or 'none' (no Persian voice on this device). */
export function say(text, rate = 1) {
  stop();
  if (!hasVoice()) return Promise.resolve('none');
  return new Promise((res) => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = 0.85 * rate;
      u.onend = u.onerror = () => res('tts');
      speechSynthesis.speak(u);
    } catch (e) { res('none'); }
  });
}
