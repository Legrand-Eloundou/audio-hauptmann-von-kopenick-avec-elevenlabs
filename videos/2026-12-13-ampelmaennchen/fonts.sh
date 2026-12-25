#!/bin/sh
# Fetch the OFL fonts of the karaoke template into fonts/ (Alfa Slab One, Jost, Oleo Script, Bebas Neue).
set -e; D=$(cd "$(dirname "$0")" && pwd)/fonts; mkdir -p "$D"; GF=https://raw.githubusercontent.com/google/fonts/86aced91de05cd4f96a06838124cca45be337b2b
for p in ofl/alfaslabone/AlfaSlabOne-Regular.ttf ofl/oleoscript/OleoScript-Regular.ttf ofl/oleoscript/OleoScript-Bold.ttf ofl/bebasneue/BebasNeue-Regular.ttf; do f=$(basename $p); [ -s "$D/$f" ] || curl -fsSL -g -o "$D/$f" "$GF/$p"; done
[ -s "$D/Jost.ttf" ] || curl -fsSL -g -o "$D/Jost.ttf" "$GF/ofl/jost/Jost[wght].ttf"
