'use strict';
// Most między ukrytym oknem nagrywania klipów (src/clip.js) a launcherem (lib/clips.js).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('clipApi', {
  ready: () => ipcRenderer.send('clip:ready'),
  log: msg => ipcRenderer.send('clip:log', String(msg)),
  lost: () => ipcRenderer.send('clip:lost'),
  done: res => ipcRenderer.send('clip:done', res),
  onSource: cb => ipcRenderer.on('clip:source', (_, d) => cb(d)),
  onSave: cb => ipcRenderer.on('clip:save', (_, id) => cb(id)),
  onStop: cb => ipcRenderer.on('clip:stop', () => cb())
});
