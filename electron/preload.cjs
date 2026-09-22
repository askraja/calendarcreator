/**
 * Sri Vaishnava Panchangam — Preload Script
 * Exposes safe, typed electron APIs to renderer
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  platform: process.platform,
  isElectron: true,
  onOpenAbout: (callback) => ipcRenderer.on('open-about-window', (_event, value) => callback(value))
});
