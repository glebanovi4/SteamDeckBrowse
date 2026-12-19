export interface PackagingArtifact {
  id: string;
  filename: string;
  label: string;
  description: string;
  mimeType: string;
  content: string;
}

export const PACKAGING_ARTIFACTS: PackagingArtifact[] = [
  {
    id: 'desktop-entry',
    filename: 'deckbrowse.desktop',
    label: '.desktop Launcher',
    description: 'SteamOS Desktop entry for Desktop Mode and adding DeckBrowse as a Non-Steam Game.',
    mimeType: 'text/plain',
    content: `[Desktop Entry]
Name=DeckBrowse
Comment=Gaming Web Browser optimized for Steam Deck (1280x800)
Exec=/home/deck/Applications/DeckBrowse.AppImage --no-sandbox --enable-gpu-rasterization --ignore-gpu-blocklist --enable-features=VaapiVideoDecoder %U
Icon=deckbrowse
Terminal=false
Type=Application
Categories=Network;WebBrowser;Game;
MimeType=text/html;text/xml;application/xhtml+xml;x-scheme-handler/http;x-scheme-handler/https;
StartupWMClass=DeckBrowse
Keywords=steam;deck;browser;gaming;
`,
  },
  {
    id: 'gamescope-launch',
    filename: 'launch-gamescope.sh',
    label: 'Gamescope Launch Flags',
    description: 'Recommended launch script / Steam launch options for crisp 1280×800 borderless Gaming Mode.',
    mimeType: 'text/x-shellscript',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Native Steam Deck 1280x800 (16:10) hardware-accelerated Chromium flags
exec "$HOME/Applications/DeckBrowse.AppImage" \\
  --fullscreen \\
  --force-device-scale-factor=1 \\
  --enable-gpu-rasterization \\
  --ignore-gpu-blocklist \\
  --enable-zero-copy \\
  --enable-features=VaapiVideoDecoder,VaapiVideoEncoder \\
  --disable-features=UseChromeOSDirectVideoDecoder \\
  --no-sandbox \\
  "$@"
`,
  },
  {
    id: 'install-steamos',
    filename: 'install-steamos.sh',
    label: 'SteamOS Installer',
    description: 'Places the AppImage in ~/Applications, installs the icon, and registers the launcher.',
    mimeType: 'text/x-shellscript',
    content: `#!/usr/bin/env bash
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
`,
  },
  {
    id: 'electron-builder',
    filename: 'electron-builder.yml',
    label: 'electron-builder.yml',
    description: 'Standalone Linux AppImage build configuration targeting SteamOS (x86_64).',
    mimeType: 'text/yaml',
    content: `appId: com.deckbrowse.app
productName: DeckBrowse
directories:
  output: dist-electron
  buildResources: packaging
files:
  - dist/**/*
  - electron/**/*
  - package.json
linux:
  target:
    - target: AppImage
      arch:
        - x64
  category: Network
  icon: public/assets/aistudio/_______Steam_Deck_____________________5cd71bb7.png
  synopsis: Opera GX-inspired gaming browser for Steam Deck
  executableName: deckbrowse
  desktop:
    Name: DeckBrowse
    StartupWMClass: DeckBrowse
    Categories: Network;WebBrowser;Game;
appImage:
  artifactName: DeckBrowse-\${version}-x86_64.AppImage
`,
  },
  {
    id: 'decky-plugin-json',
    filename: 'deckbrowse-decky/plugin.json',
    label: 'Decky plugin.json',
    description: 'Manifest for installing DeckBrowse inside Decky Loader Quick Access Menu.',
    mimeType: 'application/json',
    content: `{
  "name": "DeckBrowse",
  "author": "DeckBrowse Community",
  "flags": ["debug"],
  "api_version": 1,
  "publish": {
    "tags": ["browser", "steam", "deals", "mail", "steam-deck"],
    "description": "Quick Access plugin for DeckBrowse: Steam deals, new releases, and DeckBrowse Mail."
  }
}
`,
  },
  {
    id: 'decky-main-py',
    filename: 'deckbrowse-decky/main.py',
    label: 'Decky main.py',
    description: 'Decky Loader Python backend fetching live Steam specials, new releases, and local mail digest.',
    mimeType: 'text/x-python',
    content: `# Copy full plugin folder from decky-plugin/deckbrowse-decky/
# to /home/deck/homebrew/plugins/ on your Steam Deck!
# Includes: plugin.json, package.json, main.py, src/index.tsx, README.md
`,
  },
];

export const STEAM_NON_STEAM_STEPS = [
  'Copy DeckBrowse-1.0.0-x86_64.AppImage to /home/deck/Applications/ and run chmod +x.',
  'Switch to Desktop Mode, open Steam, and choose Games → Add a Non-Steam Game to My Library.',
  'Browse to DeckBrowse.AppImage (or run install-steamos.sh to pick DeckBrowse from the list).',
  'Open Properties → Shortcut and set Launch Options to: --no-sandbox --fullscreen --enable-gpu-rasterization',
  'Return to Gaming Mode (Gamescope), launch DeckBrowse, and select Controller Layout: Web Browser / Gamepad with Mouse Trackpad.',
];
