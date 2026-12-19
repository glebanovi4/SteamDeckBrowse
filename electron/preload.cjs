const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('deckBrowse', {
  isElectron: true,
  platform: process.platform,
  arch: process.arch,
  setFullscreen: (enabled) => ipcRenderer.invoke('deckbrowse:set-fullscreen', Boolean(enabled)),
  toggleFullscreen: () => ipcRenderer.invoke('deckbrowse:toggle-fullscreen'),
  minimize: () => ipcRenderer.send('deckbrowse:minimize'),
  close: () => ipcRenderer.send('deckbrowse:close'),
  openExternal: (url) => ipcRenderer.invoke('deckbrowse:open-external', String(url)),
  getVersion: () => ipcRenderer.invoke('deckbrowse:get-version'),
});
