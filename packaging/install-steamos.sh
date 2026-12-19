#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$HOME/Applications"
DESKTOP_DIR="$HOME/.local/share/applications"
ICON_DIR="$HOME/.local/share/icons/hicolor/512x512/apps"

mkdir -p "$APP_DIR" "$DESKTOP_DIR" "$ICON_DIR"

cp ./dist-electron/DeckBrowse-*-x86_64.AppImage "$APP_DIR/DeckBrowse.AppImage"
chmod +x "$APP_DIR/DeckBrowse.AppImage"

cp ./public/assets/aistudio/_______Steam_Deck_____________________5cd71bb7.png "$ICON_DIR/deckbrowse.png"
cp ./packaging/deckbrowse.desktop "$DESKTOP_DIR/deckbrowse.desktop"

update-desktop-database "$DESKTOP_DIR" 2>/dev/null || true
echo "DeckBrowse installed! Open Steam > Add a Non-Steam Game > select DeckBrowse."
