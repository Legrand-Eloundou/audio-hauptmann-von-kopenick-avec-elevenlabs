# audio-hauptmann-von-kopenick-avec-elevenlabs
## Contents

Production files for the German TikTok account « Wahre Geschichte DE ». Each video is a short (70–85 s) on an unusual true fact from German history.

- `hauptmann/`: the Hauptmann von Köpenick audio and video project (script, voice-over, film source).
- `kit/`, `kit_index.html`: the earlier daily-video kit (pipeline, playbook, templates).
- `videos/mara/`: Python video engine used since 23/12/2026 (`engine.py`, `render.py`, `music.py`).
- `videos/<date>-<slug>/`: one folder per video, with the script (`script_tagged.txt`), the ElevenLabs voice-over (`voice.mp3`), word timings (`wwords.json`), the shot list (`shots.py`), the cover (`poster.jpg`) and the TikTok post text (`POST_TikTok.txt`).
- `videos/*-img/`: public-domain source images (Wikimedia Commons and WikiArt).
- `tools/`: helper scripts (Wikimedia download and search, faster-whisper word timing).

The rendered videos (`.mp4`), music mixes (`.wav`), stills and fonts are not kept here; regenerate them with the scripts.

The ElevenLabs key is never stored: `voice.py` sends the placeholder `proxy-injected`, and the real key is added outside the code.

Render an MARA-style video:

```
cd videos/mara
python3 render.py ../<folder> still 1 5 10   # check stills
for n in 0 1 2 3; do python3 render.py ../<folder> $n 4 & done; wait
python3 music.py ../<folder>
```
