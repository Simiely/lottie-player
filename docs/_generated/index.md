---
id: docs.generated.index
title: 生成索引
summary: 从 frontmatter 自动生成的导航；勿手改。
type: reference
kind: index
status: active
owner: "@platform"
source_type: doc
source: schema/taxonomy.json
last_reviewed: 2026-11-11
related: []
---

# 生成索引

> 生成文件，勿手改。运行 `python tools/repo-kit/generate.py --root . --write` 重建。

## 按 type

### how-to

| 页面 | kind | status | owner | tier | source |
|---|---|---|---|---|---|
| [使用说明](../usage.md) | standard | active | @simiely | normal | `tools/repo-kit/check_repo.py` |

### reference

| 页面 | kind | status | owner | tier | source |
|---|---|---|---|---|---|
| [文档索引](../index.md) | index | active | @simiely | normal | `README.md` |

### explanation

| 页面 | kind | status | owner | tier | source |
|---|---|---|---|---|---|
| [桌面壳与消息通道：WebView2 与 Electron 双宿主约定](../desktop-shell.md) | note | active | @simiely | normal | `src/LottiePlayer/PlayerForm.cs` |
| [渲染与数据修正：Lottie 加载前的内存规范化](../rendering.md) | note | active | @simiely | normal | `src/LottiePlayer/wwwroot/player.html` |

## Pitfalls

| 坑 | severity | 症状 | applies_to | status |
|---|---|---|---|---|
| [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md) | high | 动画在 lottie-web 中显示为空白或黑屏，无报错、无控制台错误，DOM 里已有 image 元素 | `docs.rendering` | resolved |
| [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md) | medium | HTML5 拖放监听已写好且模拟 DragEvent 能触发，但从资源管理器真实拖入文件时页面完全收不到 dragenter 或 drop | `docs.desktop-shell` | resolved |

## 全部页面

| id | 标题 | type | kind | status |
|---|---|---|---|---|
| `docs.desktop-shell` | [桌面壳与消息通道：WebView2 与 Electron 双宿主约定](../desktop-shell.md) | explanation | note | active |
| `docs.index` | [文档索引](../index.md) | reference | index | active |
| `docs.pitfalls.lottie-missing-wh` | [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md) | explanation | pitfall | resolved |
| `docs.pitfalls.webview2-external-drop` | [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md) | explanation | pitfall | resolved |
| `docs.rendering` | [渲染与数据修正：Lottie 加载前的内存规范化](../rendering.md) | explanation | note | active |
| `docs.usage` | [使用说明](../usage.md) | how-to | standard | active |
