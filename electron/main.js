// macOS / 跨平台桌面壳（Electron）。
// Windows 版使用 src/LottiePlayer/PlayerForm.cs（WinForms + WebView2）；
// 两边共用同一份播放页面 src/LottiePlayer/wwwroot/player.html，消息协议保持一致。
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const isMac = process.platform === 'darwin';
const MAX_FILE_BYTES = 80 * 1024 * 1024;

let mainWindow = null;
const pendingFiles = [];

/** 从命令行参数里挑出已存在的 .json 文件（拖到应用图标上或终端传参）。 */
function collectJsonArgs(argv) {
  const out = [];
  for (const raw of argv || []) {
    if (!raw || typeof raw !== 'string') continue;
    if (!/\.json$/i.test(raw)) continue;
    try {
      const full = path.resolve(raw);
      if (fs.statSync(full).isFile()) out.push(full);
    } catch (_) { /* 忽略不存在的参数 */ }
  }
  return out;
}

function sendJsonFile(filePath) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const full = path.resolve(filePath);
    const stat = fs.statSync(full);
    if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return;
    const text = fs.readFileSync(full, 'utf8');
    mainWindow.webContents.send('host-load-file', {
      type: 'loadFile',
      name: path.basename(full),
      text
    });
  } catch (_) { /* 读取失败时静默跳过，页面仍可手动拖放 */ }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 820,
    minWidth: 880,
    minHeight: 600,
    backgroundColor: '#0e1015',
    title: 'Lottie 播放器',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());

  // 只允许播放页面自身，禁止拖放误触导致窗口导航走
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  mainWindow.webContents.on('did-finish-load', () => {
    while (pendingFiles.length) sendJsonFile(pendingFiles.shift());
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'LottiePlayer', 'wwwroot', 'player.html'));
}

/** 页面 → 宿主消息，协议与 Windows 版 PlayerForm.cs 一致。 */
ipcMain.on('host-message', (event, msg) => {
  if (!mainWindow || event.sender !== mainWindow.webContents) return;
  if (!msg || typeof msg !== 'object') return;
  switch (msg.type) {
    case 'toggleFullScreen':
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
      break;
    case 'exitFullScreen':
      if (mainWindow.isFullScreen()) mainWindow.setFullScreen(false);
      break;
    case 'minimize':
      mainWindow.minimize();
      break;
    default:
      break;
  }
});

function buildMenu() {
  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { role: 'editMenu' },
    { role: 'windowMenu' }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// macOS：从访达「打开方式」或拖到 Dock 图标上时可能早于窗口创建
app.on('open-file', (event, filePath) => {
  event.preventDefault();
  if (mainWindow && !mainWindow.isDestroyed()) {
    sendJsonFile(filePath);
  } else {
    pendingFiles.push(filePath);
  }
});

// 单实例：第二次启动时把参数交给已运行窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    const files = collectJsonArgs(argv);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      files.forEach(sendJsonFile);
    } else {
      files.forEach((f) => pendingFiles.push(f));
    }
  });

  app.whenReady().then(() => {
    collectJsonArgs(process.argv.slice(1)).forEach((f) => pendingFiles.push(f));
    buildMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (!isMac) app.quit();
  });
}