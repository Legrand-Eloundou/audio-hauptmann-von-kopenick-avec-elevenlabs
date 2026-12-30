"""ElevenLabs voice-over, ECONOMY mode (one generation only, no retries, no transcription).
usage: python3 voice.py script_tagged.txt voice.mp3 [voice_id]
The network proxy injects the saved ElevenLabs key; the header below is a placeholder it overwrites."""
import sys, json, urllib.request
src, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'IeQubAjK1ujbppIdhJw4'   # Markus - young natural German narrator
text = open(src, encoding='utf-8').read().strip()
body = {"text": text, "model_id": "eleven_v4_turbo", "language_code": "de",
        "voice_settings": {"stability": .5, "similarity_boost": .8, "style": .4, "use_speaker_boost": True}}
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
    data=json.dumps(body).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=300) as r: open(out, 'wb').write(r.read())
print(out, len(text), 'chars sent (≈ credits)')
