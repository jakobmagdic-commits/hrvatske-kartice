#!/bin/sh
# Neue Fassung bereitstellen: setzt die Versionsnummer, damit sich die App auf allen Handys selbst aktualisiert.
cd "$(dirname "$0")" && v=$(date +%s) && sed -i '' "s/^const BUILD=\"[0-9]*\";/const BUILD=\"$v\";/" index.html && printf %s "$v" > version.txt && git add -A && git -c user.name="jakobmagdic-commits" -c user.email="339139552+jakobmagdic-commits@users.noreply.github.com" commit -q -m "${1:-Update}

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>" && git push -q && echo "bereitgestellt $v"
