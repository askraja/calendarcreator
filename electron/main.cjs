/**
 * Sri Vaishnava Panchangam — macOS Desktop Application
 * Electron Main Process
 *
 * Provides native macOS window chrome with traffic lights, 
 * background service management, and offline astronomical calculations.
 */

const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow = null;
let backendProcess = null;

// Determine environment
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

/**
 * Start the optional bundled Python FastAPI / Swiss Ephemeris backend
 * if the compiled binary is present in resources.
 */
function startBackendService() {
  const binaryName = process.platform === 'win32' ? 'panchangam-backend.exe' : 'panchangam-backend';
  
  // Possible paths for the backend binary
  const searchPaths = [
    path.join(process.resourcesPath || '', 'bin', binaryName),
    path.join(process.resourcesPath || '', binaryName),
    path.join(__dirname, '..', 'server', 'dist', binaryName),
    path.join(__dirname, '..', 'server', binaryName)
  ];

  let binaryPath = null;
  for (const p of searchPaths) {
    if (fs.existsSync(p)) {
      binaryPath = p;
      break;
    }
  }

  if (binaryPath) {
    try {
      console.log(`[Panchangam Engine] Launching native backend from: ${binaryPath}`);
      backendProcess = spawn(binaryPath, [], {
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, PORT: '8000' }
      });

      backendProcess.stdout.on('data', (data) => {
        console.log(`[Panchangam Backend]: ${data}`);
      });

      backendProcess.stderr.on('data', (data) => {
        console.warn(`[Panchangam Backend Err]: ${data}`);
      });

      backendProcess.on('exit', (code, signal) => {
        console.log(`[Panchangam Backend] Process exited with code ${code}, signal ${signal}`);
        backendProcess = null;
      });
    } catch (err) {
      console.error('[Panchangam Engine] Failed to spawn backend binary:', err);
    }
  } else {
    console.log('[Panchangam Engine] Standalone backend binary not found. Using high-precision client Vedic astronomical engine.');
  }
}

/**
 * Terminate backend process safely
 */
function stopBackendService() {
  if (backendProcess && !backendProcess.killed) {
    console.log('[Panchangam Engine] Gracefully stopping backend process...');
    try {
      backendProcess.kill('SIGTERM');
    } catch (e) {
      // ignore
    }
    backendProcess = null;
  }
}

function createMainWindow() {
  const iconPath = path.join(__dirname, '..', 'build', 'icon.png');
  const hasIcon = fs.existsSync(iconPath);

  if (process.platform === 'darwin' && app.dock && hasIcon) {
    try {
      app.dock.setIcon(iconPath);
    } catch (e) {
      // ignore
    }
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 980,
    minHeight: 660,
    title: 'Sri Vaishnava Panchangam',
    backgroundColor: '#FAF7F2',
    icon: hasIcon ? iconPath : undefined,
    show: false, // Wait until ready-to-show for smooth rendering
    // Native macOS integrated window styling
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });

  // Setup macOS Application Menu
  setupNativeMenu();

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    mainWindow.loadFile(indexPath).catch((err) => {
      console.error('Failed to load local HTML entry point:', err);
    });
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open external links in user's default browser instead of Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function reopenMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createMainWindow();
  } else {
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.show();
    mainWindow.focus();
  }
}

function setupNativeMenu() {
  const isMac = process.platform === 'darwin';

  const template = [
    ...(isMac ? [{
      label: 'Sri Vaishnava Panchangam',
      submenu: [
        {
          label: 'About Sri Vaishnava Panchangam',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('open-about-window');
            }
            if (app.showAboutPanel) {
              app.showAboutPanel();
            }
          }
        },
        { type: 'separator' },
        { label: 'Services', role: 'services' },
        { type: 'separator' },
        { label: 'Hide Sri Vaishnava Panchangam', role: 'hide' },
        { label: 'Hide Others', role: 'hideOthers' },
        { label: 'Show All', role: 'unhide' },
        { type: 'separator' },
        { label: 'Quit Sri Vaishnava Panchangam', role: 'quit' }
      ]
    }] : []),
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Main Window',
          accelerator: 'CmdOrCtrl+N',
          click: () => reopenMainWindow()
        },
        { type: 'separator' },
        ...(isMac ? [{ role: 'close' }] : [{ role: 'quit' }])
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        {
          label: 'Main Window',
          click: () => reopenMainWindow()
        },
        { type: 'separator' },
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac ? [
          { type: 'separator' },
          { role: 'front' },
          { type: 'separator' },
          { role: 'window' }
        ] : [
          { role: 'close' }
        ])
      ]
    },
    {
      role: 'help',
      submenu: [
        {
          label: 'About Sri Vaishnava Panchangam',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('open-about-window');
            }
            if (app.showAboutPanel) {
              app.showAboutPanel();
            }
          }
        },
        {
          label: 'Documentation & Sankalpa Guide',
          click: async () => {
            await shell.openExternal('https://srivaishnavam.com');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App lifecycle
app.whenReady().then(() => {
  if (app.setAboutPanelOptions) {
    app.setAboutPanelOptions({
      applicationName: 'Sri Vaishnava Panchangam',
      applicationVersion: '2.1.14',
      version: '2.1.14',
      copyright: 'Copyright © 2026 Raja Krishnasamy. All rights reserved.',
      authors: ['Raja Krishnasamy'],
      credits: 'Created & Developed by Raja Krishnasamy.\nSwiss Ephemeris / Moshier analytical ephemeris, Lahiri Ayanāṁsa, Sri Vaishnava Vadakalai & Thengalai Shastric traditions.',
      website: 'https://srivaishnavam.com'
    });
  }

  startBackendService();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    stopBackendService();
    app.quit();
  }
});

app.on('before-quit', () => {
  stopBackendService();
});

// IPC handler for system info
ipcMain.handle('app:get-info', () => {
  return {
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    isMac: process.platform === 'darwin'
  };
});

function getShraddhamBackupFilePath() {
  return path.join(app.getPath('userData'), 'shraddham-schedule.json');
}

ipcMain.handle('shraddham:load', () => {
  try {
    const filePath = getShraddhamBackupFilePath();
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

ipcMain.handle('shraddham:save', (_event, payload) => {
  try {
    if (!payload || !Array.isArray(payload.items)) return false;
    const filePath = getShraddhamBackupFilePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
});

function getAppPreferencesFilePath() {
  return path.join(app.getPath('userData'), 'app-preferences.json');
}

ipcMain.handle('preferences:load', () => {
  try {
    const filePath = getAppPreferencesFilePath();
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

ipcMain.handle('preferences:save', (_event, payload) => {
  try {
    if (!payload || typeof payload !== 'object') return false;
    const filePath = getAppPreferencesFilePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
});
