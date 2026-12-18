// The name of a recorded clip: language plus a short hash of the text, so the app and the
// recording script find the same file. Shared by src/lib/speech.js and tools/voice-list.mjs.
export const norm = (text) => String(text).replace(/\s+/g, ' ').trim();
export function voiceKey(lang, text) {
  const s = lang + '|' + norm(text);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return lang + '/' + h.toString(16).padStart(8, '0') + s.length.toString(36);
}
