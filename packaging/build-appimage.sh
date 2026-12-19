#!/usr/bin/env bash
set -euo pipefail

echo "Building DeckBrowse web bundle..."
npx vite build --base=./

echo "Packaging standalone Linux AppImage (requires electron + electron-builder)..."
npx electron-builder --config electron-builder.yml --linux AppImage

echo "Done! Output written to ./dist-electron/"
