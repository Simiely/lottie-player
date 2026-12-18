# CHANGELOG

## v1.1.0 — 2026-12-18

### 新增

- macOS 桌面版（Electron 45 壳）：复用 `src/LottiePlayer/wwwroot/player.html`，支持拖放 JSON、启动文件注入、访达「打开方式」、单实例与原生全屏
- `package.json` 打包配置：electron-builder 产出 universal dmg/zip（`identity: null`，未签名）
- GitHub Actions 工作流 `.github/workflows/mac-build.yml`：在 macOS 构建机生成 `icon.icns` 并出包，支持手动触发与 `v*` 标签触发；标签构建自动把 dmg/zip 发布到对应 GitHub Release（Actions artifact 配额不足时的稳妥通道）
- 应用图标源图 `src/LottiePlayer/icon/icon_1024.png`，供 macOS 转换 icns

### 变更

- `player.html` 增加 `host` 适配层：优先 Electron `window.desktopBridge`，其次 WebView2，纯浏览器打开时为空操作
- macOS 快捷键提示：`⌃⌘F` 全屏，其余（空格、Esc、← →）与 Windows 一致
- `dist:mac` / `dist:win` 显式加 `--publish never`：标签构建时 electron-builder 不再尝试隐式发布到 GitHub Release

### 文档

- 更新 `README.md`、`DEVELOPMENT.md`、`docs/desktop-shell.md`、`docs/rendering.md` 与 `schema/agents.template.md`
- `schema/sources.json` 增加 Electron 壳的真源映射；CI 触发路径纳入 `electron/**` 与 `package.json`

## v1.0.0 — 2026-12-18

### 新增

- Windows 桌面播放器 `LottiePlayer`：WinForms + WebView2 宿主，内置 lottie-web 5.12.2，离线播放 Lottie JSON
- 空状态拖放区与文件对话框，支持一次拖入/选择多个 `.json`，左侧列表切换、移除、清空
- 播放控制：播放/暂停、重播、循环、0.25×～4× 速度、逐帧进度条；透明（棋盘格）/ 深色 / 浅色背景
- 快捷键：F11 全屏、Esc 退出全屏、空格播放/暂停、← → 逐帧；命令行传文件路径直接打开
- 应用图标（16～256 多尺寸 ico，嵌入 exe 与快捷方式）
- 对缺根图层/预合成宽高的 Lottie JSON 做内存补全，修复「加载后空白」问题

### 文档

- 按 knowledge-base 单项目规范 v3.0.0（monorepo profile，repo-kit 2.10.0）补齐四件套与机器层：`README.md`、`AGENTS.md`、`DEVELOPMENT.md`、`CHANGELOG.md`
- 新增维护文档：`docs/rendering.md`、`docs/desktop-shell.md`
- 新增坑位页：`docs/pitfalls/lottie-missing-wh.md`、`docs/pitfalls/webview2-external-drop.md`
- 建立真源映射 `schema/sources.json`，CI 纳入源码路径触发

## v0.1.0 — 2026-12-18

### 新增

- 从 knowledge-base 新项目模板（`monorepo` profile，repo-kit `2.10.0`）初始化。