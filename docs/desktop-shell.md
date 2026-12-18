---
id: docs.desktop-shell
title: 桌面壳与消息通道：WebView2 与 Electron 双宿主约定
summary: 两个桌面壳如何托管同一份播放页面、映射本地资源、接收拖放、注入启动文件并响应全屏消息。
type: explanation
kind: note
status: active
owner: "@simiely"
tier: normal
topics: [development]
defines: desktop-shell
source_type: code
source: src/LottiePlayer/PlayerForm.cs
last_reviewed: 2026-12-18
related: ["docs.rendering:see-also"]
---
# 桌面壳与消息通道：WebView2 与 Electron 双宿主约定

本页是 `desktop-shell` 的唯一定义处。真源有两个：Windows 壳 `src/LottiePlayer/PlayerForm.cs`（含 `Program.cs`）与 macOS 壳 `electron/main.js`（含 `electron/preload.js`）。两边共用 `src/LottiePlayer/wwwroot/player.html`，消息协议同名同形。

## 宿主职责对照

| 能力 | Windows（WebView2） | macOS（Electron） |
|---|---|---|
| 页面加载 | 虚拟域名 `https://lottie.local/player.html` | `mainWindow.loadFile(.../wwwroot/player.html)` |
| 页面 → 宿主通道 | `window.chrome.webview.postMessage` | `window.desktopBridge.postMessage`（preload `contextBridge`） |
| 宿主 → 页面通道 | `PostWebMessageAsJson` → `message` 事件 | `webContents.send("host-load-file")` → `ipcRenderer.on` |
| 外部拖放 | 构造时设 `AllowExternalDrop = true` | Chromium 默认支持，页面统一 `preventDefault` |
| 启动文件 | `SendStartupFilesAsync` 在导航完成后发送 | `did-finish-load` 后发送待处理队列；另监听 `open-file` 与 `second-instance` |
| 导航拦截 | `NavigationStarting` 只放行 `https://lottie.local/` | `will-navigate` 全部拦截，`setWindowOpenHandler` 拒绝新窗口 |
| 全屏 / 最小化 | `FormBorderStyle` 与 `WindowState` 切换 | `setFullScreen` 切换，`minimize` 最小化 |
| 安全设置 | 禁 DevTools、右键菜单、缩放 | `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true` |

页面不直接调用任一宿主 API，而是通过 `player.html` 里的 `host` 适配层选择 `window.desktopBridge` 或 `window.chrome.webview`；纯浏览器打开时适配层为空操作。

## Windows 初始化顺序

1. `Program.Main` 过滤出真实存在的命令行参数文件路径，传给窗体
2. `PlayerForm` 构造时设 `AllowExternalDrop = true`，确保资源管理器拖入的文件能触发页面 `drop` 事件
3. 窗体加载后 `InitAsync` 以 `%LOCALAPPDATA%\LottiePlayer\WebView2` 为用户数据目录创建 WebView2 环境
4. 用 `SetVirtualHostNameToFolderMapping` 把 `wwwroot` 映射到 `https://lottie.local/`，再导航到 `https://lottie.local/player.html`
5. `NavigationStarting` 取消一切非 `https://lottie.local/` 的导航；`NewWindowRequested` 一律拦截

## macOS 壳要点

- `main.js` 启用 `requestSingleInstanceLock()`，第二次启动或从访达「打开方式」传入的文件统一走待处理队列
- `buildMenu()` 只保留 `appMenu` / `editMenu` / `windowMenu` 角色菜单，不提供多余入口
- 单文件上限 80MB，与 Windows 侧一致；读取失败静默跳过
- 打包由 `.github/workflows/mac-build.yml` 在 macOS 构建机完成：`sips` + `iconutil` 生成 `icon.icns`，`electron-builder` 产出 universal 的 dmg 与 zip，未签名，首次打开需右键“打开”

## 消息协议

宿主与页面之间只有四条消息，均为 JSON 对象，`type` 字段区分：

| 方向 | `type` | 含义 |
|---|---|---|
| 宿主 → 页面 | `loadFile` | 附带 `name` 与 `text`，对应命令行/访达传入的 JSON 文件内容 |
| 页面 → 宿主 | `toggleFullScreen` | 切换全屏（Windows 在无边框最大化与普通窗口间切换，macOS 调原生全屏） |
| 页面 → 宿主 | `exitFullScreen` | 退出全屏 |
| 页面 → 宿主 | `minimize` | 最小化窗口（预留，页面暂未使用） |

页面侧收到 `loadFile` 后走 `addJsonText`，与拖放入口保持同一套校验。

## 前端资源约束

- 页面不提供右键菜单、缩放；Windows 端另禁用 DevTools
- Windows 窗体设置深色沉浸式标题栏，`wwwroot` 缺失时直接报错退出，不进行静默降级
- Windows 发布物必须同时携带 exe 与 `wwwroot/`；单文件发布参数见 [AGENTS.md](../AGENTS.md#常用命令)
- macOS 包内只打包 `electron/main.js`、`electron/preload.js`、`src/LottiePlayer/wwwroot/**` 与根 `package.json`，见 `package.json` 的 `build.files`

## 边界

- 不负责解析 Lottie 数据，渲染与修正规则见 [渲染与数据修正](rendering.md)
- Windows 拖放失效排查见 [坑位页](pitfalls/webview2-external-drop.md)