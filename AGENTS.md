# AGENTS.md · lottie-player 项目规则

> 📌 **文档基线**：2026-12-18（`b6f0d4d`）—— 新增 macOS Electron 壳、mac-build 打包工作流与 --publish never 修正（v1.1.0）
> **更新文档/代码后，请更新此行**（日期 + 新 commit hash），并在 CHANGELOG 追加版本

本仓库是 lottie-player：Windows 与 macOS 桌面版 Lottie 播放器。回答相关问题前先读这份，再读 [docs/index.md](docs/index.md)。

## 技术栈

- 目标平台：Windows 10 / 11 x64；.NET 8（`net8.0-windows`），WinForms；.NET SDK 8.0.424 构建通过
- WebView2：`Microsoft.Web.WebView2` 1.0.4402.50，运行依赖 Edge WebView2 Runtime 158.x
- macOS 壳：Electron 45.8.1 + electron-builder 26.18.0（`electron/main.js`、`electron/preload.js`、根 `package.json`），Node 22 构建
- 播放页面：原生 HTML / CSS / JS，无构建步骤；lottie-web 5.12.2（`src/LottiePlayer/wwwroot/lottie.min.js`），Windows 与 macOS 共用
- 图标：`src/LottiePlayer/icon/LottiePlayer.ico`（Windows 嵌入 exe）与 `icon_1024.png`（macOS 由 CI 转 icns）

## 关键坑（3~5 条，越具体越好）

- **Lottie JSON 缺根图层/预合成的 `w`、`h` 会整幅空白**：lottie-web 的 SVG 渲染器用这两个值生成预合成裁剪路径，缺失时得到 `Lundefined` 路径，画面被裁光且无报错。播放前在内存里按根画布尺寸补全（`player.html` 的 `normalizeLottie`），不要改用户原文件。
- **页面与宿主的三处约定别破坏**：`player.html` 只经 `host` 适配层发消息（Electron 的 `window.desktopBridge` 或 WebView2 的 `chrome.webview`），不要写死 `chrome.webview`，新增消息类型要两边壳同步；Windows 端 `PlayerForm` 必须设 `AllowExternalDrop = true` 才收得到资源管理器拖入，且页面必须走 `https://lottie.local/` 虚拟域名（`file://` 下 `fetch` 会被拦）。
- **单文件发布的两个坑**：框架依赖发布不能开 `EnableCompressionInSingleFile`（报 NETSDK1176）；必须带 `-p:IncludeNativeLibrariesForSelfExtract=true`，否则缺 WebView2Loader。发布产物必须与 `wwwroot/` 同目录分发。
- **无头 Edge 截图有假阴性**：`--virtual-time-budget` 对 JS 晚绘制的 SVG `<image>` 可能截到空白，DOM 却是对的。验证渲染要用 CDP 实时等待后 `Page.captureScreenshot`，别只凭无头截图判「画不出来」。
- **macOS 包只能在 macOS 上打且必然未签名**：Windows 本机无法产出 `.app`/dmg，靠 `.github/workflows/mac-build.yml` 的 macOS 构建机；`CSC_IDENTITY_AUTO_DISCOVERY=false` 产出未签名包，用户首次打开需右键「打开」或 `xattr -cr`。`icon.icns` 由 CI 用 `sips` + `iconutil` 从 `icon_1024.png` 现场生成，不提交产物。

## 约定

- 中文文档；标题与文件名一致，不带空格
- 改真源（`src/LottiePlayer/**`、`electron/**`、`schema/**`）时，**同一个 PR** 带上所有引用它的文档
- 同一命令、清单、报错表只允许一个权威位置；别处链接，不复制
- 未验证的内容不写进正文；确需提及就标「暂未验证」
- `AGENTS.md`、`llms.txt`、`docs/_generated/` 由 `schema/agents.template.md` 或生成器产出，不要手改
- 提交前不要包含 `bin/`、`obj/`、`publish/`；图标或前端资源变更后同步更新 CHANGELOG

## 常用命令

```bash
# 构建 / 发布（Windows）
dotnet build src/LottiePlayer/LottiePlayer.csproj -c Release
dotnet publish src/LottiePlayer/LottiePlayer.csproj -c Release -r win-x64 --self-contained false -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:DebugType=none -o publish

# 构建 / 调试（macOS 壳，需 macOS 或由 mac-build 工作流构建）
npm install
npm run dist:mac
npm start

# 文档校验（首次先：python -m pip install -r requirements.txt）
python tools/repo-kit/check_repo.py --root .
python tools/repo-kit/generate.py --root . --check
pwsh tools/update-repo-kit.ps1 -Check
```

## 当前规模

- 页面：6（critical=0）
- 按 type：explanation=4, how-to=1, reference=1
- 词表版本：2.10.0

## 边界

机器只保结构、链接、真源与新鲜度；语义正确性靠人审。不要把本文件写成第二本规范。