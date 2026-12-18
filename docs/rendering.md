---
id: docs.rendering
title: 渲染与数据修正：Lottie 加载前的内存规范化
summary: 播放页面如何校验、补全 Lottie JSON 的宽高字段，并用 lottie-web 的 SVG 渲染器播放。
type: explanation
kind: note
status: active
owner: "@simiely"
tier: normal
topics: [development]
defines: rendering-normalization
source_type: code
source: src/LottiePlayer/wwwroot/player.html
last_reviewed: 2026-12-18
related: []
---
# 渲染与数据修正：Lottie 加载前的内存规范化

本页是 `rendering-normalization` 的唯一定义处，真源为 `src/LottiePlayer/wwwroot/player.html`。页面不逐行复述代码，只写维护时需要知道的契约。

## 校验与规范化

- `addJsonText` 是拖放、文件对话框、命令行启动三条入口的共同终点：`JSON.parse` 失败或 `isLottie` 判定缺 `layers` 时只弹提示、不入列表
- `normalizeLottie` 在数据进入列表前执行：根画布 `w` / `h` 必须是数值，否则原样返回
  - 预合成资产（含 `layers` 的 object）缺 `w` 或 `h` → 补根画布宽高
  - 根图层 `ty === 0` 缺 `w` 或 `h` → 补根画布宽高
- 补全只作用于解析后的内存对象，**不写回、不改动用户原始 JSON 文件**
- 修正后的对象存进 `items` 列表，帧数按 `op - ip` 取整，时长按 `fr` 计算；`selectItem` 切换时销毁旧实例并重新 `lottie.loadAnimation`

## 渲染器配置

- 渲染器固定为 `svg`，`preserveAspectRatio: xMidYMid meet`，`progressiveLoad: false`，`hideOnTransparent: false`
- 帧号换算以 `animationData.ip` 为偏移：进度条的第 0 帧对应 `ip`，逐帧操作走 `goToAndStop`
- 播放速度、循环开关直接改动画实例属性，切换文件时沿用当前控制条状态

## 宿主适配

页面不直接调用桌面壳 API：入口处 `host` 适配层优先取 `window.desktopBridge`（Electron preload 注入），其次取 `window.chrome.webview`（WebView2），两者都没有时退化为空操作。全屏快捷键在 Windows 为 `F11`，macOS 为 `⌃⌘F`；`Esc` 始终发送 `exitFullScreen`。宿主消息 `loadFile` 与拖放共用 `addJsonText` 入口。宿主细节见 [桌面壳与消息通道](desktop-shell.md)。

## 边界

- 只修正宽高缺失这一种非标准导出；其余字段异常仍交给 lottie-web 报错（表现为 `data_failed` 提示）
- `lottie.min.js` 是 lottie-web 5.12.2 的发行文件，升级时整文件替换，并在 CHANGELOG 记录版本
- 已知空白排查路径见 [坑位页](pitfalls/lottie-missing-wh.md)