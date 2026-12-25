#!/bin/sh
# Picture-only rebuild (colour version): the audio is the SAME out/mix.wav as the silent-film version (no new voice credits).
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB; HERE=$(cd "$(dirname "$0")" && pwd); export PATH=/root/ffbin:$PATH
cd "$LIB"
LEMO_ANGLE=swiftshader node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 24 0
ffmpeg -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -y "$HERE/${NAME:-film}.mp4"
PT=${POSTER_T:-1.5}; PN=$(awk "BEGIN{print 1000+$PT}"); LEMO_ANGLE=swiftshader node core/render/still.mjs "$HERE" $PN --size 1080x1920 --out "$HERE/out" --prefix p_ && python3 "$HERE/poster.py" "$HERE/out/p_$PN.jpg" "$HERE/poster.jpg"   # +1000 = frame without captions (NOCAP)
