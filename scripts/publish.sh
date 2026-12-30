#!/bin/sh
# Builds the site and pushes the built files to the gh-pages branch, which GitHub Pages serves.
set -e
cd "$(dirname "$0")/.."
NEXT_PUBLIC_BASE_PATH=/worldline npm run build
touch out/.nojekyll   # without this GitHub Pages drops the _next folder
tmp=$(mktemp -d)
cp -R out/. "$tmp"
url=$(git remote get-url origin)
cd "$tmp"
git init -q -b gh-pages
git config user.name vik80sh
git config user.email 25974492+vik80sh@users.noreply.github.com
git add -A
git commit -qm "Publish site"
git push -qf "$url" gh-pages
echo "Published: https://vik80sh.github.io/worldline/"
# Put the local copy back to the root path.
cd - >/dev/null && npm run build >/dev/null
