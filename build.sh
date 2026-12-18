#!/bin/bash
# Typen prüfen, testen, bauen, validieren, packen
set -euo pipefail; cd "$(dirname "$0")"; P=com.onkelhomie.quickgen.sdPlugin; mkdir -p dist
npx tsc --noEmit -p .
npx esbuild src/generators.ts src/faces.ts --bundle --platform=node --format=esm --outdir=dist --out-extension:.js=.mjs --log-level=warning
npx esbuild src/clipboard.ts --bundle --platform=node --format=esm --outfile=dist/clipboard.mjs --log-level=warning
node --test tests/generators.test.mjs tests/clipboard.test.mjs
node bake.mjs
node assets.mjs >/dev/null
npx esbuild src/plugin.ts --bundle --tree-shaking=true --main-fields=module,main --platform=node --target=node20 --format=esm --outfile=$P/bin/plugin.js --log-level=warning --banner:js="import{createRequire as __r}from'node:module';const require=__r(import.meta.url);"
echo '{"type":"module"}' > $P/bin/package.json
rm -rf $P/logs
npx streamdeck validate $P --no-update-check
npx streamdeck pack $P --output dist --force --no-update-check
(cd "$(dirname "$0")" && node tests/start.mjs)
