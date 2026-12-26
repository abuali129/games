#!/bin/bash
# The robot plays every world of one game, three at a time. bash all.sh matter-jump <outdir>
cd "$(dirname "$0")"; export GAME=$1; D=$2; mkdir -p "$D"; PORT0=${PORT0:-8200}
IDS=$(node -e "import(require('url').pathToFileURL('../../$1/js/data.js')).then(m=>console.log(m.WORLDS.map(w=>w.id).join(' ')))" 2>/dev/null)
n=0; for w in $IDS; do n=$((n+1)); PORT=$((PORT0+n)) node bot.js $w "$D" & [ $((n%3)) = 0 ] && wait; done; wait
