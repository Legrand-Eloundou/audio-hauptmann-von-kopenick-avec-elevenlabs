# Daily German "Kurioses aus der Geschichte" TikTok — production pipeline

This kit turns ONE topic into ONE finished vertical TikTok video, end to end, with no questions to the user.
It was proven on "Der Hauptmann von Köpenick" (the example files in this kit are that film).
The user writes in French; report in French. The film itself is in German.

## Fixed decisions (never ask)
- Topic: the one the scheduled prompt names (an unusual, TRUE fact from German history). Stick to well-documented facts.
- Language: German voice-over + German subtitles burned in (+ `subtitles_de.srt`).
- Length: 1 min 10 – 1 min 45 of voice.
- Style: Lemo-Opuscar **1920s Silent Film**, vertical 1080×1920, 24 fps (this kit's `film.js` layout: portrait gate,
  velvet curtains, intertitle-plate subtitles under the screen, ONE colour element = the story's key object).
- ElevenLabs **ECONOMY MODE**: exactly ONE generation with `eleven_v4_turbo` (`voice.py`), voice "Markus"
  (`IeQubAjK1ujbppIdhJw4`). Never regenerate, never use ElevenLabs speech-to-text (alignment is free: `align.py`).
  The API key is injected by the network proxy (environment secret for api.elevenlabs.io); never ask for it.
- No storyboard approval. One review/fix round on contact sheets, then deliver.
- **Always send the finished video to the user** (SendUserFile, status "proactive", display "render").

## Paths
- Library: `LIB=/root/lemo-opuscar` (installed by the environment's setup script). If missing, run
  `sh ~/.claude/plugins/marketplaces/lemolab/plugin/skills/lemo-opuscar/scripts/setup.sh` then `… deps music`.
- ffmpeg 7+: `/root/ffbin/ffmpeg` (put `/root/ffbin` first on PATH for every command).
- WebGL: always `LEMO_ANGLE=swiftshader` for render tools.
- Work folder: `/home/user/videos/<YYYY-MM-DD>-<slug>/` (copy this kit's files there first).

## Steps
1. **Script** (German). If the skill `anthropic-skills:tiktok` is available, use it for the topic. Otherwise write it
   yourself: hook in the first sentence (a paradox), "das ist keine Legende" + date/place, the setup, the absurd turn,
   the craziest detail, the ending, a last line that loops back to the hook. 230–300 words. Spell numbers as
   digits only where a reader expects them.
2. **Emotion tags** for ElevenLabs v3/v4 (English tags in brackets, e.g. `[curious]`, `[whispers]`, `[sighs]`,
   `[chuckles]`, `[ironic]`, `[deadpan]`, `[amazed]`, `[dramatic]`, `[warm]`, `[thoughtful]`): curiosity at the
   paradox, amazement at the absurd, a touch of ironic amusement, a little empathy for the people. Save as
   `script_tagged.txt`. Also save the plain text in `script.txt`.
3. **Voice**: `python3 voice.py script_tagged.txt voice.mp3` (ONE call). Check its length with ffprobe
   (70–110 s is fine; do not regenerate unless the file is broken).
4. **Alignment**: `PATH=/root/ffbin:$PATH python3 align.py voice.mp3 script_tagged.txt`. Read the printed table;
   if a phrase clearly sits in the wrong chunk (a 0.2 s chunk holding a long phrase), fix `cues.json` by hand
   (phrase durations ≈ characters / 15 s) and run `python3 align.py voice.mp3 script_tagged.txt --cues-only`.
   Subtitle cards: ≤ 64 characters, never across a scene change.
5. **Treatment**: write `TREATMENT.md` (logline, the one-colour object, 12–18 shots with t0 on phrase starts,
   cue map per section, sound-effects table). Follow `$LIB/DIRECTOR.md` and `$LIB/styles/silent-film/STYLE.md`
   (keep it short; the voice is the narrator, the piano plays every beat).
6. **Picture** — edit, don't start from zero:
   - `timeline.js`: one section per shot, `t0` = the voice phrase that starts it; `HIT` = moments the picture and
     the piano land on (a slam, a stamp, a reveal). Set `DUR` = voice length + ~2 s (end burn + curtains).
   - `cast.js`: reuse VOIGT (civilian), CAPTAIN/SOLDIER (Pickelhaube), MAYOR (top hat), KAISER, CLERK; add new
     characters the same way (period costume, hats via `head.hat`). `uniformAlone`/`helmetAlone` show how to draw
     the one-colour object and its colour mask.
   - `shots.js`: keep the helpers at the top (poses `stand/salute/order/walk/march/laugh`, `wall`, `floor`, `sign`,
     `bars`, `stamp`, `paper`, `money`, `puff`, `rifle`…); replace the shot functions with this story's shots.
     Subjects big (scale 80–95 for a hero, figure ≈ 1/2 of the frame height), wides at 40–60.
   - `film.js`: update `LOOK`, `CARDS` (2–3 intertitle cards: place/date, a twist question, the title at the end),
     `SHOTS`, `MASKS`, `irisAt` (iris open on the hook object, an iris-on-the-look gag, iris close at the end).
   - Check stills: `cd $LIB && PATH=/root/ffbin:$PATH LEMO_ANGLE=swiftshader node core/render/still.mjs <dir> <t…>
     --size 1080x1920 --out <dir>/stills --prefix a_`, tile with `core/render/sheet.py`, look, fix once.
7. **Score**: `music/score.py` is the Köpenick cue sheet — rewrite its sections for this story (same helpers:
   `trem`, `stride`, `melody`, `chord`, `gliss`; upright piano only; a recurring 4-note theme; one real SILENCE
   before the twist; piano clusters/glissandi as effects). Section names must exist in `timeline.js`.
8. **Mix**: `mix.py` — keep the voice/ducking/projector parts; rewrite the effects block for this story's `HIT`s
   (door thumps, steps, whooshes, stamps, coins, whistles, flashes… all synthesized with `core/audio/sfx.py`).
9. **Build**: `NAME=<slug> POSTER_T=<a good second> sh build.sh` (≈ 10 min of rendering for 100 s).
   It writes `<slug>.mp4` (−14 LUFS, CRF 28, ~70 MB), `poster.jpg`, `subtitles_de.srt`.
10. **Check**: blackdetect, a 16-frame contact sheet of the final file, voice in sync with the subtitles.
    Write `CREDITS` (voice: user's ElevenLabs; samples: VSCO 2 CE CC0; fonts OFL; engine: Lemo-Opuscar).
11. **Deliver**: SendUserFile the mp4 (proactive, render), then a short French message: topic, length, credits
    used (characters sent), one line on anything imperfect. Remind them the cloud container is temporary.

## Pitfalls already met
- Hugging Face is blocked: no Whisper. Use `align.py`.
- `mux.sh` needs ffmpeg 7+ → `/root/ffbin` first on PATH.
- `core/audio/sfx.compress` is a per-sample Python loop: fine for 100 s.
- `drawFigure` with `yaw: 90` faces right, `-90` left, `0` the camera.
- Colour mask: draw it at alpha .5 (film.js does) so the ink folds show through the colour.
