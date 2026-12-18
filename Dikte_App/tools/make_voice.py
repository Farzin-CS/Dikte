"""Records the built-in lessons with Piper voices, as small MP3 files the app plays.

Usage (run by .github/workflows/voice.yml):
  node tools/voice-list.mjs > list.jsonl
  python tools/make_voice.py list.jsonl <voices dir>

Writes public/audio/<lang>/<key>.mp3 for each line, skips clips that already exist, removes
clips no lesson uses any more, and writes src/lib/voice-index.json (the keys the app may play).
Needs piper-tts and ffmpeg.
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path

try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:
    from piper import PiperVoice, SynthesisConfig

VOICES = {'de': 'de_DE-thorsten-high', 'en': 'en_US-ljspeech-high'}
# A little slower than normal speech, for dictation; the app's speed setting changes it further.
SLOW = SynthesisConfig(length_scale=1.08)

root = Path(__file__).resolve().parent.parent
audio = root / 'public' / 'audio'
lines = [json.loads(l) for l in Path(sys.argv[1]).read_text(encoding='utf-8').splitlines() if l.strip()]
voices_dir = Path(sys.argv[2])
loaded = {}

def voice(lang):
    if lang not in loaded:
        loaded[lang] = PiperVoice.load(str(voices_dir / (VOICES[lang] + '.onnx')))
    return loaded[lang]

wanted = set()
made = 0
for item in lines:
    out = audio / (item['key'] + '.mp3')
    wanted.add(out)
    if out.exists():
        continue
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name, 'wb') as w:
            voice(item['lang']).synthesize_wav(item['text'], w, syn_config=SLOW)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp.name,
                        '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,apad=pad_dur=0.15',
                        '-ac', '1', '-ar', '22050', '-codec:a', 'libmp3lame', '-b:a', '48k', str(out)], check=True)
    made += 1

removed = 0
for f in audio.rglob('*.mp3'):
    if f not in wanted:
        f.unlink()
        removed += 1

keys = sorted(item['key'] for item in lines)
(root / 'src' / 'lib' / 'voice-index.json').write_text(json.dumps(keys) + '\n', encoding='utf-8')
print(f'{len(keys)} clips, {made} recorded, {removed} removed')
