---
id: docs.pitfalls.webview2-external-drop
title: WebView2 不设 AllowExternalDrop 就收不到外部拖入文件
summary: 页面拖放逻辑齐全，但从资源管理器拖文件进窗口没有任何反应，根因是宿主未允许外部拖放。
type: explanation
kind: pitfall
status: resolved
owner: "@simiely"
tier: normal
topics: [development]
confidence: high
source_type: code
source: src/LottiePlayer/PlayerForm.cs
last_reviewed: 2026-12-18
symptom: HTML5 拖放监听已写好且模拟 DragEvent 能触发，但从资源管理器真实拖入文件时页面完全收不到 dragenter 或 drop
cause: WebView2 控件的外部拖放默认关闭，CoreWebView2Controller 会拦截来自资源管理器的 OLE 拖放，页面收不到 DataTransfer.files
detect: 构造窗体的位置检查 AllowExternalDrop 是否为 true；或对比真实拖放与页面内模拟 DragEvent 的结果差异
avoid: 托管 WebView2 时在构造阶段显式设置控件的 AllowExternalDrop 为 true，并在页面统一 preventDefault 阻止默认导航
recover: 打开 AllowExternalDrop 后重启程序，从资源管理器拖入 JSON 应出现文件并开始播放
applies_to: ["docs.desktop-shell"]
severity: medium
related: ["docs.desktop-shell:see-also"]
---
# WebView2 不设 AllowExternalDrop 就收不到外部拖入文件

## 现象

播放页面的 `drop` 监听逻辑完整，在页面内用 `DragEvent` + `DataTransfer` 模拟拖放时可以正常入列表；但用鼠标从资源管理器真实拖入 `.json` 时窗口毫无反应。

## 根因

WebView2 控件的外部拖放能力由宿主的 `AllowExternalDrop` 控制，默认关闭；关闭时外部 OLE 拖放不会转成页面 DOM 拖放事件。

## 解决

`PlayerForm` 构造阶段设置 `_web.AllowExternalDrop = true`。页面侧继续在 `dragenter` / `dragover` / `drop` 上统一 `preventDefault`，避免 WebView2 把拖入文件当成导航。

## 怎么验证

1. 启动空状态程序，从资源管理器拖入一个 Lottie JSON
2. 应触发拖入高亮遮罩、随后出现左侧列表并开始播放
3. 同时拖入多个文件，应全部进入列表且默认选中第一个

## 预防

- 验收拖放必须用真实拖拽走一遍，不要只靠页面内模拟事件
- 页面内模拟事件用 `DragEvent` 加 `DataTransfer` 构造 `File`，可用来回归 `addFiles` 之后的逻辑