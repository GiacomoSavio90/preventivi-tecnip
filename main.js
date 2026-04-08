const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs   = require('fs');

// ── Percorso database: stessa cartella dell'eseguibile (in produzione)
// oppure cartella del progetto (in sviluppo)
function getDbPath() {
  if (app.isPackaged) {
    // Produzione: accanto all'exe installato, nella cartella dati utente
    return path.join(app.getPath('userData'), 'database.json');
  } else {
    // Sviluppo: cartella del progetto
    return path.join(__dirname, 'database.json');
  }
}

const DB_PATH = getDbPath();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: 'Preventivi Tecnip',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false, // mostra solo dopo che è pronto
    backgroundColor: '#eeede9'
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Mostra finestra quando è pronta (evita flash bianco)
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Rimuovi menu nativo (vogliamo solo la nostra UI)
  mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ── IPC: carica database dal file ──
ipcMain.handle('db-load', async () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw);
    }
    return [];
  } catch (e) {
    console.error('db-load error:', e);
    return [];
  }
});

// ── IPC: salva database su file ──
ipcMain.handle('db-save', async (event, data) => {
  try {
    // Scrittura atomica
    const tmp = DB_PATH + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, DB_PATH);
    return { ok: true };
  } catch (e) {
    console.error('db-save error:', e);
    return { ok: false, error: e.message };
  }
});

// ── IPC: info percorso database ──
ipcMain.handle('db-path', async () => {
  return DB_PATH;
});
