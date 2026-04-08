const { contextBridge, ipcRenderer } = require('electron');

// Espone al renderer solo le API necessarie, in modo sicuro
contextBridge.exposeInMainWorld('electronAPI', {
  dbLoad: ()       => ipcRenderer.invoke('db-load'),
  dbSave: (data)   => ipcRenderer.invoke('db-save', data),
  dbPath: ()       => ipcRenderer.invoke('db-path'),
});
