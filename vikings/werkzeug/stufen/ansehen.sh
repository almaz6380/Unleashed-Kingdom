#!/bin/bash
# ansehen.sh bild name… → vier Seiten je Modell, drei Browser gleichzeitig
o=$1; shift; printf '%s\n' "$@" | xargs -P 3 -n 2 timeout 80 node vier.cjs; python3 vblatt.py $o "$@"
