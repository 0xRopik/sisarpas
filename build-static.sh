#!/bin/sh
set -eu
cd "$(dirname "$0")"
for file in index.html assets/css/panel.css assets/js/inventory.js assets/js/panel.js assets/js/pages.js \
  assets/img/sisarpas.svg assets/fonts/inter.woff2 assets/fonts/Inter-LICENSE.txt \
  assets/vendor/chart.js/Chart.min.js assets/vendor/fontawesome-free/css/all.min.css assets/vendor/fontawesome-free/LICENSE.txt \
  assets/vendor/fontawesome-free/webfonts/fa-regular-400.woff2 assets/vendor/fontawesome-free/webfonts/fa-solid-900.woff2
do
  mkdir -p "dist/$(dirname "$file")"
  cp "$file" "dist/$file"
done
