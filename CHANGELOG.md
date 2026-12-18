# CHANGELOG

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