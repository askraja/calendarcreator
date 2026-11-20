/**
 * Sri Vaishnava Panchangam — Preload Script
 * Exposes safe, typed electron APIs to renderer
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  loadShraddhamSchedule: () => ipcRenderer.invoke('shraddham:load'),
  saveShraddhamSchedule: (payload) => ipcRenderer.invoke('shraddham:save', payload),
  loadAppPreferences: () => ipcRenderer.invoke('preferences:load'),
  saveAppPreferences: (payload) => ipcRenderer.invoke('preferences:save', payload),
  platform: process.platform,
  isElectron: true,
  onOpenAbout: (callback) => ipcRenderer.on('open-about-window', (_event, value) => callback(value))
});
