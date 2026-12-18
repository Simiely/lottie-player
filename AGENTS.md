# AGENTS.md · lottie-player 项目规则

> 📌 **文档基线**：2026-12-18（`e2353cd`）—— 移除 macOS/Electron 支持，回归纯 Windows 版（v1.0.0）
> **更新文档/代码后，请更新此行**（日期 + 新 commit hash），并在 CHANGELOG 追加版本

本仓库是 lottie-player：Windows 桌面版 Lottie 播放器。回答相关问题前先读这份，再读 [docs/index.md](docs/index.md)。

## 技术栈

- 目标平台：Windows 10 / 11 x64；.NET 8（`net8.0-windows`），WinForms；.NET SDK 8.0.424 构建通过
- WebView2：`Microsoft.Web.WebView2` 1.0.4402.50，运行依赖 Edge WebView2 Runtime 158.x
- 播放页面：原生 HTML / CSS / JS，无构建步骤；lottie-web 5.12.2（`src/LottiePlayer/wwwroot/lottie.min.js`）
- 图标：`src/LottiePlayer/icon/LottiePlayer.ico`（16～256 多尺寸，csproj `ApplicationIcon` 嵌入 exe）

## 关键坑（3~5 条，越具体越好）

- **Lottie JSON 缺根图层/预合成的 `w`、`h` 会整幅空白**：lottie-web 的 SVG 渲染器用这两个值生成预合成裁剪路径，缺失时得到 `Lundefined` 路径，画面被裁光且无报错。播放前在内存里按根画布尺寸补全（`player.html` 的 `normalizeLottie`），不要改用户原文件。
- **WebView2 默认不收资源管理器拖入的文件**：`PlayerForm` 必须设 `AllowExternalDrop = true`，否则页面收不到 `dragenter` / `drop`，拖放功能静默失效。
- **页面必须走虚拟域名而不是 `file://`**：`SetVirtualHostNameToFolderMapping("lottie.local", wwwroot, Allow)` 后访问 `https://lottie.local/player.html`；`file://` 下 `fetch` 读 JSON 会被拦。`NavigationStarting` 只放行该前缀，防止拖放误触导航。
- **单文件发布的两个坑**：框架依赖发布不能开 `EnableCompressionInSingleFile`（报 NETSDK1176）；必须带 `-p:IncludeNativeLibrariesForSelfExtract=true`，否则缺 WebView2Loader。发布产物必须与 `wwwroot/` 同目录分发。
- **无头 Edge 截图有假阴性**：`--virtual-time-budget` 对 JS 晚绘制的 SVG `<image>` 可能截到空白，DOM 却是对的。验证渲染要用 CDP 实时等待后 `Page.captureScreenshot`，别只凭无头截图判「画不出来」。

## 约定

- 中文文档；标题与文件名一致，不带空格
- 改真源（`src/LottiePlayer/**`、`schema/**`）时，**同一个 PR** 带上所有引用它的文档
- 同一命令、清单、报错表只允许一个权威位置；别处链接，不复制
- 未验证的内容不写进正文；确需提及就标「暂未验证」
- `AGENTS.md`、`llms.txt`、`docs/_generated/` 由 `schema/agents.template.md` 或生成器产出，不要手改
- 提交前不要包含 `bin/`、`obj/`、`publish/`；图标或前端资源变更后同步更新 CHANGELOG

## 常用命令

```bash
# 构建 / 发布
dotnet build src/LottiePlayer/LottiePlayer.csproj -c Release
dotnet publish src/LottiePlayer/LottiePlayer.csproj -c Release -r win-x64 --self-contained false -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:DebugType=none -o publish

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