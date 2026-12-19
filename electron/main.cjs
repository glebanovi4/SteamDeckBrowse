const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');

// SteamOS / Gamescope hardware acceleration & smooth 60 FPS Chromium flags
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('enable-features', 'VaapiVideoDecoder,VaapiVideoEncoder');
app.commandLine.appendSwitch('disable-features', 'UseChromeOSDirectVideoDecoder');

// Ensure Steam Deck native 1280x800 (16:10) scaling
const DECK_WIDTH = 1280;
const DECK_HEIGHT = 800;

let mainWindow = null;

function createWindow() {
  const isGamescope = Boolean(
    process.env.GAMESCOPE_WAYLAND_DISPLAY ||
      process.env.SteamDeck === '1' ||
      process.argv.includes('--fullscreen'),
  );

  mainWindow = new BrowserWindow({
    width: DECK_WIDTH,
    height: DECK_HEIGHT,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    fullscreen: isGamescope,
    autoHideMenuBar: true,
    backgroundColor: '#050811',
    icon: path.join(
      __dirname,
      '../public/assets/aistudio/_______Steam_Deck_____________________5cd71bb7.png',
    ),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true,
    },
  });

  // Load built Vite bundle in production or dev server when specified
  const devUrl = process.env.DECKBROWSE_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Open target=_blank popups safely inside default external handler when needed
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        shell.openExternal(parsed.toString());
      }
    } catch {
      // Ignore invalid URL
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('deckbrowse:toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('deckbrowse:set-fullscreen', (_event, enabled) => {
  if (!mainWindow) return false;
  mainWindow.setFullScreen(Boolean(enabled));
  return mainWindow.isFullScreen();
});

ipcMain.handle('deckbrowse:open-external', async (_event, rawUrl) => {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Blocked non-HTTP protocol');
  }
  await shell.openExternal(parsed.toString());
});

ipcMain.handle('deckbrowse:get-version', () => app.getVersion());

ipcMain.on('deckbrowse:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.on('deckbrowse:close', () => {
  mainWindow?.close();
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
