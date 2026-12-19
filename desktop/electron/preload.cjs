// Puente seguro entre Electron y la interfaz React (solo expone datos de lectura).
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('sigaeDesktop', {
  plataforma: process.platform,
  versiones: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
  },
});
