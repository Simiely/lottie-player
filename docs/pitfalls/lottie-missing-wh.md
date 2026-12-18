---
id: docs.pitfalls.lottie-missing-wh
title: Lottie 缺 w/h 会让 lottie-web 画成空白且不报错
summary: 根图层或预合成资产缺 w/h 时，lottie-web 生成含 undefined 的裁剪路径，整幅画面被裁光。
type: explanation
kind: pitfall
status: resolved
owner: "@simiely"
tier: normal
topics: [development]
confidence: high
source_type: code
source: src/LottiePlayer/wwwroot/player.html
last_reviewed: 2026-12-18
symptom: 动画在 lottie-web 中显示为空白或黑屏，无报错、无控制台错误，DOM 里已有 image 元素
cause: 根图层（ty=0）或预合成资产缺少 w、h 字段，SVG 渲染器生成 d 含 undefined 的 clipPath，把整幅画面裁掉
detect: 导出 DOM 搜索 clipPath 的 d 是否出现 Lundefined 或 undefined；或用 Runtime.evaluate 检查当前可见帧图层与裁剪路径
avoid: 加载前检查根图层与预合成资产的数值宽高，缺失时按根画布尺寸补全；导出侧补齐 w/h 再交付
recover: 在播放前用内存补全修正数据后重新加载，不改原文件；独立预览时确认裁剪路径已是有效矩形
applies_to: ["docs.rendering"]
severity: high
related: ["docs.rendering:see-also"]
---
# Lottie 缺 w/h 会让 lottie-web 画成空白且不报错

## 现象

播放一份 Lottie JSON 时舞台完全空白，没有报错；检查 DOM 能看到 `<image>` 已经挂上、`display: block` 的图层也是正确帧，但画面不可见。

## 根因

真源里的 `舒适.json` 根图层（`ty: 0`，预合成引用）缺 `w` / `h`，预合成资产 `sequence_0` 也缺宽高。lottie-web 的 SVG 渲染器用图层的 `w` / `h` 拼预合成裁剪路径：

```text
M0,0 Lundefined,0 Lundefined,undefined L0,undefinedz
```

路径无效，整幅动画被裁空。

## 解决

在 `player.html` 的 `normalizeLottie` 中，加载前对根图层与含 `layers` 的资产按根画布补全数值 `w` / `h`，只改内存副本，原文件保持原样。修正后第 30 帧可正常绘制。

## 怎么验证

1. 载入 `舒适.json`，确认信息栏显示 `1312×368 · 30fps · 60 帧`
2. 用 CDP 或 DOM 导出确认不再出现 `Lundefined`
3. 拖动进度条到 20～45 帧，应看到白色细光线轨迹（浅色背景下几乎不可见属正常）

## 预防

- 拿到新导出的 Lottie JSON，先检查根图层与预合成资产是否带数值 `w` / `h`
- 修数据只在播放层做兼容，不替用户改写源文件
- 同类问题不要先怀疑图片资源或 CORS，先查裁剪路径