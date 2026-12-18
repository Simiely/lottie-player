---
id: docs.desktop-shell
title: 桌面壳与消息通道：WinForms 托管 WebView2 的约定
summary: 桌面壳如何映射本地资源、接收外部拖放、注入启动文件并响应全屏消息。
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
related: []
---
# 桌面壳与消息通道：WinForms 托管 WebView2 的约定

本页是 `desktop-shell` 的唯一定义处，真源为 `src/LottiePlayer/PlayerForm.cs` 与 `Program.cs`。这里只写跨文件约定。

## 初始化顺序

1. `Program.Main` 过滤出真实存在的命令行参数文件路径，传给窗体
2. `PlayerForm` 构造时设 `AllowExternalDrop = true`，确保资源管理器拖入的文件能触发页面 `drop` 事件
3. 窗体加载后 `InitAsync` 以 `%LOCALAPPDATA%\LottiePlayer\WebView2` 为用户数据目录创建 WebView2 环境
4. 用 `SetVirtualHostNameToFolderMapping` 把 `wwwroot` 映射到 `https://lottie.local/`，再导航到 `https://lottie.local/player.html`
5. `NavigationStarting` 取消一切非 `https://lottie.local/` 的导航；`NewWindowRequested` 一律拦截

## 消息协议

C# 与页面之间只有四条消息，均为 JSON 对象，`type` 字段区分：

| 方向 | `type` | 含义 |
|---|---|---|
| C# → 页面 | `loadFile` | 附带 `name` 与 `text`，对应命令行传入的 JSON 文件内容 |
| 页面 → C# | `toggleFullScreen` | 在无边框最大化与普通可调窗口之间切换 |
| 页面 → C# | `exitFullScreen` | 恢复普通可调窗口 |
| 页面 → C# | `minimize` | 最小化窗口（预留，页面暂未使用） |

`SendStartupFilesAsync` 在每次导航完成后读取命令行文件并逐条发送；单文件超过 80MB 跳过。页面侧在 `message` 监听里走 `addJsonText`，与拖放入口保持同一套校验。

## 前端资源约束

- 页面禁用了开发者工具、默认右键菜单、缩放与状态栏
- 窗体设置深色沉浸式标题栏，`wwwroot` 缺失时直接报错退出，不进行静默降级
- 发布物必须同时携带 exe 与 `wwwroot/`；单文件发布参数见 [AGENTS.md](../AGENTS.md#常用命令)

## 边界

- 不负责解析 Lottie 数据，渲染与修正规则见 [渲染与数据修正](rendering.md)
- 拖放失效排查见 [坑位页](pitfalls/webview2-external-drop.md)