# DEVELOPMENT.md · lottie-player

## 项目概览

- **目标读者**：维护者 / 未来的你
- **解决什么问题**：给 Windows 与 macOS 一个离线可用的 Lottie 播放器——把任意 Lottie JSON 拖进窗口就能看动态，不必依赖在线预览站，也不接受「预先塞好数据」的专用页面
- **不做什么**：不做 Lottie 编辑、导出、在线托管；Windows 版不打包 .NET 运行时与 WebView2 运行时（依赖本机已安装）；macOS 包不做苹果公证与签名

## 架构说明

四层职责，细节分别见 [桌面壳与消息通道](docs/desktop-shell.md) 与 [渲染与数据修正](docs/rendering.md)：

```text
lottie-player/
├── src/LottiePlayer/
│   ├── Program.cs        入口：收集命令行里的 .json 文件，启动窗体
│   ├── PlayerForm.cs     Windows 壳：托管 WebView2、虚拟域名映射、启动文件注入、全屏消息
│   ├── icon/             应用图标（ico 嵌入 exe；icon_1024.png 供 macOS 转 icns）
│   └── wwwroot/          player.html（UI/拖放/列表/播放控制/数据修正/host 适配）+ lottie.min.js
├── electron/
│   ├── main.js           macOS 壳：BrowserWindow、单实例与 open-file、启动文件注入、全屏/最小化 IPC
│   └── preload.js        contextBridge 暴露 window.desktopBridge
├── package.json          Electron 依赖与 electron-builder 打包配置（mac universal dmg/zip）
├── docs/                 维护文档与生成索引
├── schema/               taxonomy、frontmatter schema、真源映射（sources.json）、版本锁
├── tools/repo-kit/       文档校验与生成器（kit 托管，勿手改）
└── 根 4 文件              README / AGENTS / DEVELOPMENT / CHANGELOG
```

**数据流**：拖入文件或文件对话框 → `FileReader.readAsText` → `JSON.parse` → `isLottie` 校验 → `normalizeLottie` 内存补全宽高 → 存入 `items[]` → `selectItem` → `lottie.loadAnimation`（SVG 渲染器）。命令行或访达启动的文件由宿主侧读成文本，以 `loadFile` 消息经各自通道（WebView2 `PostWebMessageAsJson` / Electron `webContents.send`）交给页面走同一条 `addJsonText` 路径。

**发布形态**：Windows 用 `dotnet publish` 产出 `LottiePlayer.exe`（约 1.4 MB）+ `wwwroot/`，两者必须放同一目录；macOS 由 `.github/workflows/mac-build.yml` 在 macOS 构建机用 `electron-builder` 产出 universal 的 `.dmg`（约 217 MB）与 `.zip`（约 209 MB，未签名），包内包含 Electron 壳与同一份 `wwwroot/`；推送 `v*` 标签时由工作流发布到 GitHub Release，不依赖 Actions artifact 存储配额。

## 关键问题与方案

### 问题：Lottie JSON 缺 w/h 导致 lottie-web 画面空白

**TL;DR**：根图层（`ty: 0`）与预合成资产少了 `w` / `h`，lottie-web 会生成宽高为 `undefined` 的裁剪路径把整幅画面裁掉；在内存中按根画布尺寸补全即可，根因与复现见 [坑位页](docs/pitfalls/lottie-missing-wh.md)。

- 问题：`舒适.json`（Lottie 5.10.1，60 帧内嵌 base64 webp 图片序列）在 lottie-web 中看似黑屏，DOM 里有 `<image>` 但不可见
- 根因：根图层缺 `w`、`h`，SVG 渲染器拼出 `M0,0 Lundefined,0 ...` 的 `clipPath`，真实数据是 1312×368
- 解决：`normalizeLottie` 在加载前为缺宽高的根图层与预合成资产补根画布尺寸；只改内存副本，不动原文件
- 预防：遇到「Lottie 空白但无报错」先查 `<clipPath>` 的 `d` 是否含 `undefined`，不要先怀疑图片资源

