// Electron 预加载脚本：只暴露播放页面需要的消息通道。
// 消息协议与 Windows 版（WebView2 的 chrome.webview）保持同名同形。
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopBridge', {
  platform: process.platform,
  postMessage: (msg) => ipcRenderer.send('host-message', msg),
  onMessage: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('host-load-file', (_event, data) => cb(data));
  }
});