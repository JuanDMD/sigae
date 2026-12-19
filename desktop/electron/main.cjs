// Proceso principal de Electron: crea la ventana del puesto de control.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('node:path');

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'SIGAE · Puesto de control',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      // Aislamiento: la interfaz no tiene acceso directo a Node.js
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);

  // Los enlaces externos se abren en el navegador del sistema, no dentro de la app.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  const urlDesarrollo = process.env.VITE_DEV_SERVER_URL;
  if (urlDesarrollo) {
    void ventana.loadURL(urlDesarrollo);
  } else {
    void ventana.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  crearVentana();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