### 问题：预加载式预览页不是用户要的播放器

**TL;DR**：从「为单个 JSON 生成内嵌数据的 HTML」改为「桌面壳 + 空状态通用拖放页」，页面不内置任何动画数据。

- 问题：第一版把 `舒适.json` 内嵌进 `data.js` 做成静态预览页，用户要的是能拖放任意 JSON 的 GUI 播放器
- 根因：把「看这个动画」当成目标，而真实需求是「播放器工具」；`file://` 下 `fetch` 读本地 JSON 被 CORS 拦截，促使当时走内嵌路线
- 解决：WinForms + WebView2 桌面壳，页面通过 `https://lottie.local/` 虚拟域名加载；拖放用 HTML5 `DataTransfer.files`，启动参数文件用 WebMessage 注入，两者共用 `addJsonText`
- 预防：工具类需求先确认是「一次性产物」还是「可复用播放器」，再定交付形态

### 问题：WebView2 收不到从资源管理器拖入的文件

**TL;DR**：WebView2 控件的 `AllowExternalDrop` 默认不允许外部拖放，必须显式设为 `true`，页面才能收到 `drop` 事件。

- 问题：页面里的拖放监听已写好，但从资源管理器拖 JSON 进窗口没有任何反应
- 根因：`CoreWebView2Controller.AllowExternalDrop` 默认关闭，外部文件拖放被宿主拦下
- 解决：`PlayerForm` 构造时设置 `_web.AllowExternalDrop = true`；页面里统一 `preventDefault` 阻止 WebView 默认导航
- 预防：验收拖放必须用真实资源管理器拖拽，或用同样的 `DragEvent` + `DataTransfer` 路径做回归

### 问题：无头 Edge 截图把可播放动画误判为空白

**TL;DR**：`--virtual-time-budget` 截图时 JS 晚绘制的 SVG `<image>` 可能尚未提交绘制，截到空白；改走 CDP 实时等待后 `Page.captureScreenshot` 才拿到真实画面。

- 问题：蒙版补全前，用 `--virtual-time-budget` / `--timeout` 截出的图都是空白，DOM 导出却显示可见图层已经是正确帧
- 根因：无头截图时机早于数据 URI 图片解码与合成提交，产生假阴性；同时它掩盖了真正原因（`clipPath` 为 `undefined`）
- 解决：用 `--remote-debugging-port` 连 CDP，`Page.navigate` 后真实等待 1.4～2.5 秒再截图，并配合 `Runtime.evaluate` 读取帧计数；成品用 `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9223` 做同样验证
- 预防：无头截图空白先对照 DOM 与运行时状态，两者矛盾时以实时 CDP 截图为准

### 问题：Windows 专用的 WinForms 壳无法覆盖 macOS

**TL;DR**：把播放页面抽成宿主无关的 `player.html`（经 `host` 适配层收发消息），新增 Electron 壳复用同一份页面，由 GitHub Actions 的 macOS 构建机产出 universal 未签名包，Windows 构建链保持不动。

- 问题：用户要求「Mac 能用的版本」；WinForms + WebView2 只能在 Windows 运行，而本机没有 macOS 环境
- 根因：原架构把消息通道写死在 `window.chrome.webview`，且构建完全依赖 .NET 桌面栈
- 解决：`player.html` 增加 `host` 适配层（Electron `desktopBridge` → WebView2 → 空实现）；新增 `electron/main.js` 与 `electron/preload.js`；`package.json` 用 electron-builder 配置 mac universal dmg/zip 与 `identity: null`；`.github/workflows/mac-build.yml` 在 macOS runner 上生成 `icon.icns` 并打包
- 预防：双宿主场景下，页面侧只依赖协议不依赖宿主 API；打包配置与图标转换放在 CI 里，不在 Windows 本机伪造 macOS 产物

> 一坑一篇；跨项目复用的内容在项目收尾时提炼到 knowledge-base 用户库。