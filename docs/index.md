---
id: docs.index
title: 文档索引
summary: "lottie-player 的人工导航；生成索引见 _generated/index.md。"
type: reference
kind: index
status: active
owner: "@simiely"
topics: [governance]
source_type: doc
source: README.md
last_reviewed: 2026-12-18
related: []
---
# 文档索引

本页只做人工导航；完整页面索引由生成器产出，见 [生成索引](_generated/index.md) 与 [踩坑索引](_generated/pitfalls.md)。

## 开始

- [README](../README.md) — 项目简介、安装、快速开始与界面截图
- [AGENTS](../AGENTS.md) — AI / 维护者入口：技术栈、关键坑、命令
- [DEVELOPMENT](../DEVELOPMENT.md) — 架构说明与关键问题记录
- [使用说明](usage.md) — 校验命令、新页清单、报错处理

## 架构与规则

- [渲染与数据修正](rendering.md) — Lottie 加载前校验、宽高补全与渲染器配置
- [桌面壳与消息通道](desktop-shell.md) — WebView2 与 Electron 双宿主职责、虚拟域名、消息协议

## 坑位

- [Lottie 缺 w/h 会让 lottie-web 画成空白](pitfalls/lottie-missing-wh.md) — 预合成裁剪路径为 `undefined` 的排查与修正
- [WebView2 不设 AllowExternalDrop 收不到拖入文件](pitfalls/webview2-external-drop.md) — 外部拖放失效的定位与修复

## 边界

不要在这里复制完整页面清单；生成索引与反链由 `tools/repo-kit/generate.py` 产出。