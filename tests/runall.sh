#!/usr/bin/env bash
# Esegue tutti i test (o solo quelli indicati: bash tests/runall.sh smoke compatibilita).
# Ricostruisce prima index.html; termina con errore se un test fallisce.
set -u
cd "$(dirname "$0")/.."
node tools/build.js >/dev/null || exit 1
if [ $# -gt 0 ]; then nomi=("$@"); else nomi=(); for f in tests/*.js; do b=$(basename "$f" .js); [[ "$b" == lib* ]] || nomi+=("$b"); done; fi
falliti=()
for n in "${nomi[@]}"; do
  out=$(node "tests/$n.js" 2>&1); rc=$?
  echo "$n: $(echo "$out" | tail -1)"
  if [ $rc -ne 0 ]; then echo "$out" | grep -v '^pass ' | sed 's/^/  /'; falliti+=("$n"); fi
done
if [ ${#falliti[@]} -gt 0 ]; then echo "Falliti: ${falliti[*]}"; exit 1; fi
echo "Tutti i test superati."
