#!/bin/bash
# hol.sh name url → laden und auf 30.000 Flächen verkleinern
S=/tmp/claude-0/s/211455397968/scratchpad; n=$1; mkdir -p $S/tripo/$n; curl -sf --retry 4 --retry-all-errors --speed-limit 100000 --speed-time 8 -o $S/tripo/$n/$n.glb "$2" || { echo "$n: Laden fehlgeschlagen"; exit 1; }
cd $S/wz && mkdir -p aus/neu/$n && node figur-stufen.mjs $S/tripo/$n/$n.glb aus/neu/$n $n --art=gebaeude --stufen=30000 > aus/neu/$n/log.txt 2>&1 || { echo "$n: Fehler"; tail -5 aus/neu/$n/log.txt; exit 1; }
ls -la aus/neu/$n | tail -n +4; f=$(ls aus/neu/$n/*30k*.glb | head -1); cp $f $S/stufen/neu/$n.glb
