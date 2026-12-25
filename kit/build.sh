#!/bin/sh
# Build the vertical TikTok film (1080×1920, 24 fps) from this folder: NAME=<file> sh build.sh
set -e
LIB=${LIB:-/root/lemo-opuscar}                       # the Lemo-Opuscar library (setup.sh prints LIB=…)
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
# ffmpeg 7+ is needed by mux.sh; put a newer build first on PATH if the system one is older (here: /root/ffbin)
[ -d /root/ffbin ] && export PATH=/root/ffbin:$PATH
"$LIB/.venv/bin/python" "$LIB/core/audio/sampler.py" --need "$HERE/music/score.py"
D0="$LIB/styles/silent-film/demo"; [ -d "$D0/engine" ] || sh "$LIB/plugin/skills/lemo-opuscar/scripts/setup.sh" demo silent-film
[ -d "$HERE/engine" ] || cp -r "$D0/engine" "$HERE/"; [ -f "$HERE/chars.js" ] || cp "$D0/chars.js" "$HERE/"; [ -f "$HERE/sets.js" ] || cp "$D0/sets.js" "$HERE/"
mkdir -p "$HERE/fonts"; [ -f "$HERE/fonts/fonts.css" ] || cp "$D0/fonts/fonts.css" "$D0/fonts/"OFL*.txt "$HERE/fonts/"
sh "$HERE/fonts.sh"
[ -f "$HERE/subs.js" ] || echo "subs.js missing: run align.py first"
node "$HERE/dump_timeline.mjs"                                                  # cue sheet → timeline.json
"$LIB/.venv/bin/python" "$HERE/music/score.py"                                  # original upright-piano score
"$LIB/.venv/bin/python" "$HERE/mix.py"                                          # voice + piano + projector + effects
"$LIB/.venv/bin/python" "$LIB/core/render/srt.py" "$HERE/cues.json" "$HERE/subtitles_de.srt"
cd "$LIB"
LEMO_ANGLE=${LEMO_ANGLE:-swiftshader} node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 1
ffmpeg -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset slow -crf 28 -tune grain -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -y "$HERE/${NAME:-film}.mp4"
LEMO_ANGLE=${LEMO_ANGLE:-swiftshader} node core/render/still.mjs "$HERE" ${POSTER_T:-5} --size 1080x1920 --out "$HERE/out" --prefix p_ && cp "$HERE/out/p_${POSTER_T:-5}.jpg" "$HERE/poster.jpg"
