---
id: docs.generated.backlinks
title: 反向链接
summary: 从 related 与 pitfall 的 applies_to 自动派生的反向链接；勿手改。
type: reference
kind: index
status: active
owner: "@platform"
source_type: doc
source: schema/taxonomy.json
last_reviewed: 2026-11-11
related: []
---

# 反向链接

> 生成文件，勿手改。方向性关系只存一侧，本页是派生结果；对称关系按规范边去重。
> `applies_to` 是 pitfall 的专用字段，可指向页面 id 或技能 name；技能没有页面可链，故只出现在目标列。

| 目标 id / 技能 | 来源 id | 关系 | 来源页面 |
|---|---|---|---|
| `docs.desktop-shell` | [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md) | applies-to（反向：has-pitfall；来自 applies_to 字段） | `docs/pitfalls/webview2-external-drop.md` |
| `docs.desktop-shell` | [WebView2 不设 AllowExternalDrop 就收不到外部拖入文件](../pitfalls/webview2-external-drop.md) | see-also | `docs/pitfalls/webview2-external-drop.md` |
| `docs.rendering` | [桌面壳与消息通道：WebView2 与 Electron 双宿主约定](../desktop-shell.md) | see-also | `docs/desktop-shell.md` |
| `docs.rendering` | [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md) | applies-to（反向：has-pitfall；来自 applies_to 字段） | `docs/pitfalls/lottie-missing-wh.md` |
| `docs.rendering` | [Lottie 缺 w/h 会让 lottie-web 画成空白且不报错](../pitfalls/lottie-missing-wh.md) | see-also | `docs/pitfalls/lottie-missing-wh.md` |
