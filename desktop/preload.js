// The only bridge between Orion's page and the app: reading and setting "open at login". Nothing else is exposed.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('orionApp', {
  getLogin: () => ipcRenderer.invoke('orion:login:get'),
  setLogin: on => ipcRenderer.invoke('orion:login:set', !!on),
});
