#!/bin/sh
# Lance tous les tests en parallèle. Un test échoue si son code de sortie n'est pas 0 (ne pas se fier au texte affiché).
# Usage : tools/batterie.sh [nombre de tests simultanés]
cd "$(dirname "$0")/.." || exit 2
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
D=$(mktemp -d)
ls tests/*.js | xargs -P "${1:-3}" -I{} sh -c 'n=$(basename {} .js); timeout 600 node {} > "$1/$n.txt" 2>&1; c=$?; [ $c -eq 0 ] || { echo "KO $n (code $c)"; tail -6 "$1/$n.txt"; touch "$1/ko"; }' _ "$D"
if [ -e "$D/ko" ]; then echo "ÉCHEC : voir ci-dessus"; rm -rf "$D"; exit 1; fi
echo "OK : $(ls tests/*.js | wc -l) tests"; rm -rf "$D"
