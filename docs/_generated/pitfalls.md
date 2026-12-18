---
id: docs.generated.pitfalls
title: 踩坑索引
summary: 从 kind=pitfall 页面自动生成的失败模式索引；勿手改。
type: reference
kind: index
status: active
owner: "@platform"
source_type: doc
source: schema/taxonomy.json
last_reviewed: 2026-11-11
related: []
---

# 踩坑索引

> 生成文件，勿手改。运行 `python tools/repo-kit/generate.py --root . --write` 重建。
> 每个坑的权威内容在它自己的页面；本页只做导航。

## 未解决（0）

（无）

## 已解决（2）

| 严重度 | 坑 | 症状 | scope |
|---|---|---|---|
| high | [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md) | 动画在 lottie-web 中显示为空白或黑屏，无报错、无控制台错误，DOM 里已有 image 元素 | `general` |
| medium | [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md) | HTML5 拖放监听已写好且模拟 DragEvent 能触发，但从资源管理器真实拖入文件时页面完全收不到 dragenter 或 drop | `general` |

## 按适用范围

### `docs.desktop-shell`

- [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md)（medium）

### `docs.rendering`

- [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md)（high）


## 按 scope

### `general`（2）

- [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md)（high）
- [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md)（medium）
