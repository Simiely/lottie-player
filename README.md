# lottie-player

Lottie 动画本地播放器：Windows 桌面 GUI，把 Lottie `.json` 拖进窗口就能播放，支持多文件列表、逐帧查看与背景切换。基于 WinForms + WebView2，内置 lottie-web 5.12.2，完全离线可用。

![播放器界面](docs/assets/screenshot.png)

## 特性

- **拖放即播**：启动后是空的拖放区，拖入一个或多个 Lottie `.json` 即开始播放；也可点按钮选择文件
- **多文件列表**：左侧列表点击切换、单项移除、一键清空；非 Lottie 文件会被拒绝并提示
- **播放控制**：播放/暂停、重播、循环、0.25×～4× 速度、60 帧进度条逐帧拖动
- **背景切换**：透明（棋盘格）/ 深色 / 浅色，方便检查带透明通道的动画
- **快捷键**：`F11` 全屏、`Esc` 退出全屏、空格播放/暂停、`←` `→` 逐帧
- **命令行打开**：`LottiePlayer.exe "动画.json"` 可直接载入文件，也可把 JSON 拖到 exe 图标上
- **兼容修正**：对缺少根图层/预合成宽高字段的 Lottie JSON 自动在内存中补全，不改动原文件

## 环境要求

- Windows 10 / 11 x64
- .NET 8 桌面运行时（`Microsoft.WindowsDesktop.App 8.x`）
- Microsoft Edge WebView2 Runtime（Windows 11 通常已自带）
- 从源码构建需要 .NET SDK 8.0 或更高

## 运行

把 `LottiePlayer.exe` 与同目录的 `wwwroot/` 一起分发，双击 exe 即可（`wwwroot/` 内含播放页面与 lottie 库，缺少会提示并退出）。

## 从源码构建

```powershell
# 直接构建
dotnet build src/LottiePlayer/LottiePlayer.csproj -c Release

# 发布为单文件 exe（框架依赖，需目标机器已装 .NET 8 桌面运行时）
dotnet publish src/LottiePlayer/LottiePlayer.csproj -c Release -r win-x64 `
  --self-contained false -p:PublishSingleFile=true `
  -p:IncludeNativeLibrariesForSelfExtract=true -p:DebugType=none -o publish
```

发布后在 `publish/` 得到 `LottiePlayer.exe` 与 `wwwroot/`，两者放同一目录即可运行。

## 使用说明

1. 双击 `LottiePlayer.exe` 打开窗口，看到“把 Lottie JSON 拖到这里”
2. 从资源管理器把一个或多个 `.json` 拖进窗口（或点“打开 JSON…”）
3. 左侧列表切换不同动画；底部控制条调节播放与背景；点击舞台可快速暂停/继续

如果动画是白色半透明元素（如车机氛围光），在“浅色”背景下几乎不可见，请用“透明”或“深色”背景查看。

## 仓库结构

```text
lottie-player/
├── src/LottiePlayer/          # 桌面壳（C# WinForms + WebView2）与播放页面资源
│   ├── Program.cs             # 入口，解析命令行传入的 JSON 文件
│   ├── PlayerForm.cs          # WebView2 宿主：虚拟域名映射、启动文件注入、全屏消息
│   ├── icon/LottiePlayer.ico  # 应用图标（通过 csproj 嵌入 exe）
│   └── wwwroot/               # player.html + lottie.min.js
├── docs/                      # 维护文档（架构说明、渲染规则、坑位）与生成索引
├── schema/                    # taxonomy、frontmatter schema、真源映射、kit 版本锁
├── tools/repo-kit/            # 文档校验与生成工具
├── README.md                  # 本文件
├── AGENTS.md                  # AI / 维护者入口
├── DEVELOPMENT.md             # 架构说明与关键问题记录
└── CHANGELOG.md               # 版本历史
```

## 文档

- [AGENTS.md](AGENTS.md) — AI / 维护者入口：技术栈、关键坑、约定、命令
- [DEVELOPMENT.md](DEVELOPMENT.md) — 架构说明与问题记录
- [docs/index.md](docs/index.md) — 维护文档导航
- [docs/usage.md](docs/usage.md) — 仓库校验命令、新页清单、报错处理
- [CHANGELOG.md](CHANGELOG.md) — 版本历史

## 文档校验

```bash
python -m pip install -r requirements.txt
python tools/repo-kit/check_repo.py --root .
python tools/repo-kit/generate.py --root . --check
pwsh tools/update-repo-kit.ps1 -Check
```

## 边界

- 只做播放与查看，不做 Lottie 编辑、导出或在线托管
- 仅支持 Windows 桌面；动画格式以 lottie-web 5.12.2 能解析的 Lottie JSON 为准
- 机器校验只保结构、链接、真源与新鲜度；语义正确性靠人审