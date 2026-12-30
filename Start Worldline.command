#!/bin/sh
# Double-click this file. It serves the built site on your computer and opens it. Close the window to stop.
cd "$(dirname "$0")"
[ -d out ] || { npm install && npm run build; }
# Refresh the IMF forecasts if online; the saved copy is used otherwise.
node scripts/fetch_imf.mjs public/data/imf.json out/data/imf.json || echo "Using the saved IMF forecasts."
(sleep 1; open http://localhost:8010) &
exec python3 -m http.server 8010 --bind 127.0.0.1 -d out
