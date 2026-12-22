#!/bin/bash
# sichern.sh "Text" → neue Originale ins Modell-Repo
S=/tmp/claude-0/s/211455397968/scratchpad; U=/home/user/unleashed2; cd $U || exit 1
for d in $S/stufen/neu/*.glb; do n=$(basename $d .glb); [ -f $S/tripo/$n/$n.glb ] && ! git cat-file -e HEAD:vorlagen/$n-original.glb 2>/dev/null && cp $S/tripo/$n/$n.glb vorlagen/$n-original.glb && git add --sparse vorlagen/$n-original.glb; done
git diff --cached --quiet && { echo nichts neu; exit; }
git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018yCfLPkxib71eQDahmnU1N" && git push -q origin HEAD:claude/vibrant-goodall-e5o0x8; git rev-parse --short HEAD; git ls-remote origin claude/vibrant-goodall-e5o0x8 | cut -c1-7
