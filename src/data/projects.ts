import type { LocalizedText } from "@/context/LocaleContext";

export type ProjectCategory = "software" | "plugin" | "research";

export interface ProjectGalleryItem {
  src: string;
  title: LocalizedText;
  caption: LocalizedText;
}

export interface ProjectExtraLink {
  label: LocalizedText;
  url: string;
  kind?: "download" | "repo" | "external";
}

export interface ProjectItem {
  slug: string;
  category: ProjectCategory;
  eyebrow: LocalizedText;
  title: string;
  subtitle: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  period: string;
  version?: string;
  featured?: boolean;
  techStack: string[];
  coverImage: string;
  iconImage?: string;
  primaryCtaLabel: LocalizedText;
  primaryUrl: string;
  primaryIsDownload?: boolean;
  cardPrimaryUrl?: string;
  cardPrimaryLabel?: LocalizedText;
  bilibiliUrl?: string;
  agensiUrl?: string;
  coAuthor?: {
    label: LocalizedText;
    url: string;
  };
  extraLinks?: ProjectExtraLink[];
  githubUrl: string;
  highlights: {
    title: LocalizedText;
    desc: LocalizedText;
  }[];
  architecture: LocalizedText[];
  metrics: {
    label: LocalizedText;
    value: string | LocalizedText;
  }[];
  gallery: ProjectGalleryItem[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "floe",
    category: "software",
    eyebrow: {
      en: "OPEN SOURCE SOFTWARE · QUANT WORKBENCH",
      zh: "开源软件 · AI 量化工作台",
    },
    title: "Floe",
    subtitle: {
      en: "Cross-platform A-share screener & multi-dimensional AI decision workbench",
      zh: "跨平台 A 股量化选股与多维 AI 决策工作台",
    },
    summary: {
      en: "Aggregates Tushare, akshare, Eastmoney, and Sina data with TA-Lib indicators, 15m intraday signals, dual-mode Cloud/Ollama AI analysis, FIFO portfolio planning, and one-click in-app auto-updates.",
      zh: "聚合 Tushare / akshare / 东财 / 新浪多源数据，集成 TA-Lib 指标、15m 盘中抢跑备选与趋势回测，支持云端/Ollama 双模五维研判、FIFO 持仓计划与跨平台应用内自动热更新。",
    },
    overview: {
      en: "Floe turns fragmented market research—daily 5,000+ stock screening, 15m intraday momentum tracking, adjusted K-line inspection (with suspended zero-value candle filtering), fundamentals, capital flows, and research reports—into one disciplined three-step desktop workflow: Market Screener → Watchlist Pool → Strategy Backtest & Monitoring. As of v2.4.0, it ships cross-platform in-app hot updates with dual-mirror SHA256 verification, AST-safe config parsing, offline XSS sanitization, and 398 regression unit tests.",
      zh: "Floe 将全市场 5000+ 标的日线扫描、15m 盘中细粒度行情、前复权图表（含停牌零值伪 K 线过滤与本地历史自愈）、财报质量、主力资金与研报分析收敛为「市场选股 → 关注股票池 → 策略回测与监控」三步桌面闭环。截至 v2.4.0，已补齐跨平台应用内一键热更新（双镜像 SHA256 与原生架构头校验）、全链路 AST 安全配置解析、离线 DOMPurify 级 XSS 净化与 398 项回归单元测试。",
    },
    period: "2026",
    version: "v2.4.0",
    featured: true,
    techStack: ["Python", "Desktop App", "TA-Lib", "Tushare / akshare", "DeepSeek / Ollama", "Homebrew"],
    coverImage: "/images/projects/floe/cover.webp",
    iconImage: "/images/projects/floe/icon.png",
    primaryCtaLabel: { en: "Visit website", zh: "访问官网" },
    primaryUrl: "https://myfloeapp.com",
    bilibiliUrl: "https://www.bilibili.com/video/BV1rDkpzRENb/",
    githubUrl: "https://github.com/Leo-luxy/Floe",
    metrics: [
      { label: { en: "Release", zh: "当前版本" }, value: "v2.4.0" },
      { label: { en: "Data Capabilities", zh: "统一数据能力" }, value: "35 Routes" },
      { label: { en: "AI Inference", zh: "大模型支持" }, value: "Cloud API+Ollama" },
      {
        label: { en: "Compatible OS", zh: "兼容版本" },
        value: { en: "Windows / macOS / Linux", zh: "Windows、macOS、Linux" },
      },
    ],
    highlights: [
      {
        title: { en: "Three-Step Loop & 15m Intraday Rail", zh: "三步闭环与 15m 盘中蓄势轨" },
        desc: {
          en: "Freeze single-trading-day screening snapshots, track 15m intraday pre-breakout candidates, filter suspended zero-value candles, and enforce symmetric MA exit discipline.",
          zh: "选股冻结唯一交易日快照，新增 15m 盘中抢跑备选侧轨与永久股票名称映射，自动过滤停牌零值伪 K 线并严格校验对称离场纪律。",
        },
      },
      {
        title: { en: "5D AI Cross-Verification & FIFO", zh: "五维两层研判与 FIFO 账本" },
        desc: {
          en: "Combines technicals, fundamentals, capital flow, sentiment, and sector context through two-tier conflict reasoning linked with 0.001-precision FIFO position tracking.",
          zh: "围绕技术、财务、资金、情绪与研报进行五维评估，通过两层冲突推理并联动三位小数 FIFO 实盘台账生成情景交易计划。",
        },
      },
      {
        title: { en: "In-App Hot Update & Hardened Core", zh: "跨平台热更新与全链路安全加固" },
        desc: {
          en: "v2.4.0 adds dual-mirror SHA256 and native binary header verification for macOS/Windows/Linux updates, AST-literal config parsing, and 398 unit tests.",
          zh: "v2.4.0 新增双镜像 SHA256 与 Mach-O/PE/ELF 原生架构头核验的自动热更新、AST 安全配置解析、前端 XSS 净化与 398 项回归测试。",
        },
      },
    ],
    architecture: [
      {
        en: "Data Hub routes 35 market capabilities with on-demand gating, fingerprint isolation, and local history self-healing.",
        zh: "Data Hub 聚合 35 项市场数据能力，结合按需采集门禁、快照参数指纹隔离与本地历史数据自愈。",
      },
      {
        en: "Cross-platform auto-updater auto-detects macOS .app (correcting Rosetta 2 arch), Windows .zip, Linux .AppImage, Homebrew, and npm CLI.",
        zh: "跨平台更新引擎自动识别 .app（自动纠偏 Apple Silicon 原生 arm64）、.zip、.AppImage、Homebrew 与 npm 部署模式并原子替换重启。",
      },
      {
        en: "All unsafe eval/exec calls removed in favor of AST literal parsing, RLock atomic writes, subprocess tree timeouts, and offline HTML sanitization.",
        zh: "全仓移除 eval/exec，统一改用 AST 字面量解析与 RLock 原子写盘，补齐子进程树超时清理与离线 DOMParser XSS 净化。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/floe/01-market-screener.webp",
        title: { en: "01 · Market Screener", zh: "01 · 全市场选股扫描" },
        caption: {
          en: "Full A-share daily screening with frozen trading-day snapshot isolation.",
          zh: "Tushare 全市场扫描与整批唯一交易日快照隔离视图。",
        },
      },
      {
        src: "/images/projects/floe/02-watchlist-pool.webp",
        title: { en: "02 · Watchlist Pool", zh: "02 · 核心关注股票池" },
        caption: {
          en: "Watchlist management synchronized with live backtest signal badges and one-click research.",
          zh: "实时同步回测信号徽章的自选池，支持一键跳转图表与研判。",
        },
      },
      {
        src: "/images/projects/floe/03-strategy-backtest.webp",
        title: { en: "03 · Strategy Backtest", zh: "03 · 策略回测与监控" },
        caption: {
          en: "Symmetric entry/exit evaluation with reproducible parameter fingerprints.",
          zh: "内置参数指纹校验与对称入离场纪律的趋势回测控制台。",
        },
      },
      {
        src: "/images/projects/floe/04-ai-research-hub.webp",
        title: { en: "04 · AI Research Hub", zh: "04 · 五维 AI 研判中心" },
        caption: {
          en: "Multi-dimensional LLM cross-verification and scenario trading plans.",
          zh: "五维交叉核验与双层冲突决策生成的结构化研判报告。",
        },
      },
      {
        src: "/images/projects/floe/05-trading-ledger-fifo.webp",
        title: { en: "05 · FIFO Trading Ledger", zh: "05 · FIFO 持仓记账本" },
        caption: {
          en: "Real cost-basis tracking linked directly with AI position recommendations.",
          zh: "联动 AI 交易计划的先进先出（FIFO）真实持仓与收益记录。",
        },
      },
      {
        src: "/images/projects/floe/06-dark-en-workbench.webp",
        title: { en: "06 · Dark Mode & Bilingual UI", zh: "06 · 深色模式与英文工作台" },
        caption: {
          en: "Full dark-mode desktop interface with seamless English / Chinese switching.",
          zh: "完整深色界面与中英双语切换支持。",
        },
      },
      {
        src: "/images/projects/floe/07-kline-chart.webp",
        title: { en: "07 · Interactive K-Line & Signals", zh: "07 · 回测 K 线与买卖信号" },
        caption: {
          en: "High-precision K-line overlay displaying entry, exit, and technical indicator curves.",
          zh: "高精度 K 线图叠加策略买卖点标记与技术指标曲线。",
        },
      },
    ],
  },
  {
    slug: "qore-music",
    category: "software",
    eyebrow: {
      en: "OPEN SOURCE SOFTWARE · CROSS-PLATFORM MUSIC",
      zh: "开源软件 · 液态玻璃多音源音乐客户端",
    },
    title: "Qore Music",
    subtitle: {
      en: "Liquid Glass multi-source Android native client & AMLL word-by-word lyrics desktop player",
      zh: "Liquid Glass 液态玻璃原生 Android 客户端与 AMLL 逐字歌词桌面音乐播放器",
    },
    summary: {
      en: "Co-built with rainbow across Android (Jetpack Compose + Glasmio AGSL Liquid Glass) and Windows desktop (Electron + AMLL lyrics), bundling QQ Music, NetEase Cloud Music, and custom LX/MeiloX sources.",
      zh: "与 rainbow 共同打造的跨端开源音乐播放器：Android 端基于 Jetpack Compose + Glasmio AGSL 渲染液态玻璃折射与逐字伴唱，Windows 端内置 AMLL 逐字桌面歌词；开箱预装 QQ 音乐与网易云双音源，并支持 .meisource 与洛雪自定义音源扩展。",
    },
    overview: {
      en: "Qore Music brings iOS 26 Apple Music-grade fluid visuals and lyric precision to both Android and Windows. The native Android client (v1.1.0, based on MeiloX GPLv3) renders real-time AGSL Liquid Glass refraction, spring-physics collapsible bottom bars, 30fps/60fps/unlimited native high-refresh switching, independent backing-vocal word-by-word rendering, and -0.3s lyric baseline calibration. The Windows desktop edition (v0.1.0, Electron + React) pairs QQ Music library sync and QRC 3DES decryption with an AMLL WebGL background, floating desktop lyrics, SMTC controls, and a sandboxed LX Music script engine.",
      zh: "Qore Music 将 iOS 26 Apple Music 级别的液态玻璃流体质感与逐字歌词精度带到 Android 与 Windows 双端。Android 原生端（v1.1.0，基于 MeiloX GPLv3）依托 Jetpack Compose + Glasmio AGSL 着色器实现实时液态玻璃折射、三档刷新率（30fps / 60fps / 原生高刷无限制）、独立伴唱逐字行与 -0.3s 基准时间校准，并支持 Lyricon / SuperLyricApi / ColorOS 歌词共享；Windows 桌面端（v0.1.0，Electron + React）提供 QQ/微信扫码同步、TTML+QRC 三级歌词管线、桌面悬浮歌词与 LX 洛雪自定义音源沙箱。",
    },
    period: "2026",
    version: "Android v1.1.0 · Win v0.1.0",
    featured: true,
    techStack: ["Kotlin", "Jetpack Compose", "AGSL Shader", "Electron", "TypeScript", "AMLL Lyrics"],
    coverImage: "/images/projects/qore-music/cover.webp",
    iconImage: "/images/projects/qore-music/icon.png",
    primaryCtaLabel: { en: "Download Android APK (v1.1.0)", zh: "下载 Android 版 (v1.1.0 APK)" },
    primaryUrl: "https://github.com/liupoxiao/qore-music/releases/download/v1.1.0/Qore-Music-v1.1.0-release.apk",
    primaryIsDownload: true,
    cardPrimaryUrl: "https://github.com/liupoxiao/qore-music/releases",
    cardPrimaryLabel: { en: "Download", zh: "下载软件" },
    coAuthor: {
      label: { en: "Upstream Repo (Co-author: rainbow)", zh: "主仓源码（合作者 rainbow）" },
      url: "https://github.com/liupoxiao/qore-music",
    },
    extraLinks: [
      {
        kind: "download",
        label: { en: "Download Windows Setup (v0.1.0 EXE)", zh: "下载 Windows 版 (v0.1.0 EXE)" },
        url: "https://github.com/liupoxiao/qore-music/releases/download/v0.1.0/Qore.Music.Setup.0.1.0.exe",
      },
      {
        kind: "repo",
        label: { en: "Upstream Repo (Co-author: rainbow)", zh: "主仓源码（合作者 rainbow）" },
        url: "https://github.com/liupoxiao/qore-music",
      },
    ],
    githubUrl: "https://github.com/Leo-luxy/qore-music",
    metrics: [
      { label: { en: "Latest Builds", zh: "最新发布版本" }, value: "v1.1.0 / v0.1.0" },
      { label: { en: "Visual & Lyrics", zh: "渲染与歌词引擎" }, value: "AGSL + AMLL" },
      { label: { en: "Music Sources", zh: "预装与扩展音源" }, value: "QQ / NCM / LX" },
      {
        label: { en: "Platforms", zh: "支持平台" },
        value: { en: "Android 12+ / Windows", zh: "Android 12+ · Windows" },
      },
    ],
    highlights: [
      {
        title: { en: "AGSL Liquid Glass & Native High-FPS", zh: "AGSL 实时液态玻璃与高刷调控" },
        desc: {
          en: "Android 12+ AGSL refraction, dynamic album fluid backdrops, and live 30fps / 60fps / unlimited refresh switching (90/120/144Hz) without restart.",
          zh: "Android 12+ 原生 AGSL 着色器实时渲染液态玻璃折射与物理阻尼，支持节能 30fps / 标准 60fps / 高性能原生高刷三档热切换。",
        },
      },
      {
        title: { en: "Word-by-Word Lyrics & Backing Vocals", zh: "逐字辉光、独立伴唱与基准校准" },
        desc: {
          en: "v1.1.0 refines QRC literal bracket parsing, independent backing-vocal word highlighting, -0.3s default baseline offset, and system live-lyrics bridges.",
          zh: "v1.1.0 修复 QRC 括号截断并恢复独立伴唱逐字行，内置 -0.3s 基准校准、首字提前浮起与 Lyricon/SuperLyricApi/ColorOS 系统歌词共享。",
        },
      },
      {
        title: { en: "Dual Sources & Windows Floating Lyrics", zh: "双音源开箱即用与桌面悬浮词" },
        desc: {
          en: "Preloads QQ Music and NetEase Cloud Music with custom .meisource plugins; Windows edition adds AMLL desktop lyrics, mini player, SMTC, and LX script sandbox.",
          zh: "开箱预装 QQ 音乐与网易云双音源并支持 .meisource 扩展；Windows 端提供 AMLL 桌面悬浮歌词、迷你窗、SMTC 与洛雪脚本沙箱。",
        },
      },
    ],
    architecture: [
      {
        en: "Android branch (`android`, package `com.qoremusic.app`) uses Jetpack Compose + Glasmio R8-optimized builds for smooth high-refresh playback and tablet/phone adaptive layouts.",
        zh: "Android 分支（包名 com.qoremusic.app）基于 Jetpack Compose + Glasmio 与 R8 优化构建，内置手机与平板自适应液态玻璃导航布局。",
      },
      {
        en: "Desktop branch (`main`) isolates platform-agnostic QQ Music protocol, QRC 3DES decryption, and TTML/QRC/LRC three-stage lyric fusion inside pure TypeScript core.",
        zh: "桌面端（main 分支）将 QQ 音乐协议、QRC 3DES 解密与 TTML+QRC+LRC 三级融合管线抽离至零 Electron 依赖的纯 TypeScript 核心层。",
      },
      {
        en: "Isolated source plugin sandboxes support both `.meisource` Android extensions and LX Music `lx.*` fallback scripts on desktop.",
        zh: "多协议音源扩展架构兼顾 Android 端 `.meisource` 插件与桌面端洛雪音乐 `lx.*` 脚本兜底调度。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/qore-music/01-liquid-glass-home.webp",
        title: { en: "01 · Liquid Glass Home & Artist View", zh: "01 · 液态玻璃首页与歌手主页" },
        caption: {
          en: "AGSL floating glass navigation pill, mini-player bar, and translucent artist controls.",
          zh: "AGSL 实时折射的液态玻璃悬浮底栏、迷你播放条与半透明歌手详情界面。",
        },
      },
      {
        src: "/images/projects/qore-music/02-fluid-player-lyrics.webp",
        title: { en: "02 · Fluid Player & Word-by-Word Lyrics", zh: "02 · 全屏流体播放器与逐字伴唱歌词" },
        caption: {
          en: "Dynamic album fluid backdrop paired with glowing word-by-word lyrics and independent backing-vocal lines.",
          zh: "动态专辑流体背景与逐字辉光渲染，支持独立伴唱逐字行与双语翻译对照。",
        },
      },
      {
        src: "/images/projects/qore-music/03-queue-and-sheet.webp",
        title: { en: "03 · Playback Queue & Glass Action Sheet", zh: "03 · 播放队列、罗马音与玻璃抽屉" },
        caption: {
          en: "Queue reordering over blurred backdrops, romaji annotations, and frosted glass bottom sheets.",
          zh: "流体背景上的播放队列管理、日语罗马音注音显示与毛玻璃操作菜单。",
        },
      },
      {
        src: "/images/projects/qore-music/04-adaptive-wide-ui.webp",
        title: { en: "04 · Adaptive Tablet & Wide-Screen Layout", zh: "04 · 平板宽屏自适应液态玻璃布局" },
        caption: {
          en: "Responsive split-pane playlist layout with top floating glass navigation and bottom playback capsule.",
          zh: "适配平板与大屏设备的分栏歌单视图，顶部与底部均呈现独立悬浮液态玻璃胶囊。",
        },
      },
    ],
  },
  {
    slug: "agy-mission-control",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · MULTI-AGENT CONTROL",
      zh: "插件工具 · 多代理任务总控台",
    },
    title: "Mission Control",
    subtitle: {
      en: "Zero-API-cost multi-agent DAG monitor, live background terminal tracker & retry-free SKILL.md distiller for Antigravity 2.0",
      zh: "0 外部 API 成本的多代理拓扑看板、后台任务实时盯盘与去试错 SKILL.md 蒸馏台 MCP App",
    },
    summary: {
      en: "Reads local transcript.jsonl directly to stitch parent/child subagent DAGs, distinguish 6 live work phases with instant 0ms stillness on completion, track background PID/Epoch progress, and distill clean workflows into reusable SKILL.md skills.",
      zh: "零成本直接解析本地 transcript.jsonl，跨目录拼装父子代理拓扑树，以 6 种差异化流光精准区分工作环节（完成即刻 0ms 静止），实时追踪后台 Epoch/PID 日志并一键洗净试错蒸馏标准 SKILL.md。",
    },
    overview: {
      en: "Mission Control brings full observability to multi-agent orchestration inside the Google Antigravity 2.0 Auxiliary Pane at zero external API cost. Instead of guessing whether a subagent is still working or stuck, it runs a deterministic 8-state phase detector straight from local transcript.jsonl logs, pairing six distinct shimmer animations with instant 0ms stillness on done or error states. Its compact drawer reconciles append-only background run_command tasks against completion receipts, native task logs, and read-only ps PID/CPU/memory metrics — and the built-in golden-trace distiller strips failed retries, recovers truncated write_file payloads from disk or transcript_full.jsonl, preserves existing skill dependencies, and writes clean SKILL.md packages.",
      zh: "Mission Control 以零外部 API 成本为 Google Antigravity 2.0 带来完整的多智能体可观测性。插件直接解析本地 transcript.jsonl，用确定性 8 态环节检测替代旧版超时瞎猜：6 种差异化流光分别对应思考、调研、编码、终端、协同与待确认，一旦完成或报错 0ms 立即熄灭静止。底部抽屉将后台任务日志与完成回执、PID/CPU/内存探针精准对齐；内置蒸馏台自动剔除报错重试并双回源防截断恢复脚本，一键沉淀标准 SKILL.md。",
    },
    period: "2026",
    version: "v1.0.0",
    featured: true,
    techStack: ["TypeScript", "MCP App", "Node.js", "SVG DAG", "transcript.jsonl"],
    coverImage: "/images/projects/agy-mission-control/cover.webp",
    iconImage: "/images/projects/agy-mission-control/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-mission-control",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-mission-control",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1PoUpzVEKa/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/workflow-skill-distiller-session-logs-to-clean-skill-md&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-mission-control",
    metrics: [
      { label: { en: "Architecture", zh: "扩展形态" }, value: "MCP App" },
      { label: { en: "Phase Engine", zh: "状态识别" }, value: "8 Phases (0ms)" },
      { label: { en: "External Cost", zh: "外部开销" }, value: "0 API Cost" },
      { label: { en: "Unit Tests", zh: "核心单测" }, value: "6 Unit Tests" },
    ],
    highlights: [
      {
        title: { en: "Multi-Agent DAG & Hairline Tree Views", zh: "父子代理拓扑画布与层级树双视图" },
        desc: {
          en: "Zoomable, pannable dot-grid topology canvas with smooth settled-node folding plus a compact elbow-line tree toggle aggregating token and cache-read share.",
          zh: "可拖拽缩放的点阵拓扑画布支持已完成节点一键折叠与平滑布局动画，可切换紧凑层级树直看全树 Token 与缓存读取占比。",
        },
      },
      {
        title: { en: "6-Phase Shimmer & Live Terminal Tracking", zh: "6 态差异化流光与后台终端追踪" },
        desc: {
          en: "Renders distinct shimmer styles per phase (0ms stillness when settled) and parses Epoch/Step/%, PID, CPU, RAM, and dark tail logs for background jobs.",
          zh: "按工作环节呈现 6 种独立流光（完成/异常 0ms 熄灭），精准匹配后台 task-id 追踪 Epoch/Step/%、PID、CPU/内存与深色实时日志。",
        },
      },
      {
        title: { en: "Dual-Source Retry-Free SKILL.md Distiller", zh: "防截断双回源去试错蒸馏台" },
        desc: {
          en: "Automatically prunes failed retries, recovers truncated files from disk or transcript_full.jsonl, detects existing skill dependencies, and supports 0-Token writes.",
          zh: "自动洗净报错重试与盲搜噪声，优先回源磁盘文件与 transcript_full.jsonl 防截断，自动保留已有 Skill 依赖并支持 0-Token 一键安装。",
        },
      },
    ],
    architecture: [
      {
        en: "Zero-dependency bundled dist/server.cjs and self-contained dist/app.html communicating via official Antigravity ext-apps.",
        zh: "仓库已内联零依赖 dist/server.cjs 与单文件 dist/app.html，免构建单行克隆即可启用。",
      },
      {
        en: "Scroll-stable UI preserves scroll anchors across live polling and defers re-renders while dropdowns or trackpad gestures are active.",
        zh: "内置滚动防回弹机制，在轮询刷新时保持滚动位置，展开下拉菜单或触控板滑动期间自动延缓重绘。",
      },
      {
        en: "Backed by 6 automated tests covering DAG parsing, 8-state phase detection, terminal reconciliation, distillation, and MCP e2e.",
        zh: "配备 6 项核心自动化测试，覆盖 DAG 解析、8 态环节检测、终端回执对齐、去试错蒸馏与 MCP 端到端链路。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-mission-control/01-agy-host-dag.webp",
        title: { en: "Antigravity 2.0 Host · Topology & Terminal", zh: "Antigravity 2.0 三栏宿主 · 多代理拓扑与终端" },
        caption: {
          en: "Shows Mission Control mounted in the Auxiliary Pane with live parent/child subagent topology and dark terminal training tail.",
          zh: "展示 Mission Control 在 Antigravity 2.0 三栏界面中的位置，实时呈现父子代理拓扑树与底部深色训练日志。",
        },
      },
      {
        src: "/images/projects/agy-mission-control/02-shimmer-timeline-light.webp",
        title: { en: "Light Mode · 6-Phase Shimmer & Timeline", zh: "浅色模式 · 6 态差异化流光与时序瀑布流" },
        caption: {
          en: "Compares live topology canvas alongside the 6-phase shimmer preview legend and real async subagent duration timeline bars.",
          zh: "对比拓扑实时终端态与 6 种流光预览图例、真实异步回调耗时瀑布流。",
        },
      },
      {
        src: "/images/projects/agy-mission-control/03-skill-distiller-dark.webp",
        title: { en: "Dark Mode · Golden-Trace SKILL.md Distiller", zh: "深色模式 · 去试错 SKILL.md 蒸馏台" },
        caption: {
          en: "Previews retry-pruned workflow steps, detected skill dependencies, and parameterized paths ready for 0-Token install.",
          zh: "展示洗净试错后的黄金步骤、自动识别的已有 Skill 依赖与路径参数化草稿，一键沉淀标准 SKILL.md。",
        },
      },
    ],
  },
  {
    slug: "agy-paper-arena",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · PEER REVIEW ARENA",
      zh: "插件工具 · 科研论文防膨胀审稿台",
    },
    title: "Paper Arena",
    subtitle: {
      en: "Anti-bloat academic peer review, ESWA/LaTeX 0-Token preflight, rebuttal triage & critical reading MCP App",
      zh: "L0→L3 四层分级防膨胀审稿、ESWA/LaTeX 0-Token 预检、Rebuttal 拍板与外刊精读 MCP App",
    },
    summary: {
      en: "Applies 8 built-in journal and conference lenses (ESWA, IEEE Trans, NeurIPS/ICLR/CVPR, Optics Letters/Express, Nature subjournals, Quant Finance, Clinical AI) with hard Major ≤ 3 / Polish ≤ 3 caps, exact .tex quote anchoring, and 1–4 triage syncing.",
      zh: "内置 5 大学科 × 8 大主流顶刊顶会透镜与 L0→L3 四层规则，硬限 Major ≤ 3 / Polish ≤ 3、多文件 .tex 原文精确锚定、反防御性黄灯与主线隔离紫盾，支持 1–4 拍板实时回传 Agent 改稿与导出 Rebuttal。",
    },
    overview: {
      en: "Paper Arena turns Google Antigravity 2.0 into a disciplined, venue-aware peer review and revision workbench. Instead of dumping 15+ sprawling critiques that bloat your manuscript, it enforces a five-layer anti-bloat guardrail: hard Zod caps (Major ≤ 3, Polish ≤ 3), recursive multi-file .tex verbatimQuote verification that rejects hallucinated citations server-side, a 1-sentence core thesis lock routing off-scope remarks to Rebuttal Only, golden-section protection with anti-defensive phrasing warnings, and paired trimCandidate swaps for net-word balancing. Every decision (1 Edit Body / 2 Rebuttal Only / 3 Appendix / 4 Ignore) syncs immediately back into your agent's context.",
      zh: "Paper Arena 将 Google Antigravity 2.0 升级为严谨可控的科研论文审稿与返修工作台。彻底终结普通 AI 审稿动辄十几条建议把论文越改越臃肿、幻觉引用与防御性道歉的三大痛点：服务端硬限 Major ≤ 3 / Polish ≤ 3，跨 \\input / \\include 递归展开验证 verbatimQuote 精确命中源码行号，配备核心立意锁、反防御黄灯护栏、主线隔离紫盾与等量对冲删减仪表，支持 1–4 拍板实时回传上下文并导出 Rebuttal 矩阵或组会精读大纲。",
    },
    period: "2026",
    version: "v1.0.0",
    featured: true,
    techStack: ["TypeScript", "MCP App", "LaTeX .tex", "L0→L3 Rubric", "Node.js"],
    coverImage: "/images/projects/agy-paper-arena/cover.webp",
    iconImage: "/images/projects/agy-paper-arena/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-paper-arena",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-paper-arena",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1WRUpzyEqd/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/academic-paper-arena-anti-bloat-peer-review-rebuttal&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-paper-arena",
    metrics: [
      { label: { en: "Review Rubric", zh: "规则体系" }, value: "L0 → L3" },
      { label: { en: "Venue Lenses", zh: "顶刊顶会" }, value: "8 Presets" },
      { label: { en: "Hard Cap", zh: "防膨胀硬限" }, value: "3 + 3 Max" },
      { label: { en: "Unit Tests", zh: "核心单测" }, value: "5 Unit Tests" },
    ],
    highlights: [
      {
        title: { en: "8 Venue Lenses & Dynamic 0-Token Preflight", zh: "8 大期刊透镜与动态 0-Token 预检" },
        desc: {
          en: "Built-in checks for Elsevier/ESWA (85-char Highlights, CRediT, COI, GenAI), IEEE abstract rules, AI conference anonymity leaks, Optics page budgets, and orphan labels.",
          zh: "按刊物动态预检 ESWA Highlights 85 字符与必备声明、IEEE 摘要规范、AI 顶会匿名泄漏、Optics 篇幅上限及孤立图表引用。",
        },
      },
      {
        title: { en: "Exact Quote Anchoring & Word-Budget Balance", zh: "零幻觉原文锚定与等量对冲均衡" },
        desc: {
          en: "Expands multi-file .tex manuscripts to verify verbatimQuote line numbers server-side and pairs suggested edits with trimCandidate deletions to keep net word count tight.",
          zh: "递归展开多文件 .tex 服务端核验 verbatimQuote 原文行号，配合冗余句等量删减对冲与 \\textcolor{blue} 标蓝返修模式。",
        },
      },
      {
        title: { en: "Anti-Defensive Guardrail & Round-2 Memory", zh: "反防御护栏、主线隔离与二轮复审记忆" },
        desc: {
          en: "Flags self-deprecating apology edits and off-thesis critiques, syncs 1–4 triage clicks via updateModelContext, and exports Rebuttal matrices or reading outlines.",
          zh: "实时拦截自我贬低补丁与偏离主线质疑，拍板自动同步上下文并记忆已锁定边界，支持一键导出 Rebuttal 矩阵与外刊精读大纲。",
        },
      },
    ],
    architecture: [
      {
        en: "Zero runtime dependencies bundled as dist/server.cjs and dist/app.html, with the full L0→L3 rule hierarchy open-sourced in docs.",
        zh: "零运行时外部依赖打包，完整 L0→L3 四层审稿规则体系随仓库开源透明可查。",
      },
      {
        en: "Triple context-sync loop combining updateModelContext, active sendMessage diff dispatch, and persistent JSON state readable via arena_open.",
        zh: "构建 updateModelContext、主动 sendMessage 与持久化状态三重上下文闭环，配合 edit_file 触发原生红绿 Diff。",
      },
      {
        en: "Verified with 5 automated unit tests covering venue preflight, multi-file .tex expansion, anti-bloat caps, and MCP round-trips.",
        zh: "配备 5 项核心自动化测试，覆盖多刊预检、递归 .tex 展开、防膨胀硬限与 MCP 状态闭环。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-paper-arena/01-agy-host-eswa.webp",
        title: { en: "Antigravity 2.0 Host · ESWA Pre-Submission Audit", zh: "Antigravity 2.0 三栏宿主 · ESWA 投稿前自查" },
        caption: {
          en: "Mounts Paper Arena in the Auxiliary Pane displaying 0-Token Elsevier preflight, core thesis lock, and verbatim quote cards.",
          zh: "展示 Paper Arena 在 Antigravity 2.0 三栏界面中的位置，内置 0-Token 预检、主线立意锁与精确原文对照卡片。",
        },
      },
      {
        src: "/images/projects/agy-paper-arena/02-eswa-venues-light.webp",
        title: { en: "Light Mode · Balance Meter & 8 Venue Lenses", zh: "浅色模式 · 标蓝对冲与 8 大期刊透镜" },
        caption: {
          en: "Paired \\textcolor{blue} minimal swap with -1 net word change beside the grouped 5-paradigm × 8-venue selector.",
          zh: "并列展示标蓝等量对冲修改（净字数 -1 词）与 5 大学科分类 × 8 大主流顶刊顶会动态透镜选择器。",
        },
      },
      {
        src: "/images/projects/agy-paper-arena/03-guardrail-rebuttal-dark.webp",
        title: { en: "Dark Mode · Anti-Defensive Guardrail & Triage", zh: "深色模式 · 反防御护栏与主线隔离紫盾" },
        caption: {
          en: "Highlights off-axis and self-deprecating patches cleanly routed to Rebuttal Only with 1–4 keyboard triage.",
          zh: "暗色模式高亮反防御性黄灯与主线隔离紫盾，支持 1–4 快捷键逐条拍板与一键推送原生 Diff。",
        },
      },
    ],
  },
  {
    slug: "agy-colab-studio",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · CLOUD GPU & VRAM",
      zh: "插件工具 · 云端 GPU 与显存控制台",
    },
    title: "Colab Studio",
    subtitle: {
      en: "Official google-colab-cli MCP App for Antigravity 2.0 with GPU/VRAM telemetry & async training console",
      zh: "面向 Antigravity 2.0 的官方 Colab CLI 合规 MCP App，提供实时显存监控与异步训练控制台",
    },
    summary: {
      en: "Wraps official google-colab-cli into a standalone stdio MCP server to bypass terminal WebSocket 403 restrictions without disabling other plugins, paired with CU preflight safeguards, 3-tier nvidia-smi telemetry, and rotating working-state glow.",
      zh: "将官方 google-colab-cli 封装为独立 stdio MCP Server，彻底绕开终端代理 WebSocket 403 拦截（无需禁用其他插件）；提供先问后开 CU 护栏、三层渐进式 nvidia-smi 显存遥测、异步日志解析与运行态动态流光。",
    },
    overview: {
      en: "Colab Studio brings official Google Colab GPU and TPU orchestration directly into the Google Antigravity 2.0 Auxiliary Pane as a native MCP App. Running as a standalone stdio server prevents sandboxed terminal proxy WebSocket 403 errors while coexisting with every other plugin. Before provisioning compute, colab_preflight reads real Compute Units (CU) balance, hourly burn rate, and eligible GPUs (T4/L4/G4/A100/H100) for explicit user approval. During training, a 3-tier GPU probe (REST runtime API, concurrent colab ssh nvidia-smi, and idle kernel fallback) renders VRAM, core load, memory bandwidth, temperature, power draw, processes, and async Epoch/Loss terminal tails with dynamic liquid glow.",
      zh: "Colab Studio 以 Antigravity 2.0 原生 MCP App 形式将 Google Colab GPU/TPU 算力调度直接嵌入右侧辅助面板。作为独立 stdio MCP 进程运行，从根源上规避沙盒终端代理导致的 WebSocket 403 握手失败，与科研检索等其他插件完全和平共存。内置「先问后开」审批护栏：申请实例前先通过 colab_preflight 读取 CU 余额、实时耗速与可用卡型供用户确认；训练期间通过 REST 接口、并发 colab ssh nvidia-smi 与空闲内核三层探针持续采集 VRAM、核心利用率、带宽、温度功耗、进程表及 Epoch/Loss 实时日志。",
    },
    period: "2026",
    version: "v1.0.0",
    featured: true,
    techStack: ["TypeScript", "MCP App", "Node.js", "google-colab-cli", "nvidia-smi"],
    coverImage: "/images/projects/agy-colab-studio/cover.webp",
    iconImage: "/images/projects/agy-colab-studio/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-colab-studio",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-colab-studio",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1fXUjzDERH/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/cloud-gpu-training-conductor-preflight-vram-teardown&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-colab-studio",
    metrics: [
      { label: { en: "Architecture", zh: "扩展形态" }, value: "MCP App" },
      { label: { en: "GPU Probe", zh: "显存探测" }, value: "3-Tier SSH" },
      { label: { en: "Unit Tests", zh: "自动化测试" }, value: "11 Node + 5 Py" },
      { label: { en: "Policy", zh: "合规边界" }, value: "Official CLI" },
    ],
    highlights: [
      {
        title: { en: "Clean WebSocket 403 Bypass & CU Guard", zh: "绕开终端 403 拦截与先问后开护栏" },
        desc: {
          en: "Executes official google-colab-cli inside a dedicated stdio MCP Server and requires preflight CU inspection and approval before launching paid VMs.",
          zh: "在独立 stdio MCP Server 中调用官方 google-colab-cli，彻底绕开终端代理限制；申请显卡前先做 CU 余量与耗速预检并等待用户授权。",
        },
      },
      {
        title: { en: "3-Tier Progressive GPU/VRAM Telemetry", zh: "三层渐进式 GPU 与显存监控" },
        desc: {
          en: "Combines /api/resources REST probing, concurrent SSH nvidia-smi telemetry even when kernels are BUSY, and idle kernel checks for full VRAM, temp, power, and process visibility.",
          zh: "融合 REST 运行时探针、BUSY 状态下并发 colab ssh nvidia-smi 采集与空闲内核兜底，直观展示显存、温度功耗与占用进程。",
        },
      },
      {
        title: { en: "Async Log Tails & Liquid Working Glow", zh: "异步日志追踪与运行态流光" },
        desc: {
          en: "Automatically parses Epoch/Step/%/Loss from background jobs, lets users inspect dark terminal tails or forward errors back to the agent, and activates rotating border glow only while busy.",
          zh: "自动解析后台训练 Epoch/Step/%/Loss 并支持深色终端实时日志与报错一键回传；仅在实际运行、传输或实例 BUSY 时点亮动态流光。",
        },
      },
    ],
    architecture: [
      {
        en: "Bundled as zero-dependency dist/server.cjs and inline MCP UI app.html communicating bidirectionally via Antigravity ext-apps.",
        zh: "采用零运行时外部依赖的 dist/server.cjs + 单文件 app.html 打包，与 Antigravity 原生 MCP App 宿主双向通信。",
      },
      {
        en: "Enforces official google-colab-cli authentication and keypair management (~/.ssh/colab_cli_key) without proxy-bypass hacks.",
        zh: "全程沿用官方 google-colab-cli 凭证与 SSH 密钥体系，不修改宿主环境或绕过网络策略。",
      },
      {
        en: "Hardened persistence with unique-temp atomic writes, cross-process hot reload, bounded 256KB tail reads for large training logs, and 11 Node + 5 Python unit tests.",
        zh: "持久化层采用唯一临时文件原子写盘、跨进程状态热重载与 256KB 大日志有界读取，配备 11 项 Node + 5 项 Python 自动化单元测试。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-colab-studio/01-agy-host-preflight.webp",
        title: { en: "Antigravity 2.0 Host · Preflight & CU Guard", zh: "Antigravity 2.0 三栏宿主 · 先问后开预检" },
        caption: {
          en: "Shows Colab Studio mounted in the Auxiliary Pane beside session navigation and agent chat during preflight CU approval.",
          zh: "展示 Colab Studio 在 Antigravity 2.0 三栏界面的相对位置，左侧会话、中间协同对话、右侧先问后开预检审批卡片。",
        },
      },
      {
        src: "/images/projects/agy-colab-studio/02-l4-vram-telemetry-light.webp",
        title: { en: "Light Mode · L4 GPU & VRAM Telemetry", zh: "浅色模式 · L4 显卡显存与进程遥测" },
        caption: {
          en: "Full VRAM bar (17.84 / 22.49 GiB), core/bandwidth load, temperature, power draw, RAM/disk bars, and lifecycle status.",
          zh: "完整呈现 L4 VRAM 进度条、核心与显存带宽利用率、温度功耗、系统内存磁盘及活跃实例状态。",
        },
      },
      {
        src: "/images/projects/agy-colab-studio/03-async-lora-console-dark.webp",
        title: { en: "Dark Mode · Async LoRA Console & Logs", zh: "深色模式 · 异步 LoRA 训练与终端日志" },
        caption: {
          en: "Tracks nvidia-smi processes, Epoch/Step/Loss shimmer progress bars, and bounded dark terminal tails with one-click error feedback.",
          zh: "暗色控制台追踪 nvidia-smi 显存占用进程、Epoch/Step/Loss 进度流光与有界深色终端日志输出。",
        },
      },
    ],
  },
  {
    slug: "agy-flow-studio",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · AI VIDEO DIRECTOR",
      zh: "插件工具 · Google Flow 导演工作台",
    },
    title: "Flow Studio",
    subtitle: {
      en: "Policy-compliant Google Flow & Gemini API MCP App director with preview-first gating & Nano Banana 3 annotator",
      zh: "100% 合规对接 flow.google 与官方 API 的 AI 视频导演台与香蕉 3 选区审片 MCP App",
    },
    summary: {
      en: "Operates flow.google strictly via Antigravity's built-in browser subagent (zero reverse-engineered CLIs) while syncing live stage progress, Flow credits, multi-take online previews, native Finder batch imports, and Nano Banana 3 region editing.",
      zh: "严格通过 Antigravity 官方内置浏览器子代理或官方 Gemini API 驱动 Google Flow 创作（零逆向抓包/Cookie 劫持），在右侧栏提供实时监工横幅、先在线预览确认后再下载、系统多选批量导入及香蕉 3 视觉选区改图。",
    },
    overview: {
      en: "Flow Studio turns multi-step Google Flow video and image creation into a transparent, agent-driven studio workflow inside the Antigravity 2.0 Auxiliary Pane. Every run uses the built-in browser subagent (pausing cleanly at waiting_user whenever login or reCAPTCHA appears) or optional official Gemini APIs. Generated candidates register as remote_preview first so nothing touches your workspace until you review them on stage, draw Point/Box/Brush Nano Banana 3 edit masks (exporting annotated.png and mask.png back to the agent), or click Confirm & Download. Each conversation automatically starts from a clean session-scoped view with the task switcher pinned to the top-right corner.",
      zh: "Flow Studio 将繁琐的 Google Flow 分镜策划、出图与视频制作流程收敛为右侧辅助面板中的自动化导演台。执行严格走 Antigravity 内置 browser 子代理（遇登录或人机验证即刻暂停提示手动操作）或可选官方 Gemini API；生成的候选图/视频均先以 remote_preview 形式呈现在审片舞台与画廊中，确认满意后再正式下载落盘；内置 HTML5 画布支持点选、框选、涂抹三种香蕉 3 选区改图，且支持系统原生批量导入与按会话隔离的右上角任务切换。",
    },
    period: "2026",
    version: "v1.0.0",
    featured: true,
    techStack: ["TypeScript", "MCP App", "Google Flow", "Nano Banana 3", "HTML5 Canvas"],
    coverImage: "/images/projects/agy-flow-studio/cover.webp",
    iconImage: "/images/projects/agy-flow-studio/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-flow-studio",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-flow-studio",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1JXUjzQET8/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/ai-video-storyboard-director-continuity-gated-pipeline&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-flow-studio",
    metrics: [
      { label: { en: "Compliance", zh: "合规机制" }, value: "Official Only" },
      { label: { en: "Download Gate", zh: "下载机制" }, value: "Preview First" },
      { label: { en: "Annotator", zh: "视觉改图" }, value: "Banana 3" },
      { label: { en: "Unit Tests", zh: "自动化测试" }, value: "9 Tests" },
    ],
    highlights: [
      {
        title: { en: "Preview-Before-Download Two-State Gate", zh: "先在线预览、确认可用后再下载" },
        desc: {
          en: "Streams remote_preview candidates via chunked MCP tools with before/after split sliders and multi-speed video frame capture before writing final files to disk.",
          zh: "生成的候选素材先以 remote_preview 分片推送到舞台对比审片与视频截帧，只有用户点击确认后才正式下载至工作区并升级为 downloaded。",
        },
      },
      {
        title: { en: "Nano Banana 3 Canvas Region Editor", zh: "香蕉 3 纯画布视觉选区改图" },
        desc: {
          en: "Draw Point pins, Bounding boxes, or Brush strokes right on the preview stage and export numbered annotated.png + B&W mask.png back to the agent with one click.",
          zh: "直接在审片舞台上进行点选物体、框选区域与涂抹蒙版标注，自动导出带编号的 annotated.png 与黑白 mask.png 一键回传 Agent 精准局部编辑。",
        },
      },
      {
        title: { en: "Native Batch Picker & Session Scoping", zh: "原生多选导入与会话级任务隔离" },
        desc: {
          en: "Opens macOS Finder multi-selection natively, tracks live Flow credits snapshots, isolates active tasks per chat session, and pins the task switcher to the top-right corner.",
          zh: "一键呼出系统原生 Finder 多选批量导入，记录 Flow 积分快照，并在切换会话时自动回归干净初始态，仅在最右上角切换当前会话任务。",
        },
      },
    ],
    architecture: [
      {
        en: "Strict policy boundary rules prohibit unofficial CLIs, cookie extraction, or CAPTCHA bypassing, auto-pausing in waiting_user state.",
        zh: "通过规则文件强约束仅允许官方内置浏览器或官方 API 通道，遇到人机校验立即切换 waiting_user 交由用户操作。",
      },
      {
        en: "Hybrid chunked media transport (app_get_asset_chunk) streams large previews cleanly inside the sandboxed MCP App iframe.",
        zh: "采用分片媒体传输协议（app_get_asset_chunk），在受限 MCP App 沙盒内流畅加载高清图片与视频流预览。",
      },
      {
        en: "Enforces Base64 payload size caps, automatic Blob URL revocation to prevent iframe memory leaks, and 9 regression unit tests.",
        zh: "内置 Base64 传输体积上限校验与 Blob URL 自动回收机制以防 iframe 内存泄漏，并配备 9 项回归单元测试。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-flow-studio/01-agy-host-director.webp",
        title: { en: "Antigravity 2.0 Host · Director & Pipeline", zh: "Antigravity 2.0 三栏宿主 · 导演台与流水线" },
        caption: {
          en: "Flow Studio docked in the Auxiliary Pane alongside session threads and agent progress during remote_preview review.",
          zh: "展示 Flow Studio 在 Antigravity 2.0 三栏界面的相对位置，联动中间对话进度与右侧在线审片舞台。",
        },
      },
      {
        src: "/images/projects/agy-flow-studio/02-banana3-stage-light.webp",
        title: { en: "Nano Banana 3 · Canvas Box #1 & Point #2", zh: "香蕉 3 · 纯画布框选 #1 与点选 #2" },
        caption: {
          en: "Annotate speaker housing and frosted globe light right on the 16:9 Flow preview to export annotated.png and mask.png.",
          zh: "直接在 16:9 候选图上框选音箱机身并点选氛围灯球，一键导出 annotated.png 与黑白 mask.png 回传 Agent 精准局部编辑。",
        },
      },
      {
        src: "/images/projects/agy-flow-studio/03-storyboard-compare-dark.webp",
        title: { en: "Dark Mode · Multi-Take Storyboard & Gate", zh: "深色模式 · 多 Take 分镜画廊与两态门禁" },
        caption: {
          en: "Side-by-side storyboard gallery clearly separating remote_preview candidates (Take 2) from downloaded finals.",
          zh: "暗色双列分镜故事板清晰区分「☁️ 在线预览」候选图与「💾 已下载」定稿资产，支持多版本切换对比。",
        },
      },
    ],
  },
  {
    slug: "agy-quota-monitor",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · TELEMETRY & QUOTA",
      zh: "插件工具 · 会话遥测与额度监控",
    },
    title: "Quota Monitor",
    subtitle: {
      en: "Real-time conversation telemetry, model quota dashboard, Colab GPU & Flow credits card for Antigravity 2.0",
      zh: "Google Antigravity 2.0 实时会话遥测、模型额度、Colab GPU 与 Flow 积分监控插件",
    },
    summary: {
      en: "Tracks active context occupancy aligned with Antigravity Language Server metrics, prefix cache hit rate, millisecond token speed (t/s), 15-day trends, cross-month heatmaps, Colab GPU units, and Google Flow credits snapshots with zero npm deps.",
      zh: "直连 Antigravity 语言服务对齐官方上下文窗口占用与子分类拆解，实时追踪缓存命中率、毫秒级输出速度（t/s）、15 日趋势、跨月活跃热力图，并集成 Colab 算力与 Google Flow 积分快照卡片，零 npm 依赖。",
    },
    overview: {
      en: "Built for the Google Antigravity 2.0 Auxiliary Pane, Quota Monitor provides immediate visibility into agent execution cost and model capacity without disrupting workflows. It queries GetCascadeTrajectoryGeneratorMetadata directly for official compaction-ceiling parity (e.g. 512K excluding thinking tokens) with Instructions & Tools / Conversation / Free breakdown, persists a local activity token ledger with month-to-month heatmap navigation, pairs 5-hour/weekly quota rings with optional google-colab-cli GPU monitoring, and in v1.3.0 adds a policy-compliant Google Flow credits snapshot card synced strictly from local Flow Studio observations.",
      zh: "专为 Google Antigravity 2.0 辅助侧边栏设计，零第三方 npm 依赖即可运行。插件直连本地 Language Server 对齐官方上下文压缩上限（如 512K、剔除思考 Token）及构成拆解；持久化本地活动 Token 台账并支持月度热力图翻页；同时提供 5 小时/每周配额环与 Colab GPU 算力卡片，并在 v1.3.0 合规接入 Google Flow 创作积分快照卡片（纯本地只读同步 Flow Studio 观察结果，绝不抓包或劫持 Cookie）。",
    },
    period: "2026",
    version: "v1.3.0",
    featured: true,
    techStack: ["JavaScript", "Node.js", "Antigravity Sidecar", "Lifecycle Hooks", "Colab CLI", "Flow Credits"],
    coverImage: "/images/projects/agy-quota-monitor/cover.webp",
    iconImage: "/images/projects/agy-quota-monitor/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-quota-monitor",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-quota-monitor",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1RwU7zyEvJ/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/agent-context-cost-optimizer-cache-hits-token-audits&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-quota-monitor",
    metrics: [
      { label: { en: "Release", zh: "当前版本" }, value: "v1.3.0" },
      { label: { en: "Runtime Deps", zh: "第三方依赖" }, value: "Zero npm" },
      { label: { en: "Unit Tests", zh: "自动化测试" }, value: "20 Tests" },
      { label: { en: "Privacy", zh: "隐私策略" }, value: "100% Local" },
    ],
    highlights: [
      {
        title: { en: "Official-Parity Context Telemetry", zh: "官方对齐的上下文与混合调度遥测" },
        desc: {
          en: "Queries GetCascadeTrajectoryGeneratorMetadata for effective compaction ceilings, Instructions/Conversation/Free breakdowns, hybrid dispatch detection, and ≥75% /compact alerts.",
          zh: "直连语言服务对齐有效压缩上限与剔除思考 Token 的原生占比，展开展示指令/对话/空闲构成、Plan/Execute 混合调度与 ≥75% 压缩提醒。",
        },
      },
      {
        title: { en: "Persistent Ledger & Monthly Heatmap", zh: "持久化台账与跨月活跃热力图" },
        desc: {
          en: "Persists an activity token ledger across sessions, rendering 15-day stacked I/O trends, month-navigable GitHub-style activity heatmaps, and per-step tables.",
          zh: "本地持久化活动 Token 台账，展开即可查看 15 日堆叠柱状趋势、支持跨月翻页的 GitHub 风格活跃热力图及逐步骤耗材明细。",
        },
      },
      {
        title: { en: "Colab GPU, Model Quotas & Flow Credits", zh: "模型配额、Colab 算力与 Flow 积分" },
        desc: {
          en: "Queries local Language Server quotas for 5h/weekly rolling resets, integrates live Google Colab CU/GPU telemetry, and reads policy-compliant Google Flow credit snapshots synced via Flow Studio.",
          zh: "读取本地语言服务模型配额与重置倒计时，集成 Google Colab 剩余计算单元（CU）与活跃 GPU 卡片，并支持纯本地只读同步 Flow Studio 记录的 Google Flow 积分余额与重置日。",
        },
      },
    ],
    architecture: [
      {
        en: "Zero-dependency Node.js sidecar reading exclusively from local Antigravity Language Server, transcript logs, persistent activity ledgers, and Flow credits snapshots.",
        zh: "纯本地 Node.js Sidecar，仅读取本地 Antigravity 语言服务、会话转录、持久化台账与只读 Flow 积分快照，零外部上报或 Cookie 抓取。",
      },
      {
        en: "Fail-silent PreInvocation / PostInvocation / Stop hooks with hardened tail-scan fallback guarantee zero impact on agent tool execution.",
        zh: "静默容错的生命周期计时钩子与尾部扫描兜底策略，绝不阻塞或中断智能体工具调用。",
      },
      {
        en: "v1.3.0 adds strict numeric sanitization, safe RPC response parsing, masked emails by default, and 20 automated unit tests.",
        zh: "v1.3.0 引入全链路数值净化与安全响应解析、账号邮箱默认脱敏展示，并配套 20 项自动化单元测试。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-quota-monitor/01-agy-host-v13.webp",
        title: { en: "Antigravity 2.0 Host · v1.3.0 Quota Overview", zh: "Antigravity 2.0 三栏宿主 · v1.3.0 额度总览" },
        caption: {
          en: "Quota Monitor pinned inside the Auxiliary Pane showing real-time 512K context alerts and 5h/weekly quota rings.",
          zh: "展示 Quota Monitor v1.3.0 在 Antigravity 2.0 三栏界面的相对位置，实时对齐 512K 上下文预警与滚动配额环。",
        },
      },
      {
        src: "/images/projects/agy-quota-monitor/02-context-heatmap-dark.webp",
        title: { en: "Dark Mode · 512K Breakdown & Cross-Month Heatmap", zh: "深色模式 · 512K 构成拆解与跨月热力图" },
        caption: {
          en: "Three-segment context bar (52K / 343.6K / 116.4K), 15-day stacked trend, and persistent Nov/Dec heatmap pagination.",
          zh: "三段式上下文构成条与子分类胶囊、15 日堆叠趋势及支持 11 月/12 月跨月翻页回溯的持久化热力图。",
        },
      },
      {
        src: "/images/projects/agy-quota-monitor/03-flow-colab-models-light.webp",
        title: { en: "Light Mode · Colab GPU, Flow Credits & Models", zh: "浅色模式 · Colab 算力、Flow 积分与模型网格" },
        caption: {
          en: "Combines active L4 runtime status, Flow credit consumption logs, and grouped thinking-tier model quota cards.",
          zh: "同屏汇总 Colab 活跃实例与 CU 耗速、Google Flow 积分流水明细，以及可合并思考档位的分模型配额网格。",
        },
      },
    ],
  },
  {
    slug: "agy-better-sidebar",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · WORKSPACE EXPLORER",
      zh: "插件工具 · 工作区文件与预览工作台",
    },
    title: "Better Sidebar",
    subtitle: {
      en: "Multi-tab workspace explorer, Git branch/diff viewer & multi-format live preview/editor for Antigravity 2.0",
      zh: "支持多标签页预览、Git 分支与 Diff 对比及多格式实时编辑的 Antigravity 2.0 侧边栏工作台",
    },
    summary: {
      en: "Brings a persistent tree with inline search, multi-tab previews, Git branch & file-level diff view, clipboard support, default horizontal split, and offline previews for code, Markdown/KaTeX/SVG, HTML, CSV, scientific images, PDF, and Office files.",
      zh: "为辅助侧边栏提供带内嵌搜索的文件树、多标签页并行预览、Git 分支与文件级 Diff 对比、剪贴板支持及默认左右分栏，支持代码、Markdown/KaTeX/SVG、科研图像、PDF 与 Office 原生级实时预览。",
    },
    overview: {
      en: "Better Sidebar transforms the Antigravity 2.0 Auxiliary Pane into a full multi-tab workspace explorer. Users can browse directories with an inline tree search box, inspect live Git branch and per-file diff views, copy @relative/path prompts or paste clipboard content, edit code or Markdown inline, and render complex scientific or office formats locally without leaving the conversation.",
      zh: "Better Sidebar 将 Antigravity 2.0 辅助侧边栏升级为多标签页全能工作区工作台。支持树内快速检索、实时 Git 分支状态与文件级 Diff 视图、剪贴板操作以及一键复制 @relative/path 引用，默认采用高效左右横向分栏，实现从源码编辑、富公式 Markdown 到高动态科研影像及 Office 文档的本地即时预览。",
    },
    period: "2026",
    version: "v2.0.0",
    featured: true,
    techStack: ["JavaScript", "Node.js", "marked + KaTeX", "DOMPurify", "PyMuPDF", "Shadow DOM"],
    coverImage: "/images/projects/agy-better-sidebar/cover.webp",
    iconImage: "/images/projects/agy-better-sidebar/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-better-sidebar",
    extraLinks: [
      {
        label: { en: "Try Live Demo", zh: "在线交互体验" },
        url: "/plugins/?tab=agy-better-sidebar",
        kind: "external",
      },
    ],
    bilibiliUrl: "https://www.bilibili.com/video/BV1zRUjznE1g/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/workspace-multiformat-inspector-office-csv-md-tiff&utm_source=portfolio",
    githubUrl: "https://github.com/Leo-luxy/agy-better-sidebar",
    metrics: [
      { label: { en: "Layouts", zh: "自适应布局" }, value: "4 Modes" },
      { label: { en: "Formats", zh: "支持格式" }, value: "10+ Types" },
      { label: { en: "Unit Tests", zh: "自动化测试" }, value: "12 Tests" },
      { label: { en: "Security", zh: "安全防护" }, value: "Symlink Guard" },
    ],
    highlights: [
      {
        title: { en: "Multi-Tab Preview, Inline Search & Git Diff", zh: "多标签页、树内搜索与 Git Diff" },
        desc: {
          en: "Open multiple files across tabs with default horizontal split, filter via the tree-pane search box, inspect Git branch & diff views, and use clipboard shortcuts.",
          zh: "支持多文件标签页并行切换与默认左右横向分栏，文件树内嵌实时搜索框，集成 Git 分支与文件 Diff 对比视图及剪贴板操作。",
        },
      },
      {
        title: { en: "Offline Markdown, Math & SVG Sandbox", zh: "离线 Markdown、公式与 SVG 隔离" },
        desc: {
          en: "Bundles marked, DOMPurify, and KaTeX (with mhchem) offline, rendering inline/fenced SVGs inside isolated Shadow DOM lightboxes.",
          zh: "内置离线 marked、DOMPurify 与 KaTeX（含化学式扩展），SVG 图形置于 Shadow DOM 隔离渲染并支持灯箱缩放。",
        },
      },
      {
        title: { en: "Scientific Imaging, PDF & Office Support", zh: "科研图像、PDF 与 Office 解析" },
        desc: {
          en: "Optional Python bridge transcodes 16/32-bit TIFF, EXR/HDR, PSD, camera RAW, paginated PDFs via PyMuPDF, and .docx/.xlsx/.pptx previews.",
          zh: "可选 Python 后端桥接 16/32 位 TIFF、HDR/EXR、PSD、相机 RAW、PyMuPDF 高清分页 PDF 及 Office 文档大纲预览。",
        },
      },
    ],
    architecture: [
      {
        en: "Every read/write endpoint canonicalizes real paths to block symlink write escapes, applies UTF-8 safe 200KB truncation without garbled Chinese characters, persists via atomic writes, and passes 12 unit tests.",
        zh: "全接口防御软链接写入逃逸，文本预览采用无中文乱码的 200KB 安全截断与原子写盘落盘策略，并配备 12 项回归单元测试。",
      },
      {
        en: "Offline-bundled frontend assets ensure Markdown and LaTeX math render reliably with zero external CDN dependencies.",
        zh: "前端渲染依赖全量本地打包，断网环境下依然可完整渲染数学公式与表格。",
      },
      {
        en: "One-click @relative/path copy streamlines referencing workspace files directly inside AI prompts.",
        zh: "内置一键复制 @relative/path，无缝衔接 AI 对话上下文引用。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-better-sidebar/01-agy-host-workbench.webp",
        title: { en: "Antigravity 2.0 Host · Multi-Tab Workbench", zh: "Antigravity 2.0 三栏宿主 · 多标签工作台" },
        caption: {
          en: "Better Sidebar inside the Auxiliary Pane showing KaTeX equations, inline optical SVG diagram, and GFM tables.",
          zh: "展示 Better Sidebar 在 Antigravity 2.0 三栏界面的相对位置，默认左右分栏实时预览 KaTeX 公式、光路 SVG 与表格。",
        },
      },
      {
        src: "/images/projects/agy-better-sidebar/02-git-diff-branches-dark.webp",
        title: { en: "Dark Mode · Git Branch Switch & Unified Diff", zh: "深色模式 · Git 分支切换与红绿 Diff" },
        caption: {
          en: "Inspect modified files sorted by recency, line addition/deletion counts, branch switching, and unified diffs.",
          zh: "顶栏分支切换与 Git · 5 变更模式，按修改时间排序展示增删行数统计与红绿 Unified Diff 对比。",
        },
      },
      {
        src: "/images/projects/agy-better-sidebar/03-multiformat-science-light.webp",
        title: { en: "Light Mode · Paginated PDF & 16-bit TIFF", zh: "浅色模式 · 分页科研 PDF 与 16-bit TIFF" },
        caption: {
          en: "PyMuPDF paginated calibration report preview alongside automatic normalization for 16-bit interferogram TIFF assets.",
          zh: "PyMuPDF 高清分页 PDF 报告预览与 16-bit 科研干涉条纹 TIFF 自动归一化原地审阅。",
        },
      },
    ],
  },
  {
    slug: "poster-palette",
    category: "research",
    eyebrow: {
      en: "ACADEMIC RESEARCH · EMPIRICAL DATA STUDY",
      zh: "学术研究 · 电影海报配色实证研究",
    },
    title: "Poster Palette",
    subtitle: {
      en: "Genre structure, temporal evolution, regional divergence, and rating utility across 19,694 movie posters (1950–2025)",
      zh: "电影海报配色的类型结构、时间演变、地区差异与口碑效用实证研究（1950–2025）",
    },
    summary: {
      en: "An empirical study of 19,700 TMDB films and 19,694 original-language posters demonstrating that poster color acts as a genre-routing signal rather than a quality predictor.",
      zh: "基于 TMDB 1950—2025 年 19,700 部电影与 19,694 张原语言海报，从类型结构、时间演变、地区空间与口碑效用四个维度实证揭示——海报配色是帮观众快速识别题材的「分类路由信号」，而非反映影片好坏的「质量信号」。",
    },
    overview: {
      en: "To avoid popularity and era sampling bias, this study constructs an anti-bias baseline taking the top 2.6% most-voted films per year (1950–2025) and replaces posters with original-language editions. Combining HSV/LAB color-space extraction, unsupervised palette clustering, multi-label genre comparisons, and decade/country statistical tests, the pipeline reproduces every figure, regression table, and validation report end-to-end.",
      zh: "为克服热门偏差与年代稀疏性，研究构建了每年按票数取前 2.6% 的抗偏误动态分位基线（1950—2025），并全量替换为原语言版海报。结合 HSV/LAB 色彩特征提取、无监督色型聚类、九大类型多标签统计与跨国空间比较，构建了全流程可一键核验与复现的实证研究流水线。",
    },
    period: "2026",
    featured: true,
    techStack: ["Python", "Pandas / SciPy", "HSV & LAB Color", "Unsupervised Clustering", "Matplotlib / Seaborn"],
    coverImage: "/images/projects/poster-palette/cover.webp",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/poster-palette",
    githubUrl: "https://github.com/Leo-luxy/poster-palette",
    metrics: [
      { label: { en: "Films Analyzed", zh: "样本电影数" }, value: "19,700" },
      { label: { en: "Original Posters", zh: "原语言海报" }, value: "19,694" },
      { label: { en: "Time Span", zh: "时间跨度" }, value: "1950–2025" },
      { label: { en: "Color Features", zh: "色彩维度" }, value: "25 Cols" },
    ],
    highlights: [
      {
        title: { en: "Genre Classification Routing Signal", zh: "明度与色相区分题材类型" },
        desc: {
          en: "Value (brightness) and hue distributions cleanly separate genres—e.g. horror/thriller darkness vs. animation/family saturation—confirmed via unsupervised color clustering.",
          zh: "亮度（Value）与色相分布显著区分不同题材（如恐怖悬疑的低明度与动画家庭的高饱和），并在无监督色型聚类中得到一致印证。",
        },
      },
      {
        title: { en: "75-Year Temporal Shift (1950–2025)", zh: "1950—2025 七十五年时间演变" },
        desc: {
          en: "Tracks five-year rolling trends from mid-century painted palettes to modern digital teal-and-orange grading and higher contrast ratios.",
          zh: "量化追踪从早期手绘海报到现代数字调色（如青橙对比与高反差趋势）的五年滚动演化轨迹。",
        },
      },
      {
        title: { en: "Cross-Regional & Rating Utility Tests", zh: "跨国空间差异与口碑效用检验" },
        desc: {
          en: "Documents distinct regional palettes (e.g., French and Italian cinema warmth/brightness) and shows negligible correlation with audience ratings across 19,592 valid scores.",
          zh: "揭示法、意、日、美等地区海报配色的显著空间分化，并在 19,592 部有效评分样本上验证色彩特征与评分口碑几无直接相关性。",
        },
      },
    ],
    architecture: [
      {
        en: "Read-only v2 public data baseline protected by pre-commit and CI integrity checks.",
        zh: "v2 公共数据基线（movies.csv 与 25 列 color_features.csv）受 pre-commit 与 CI 一致性校验保护。",
      },
      {
        en: "Modular validation scripts (b99_validate.py, c99_validate.py, d99_validate.py) allow offline one-command reproduction without API keys.",
        zh: "分模块验证脚本支持完全离线、无需 API Key 的一键复现与跨模块一致性核验。",
      },
      {
        en: "Delivers publication-ready figures, structured data dictionary, and synthesized empirical reports.",
        zh: "输出统一排版规范的出版级实证图表、完整数据字典及结构化研究报告。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/poster-palette/fig-q1-palettes.png",
        title: { en: "Fig 1 · Genre Representative Palettes", zh: "图 1 · 九大电影类型代表性色板" },
        caption: {
          en: "Dominant palette signatures extracted across nine major film genres.",
          zh: "跨九大核心电影类型提取的代表性主色调色板特征。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q1-hue.png",
        title: { en: "Fig 2 · Hue & Brightness Distribution by Genre", zh: "图 2 · 各类型色相与明度分布对比" },
        caption: {
          en: "Multi-label genre comparison highlighting brightness as the primary structural separator.",
          zh: "多标签类型对比分析，揭示明度作为核心分类维度的统计显著性。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q1-cluster.png",
        title: { en: "Fig 3 · Unsupervised Palette Clustering", zh: "图 3 · 无监督色型聚类分布" },
        caption: {
          en: "Cluster composition mapping latent color archetypes onto movie genres.",
          zh: "无监督色型聚类簇在各电影题材中的结构映射关系。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q2-trend.png",
        title: { en: "Fig 4 · Temporal Color Evolution (1950–2025)", zh: "图 4 · 1950—2025 海报配色时间演变" },
        caption: {
          en: "Long-horizon shift in lightness, saturation, and warmth across 75 years of cinema.",
          zh: "跨越 75 年电影史的明度、饱和度与冷暖倾向长期演变趋势。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q4-country.png",
        title: { en: "Fig 5 · Cross-Country Regional Divergence", zh: "图 5 · 跨国家/地区海报配色差异" },
        caption: {
          en: "Original-language regional comparison across major film-producing countries (2001–2025).",
          zh: "2001—2025 年主要电影产区原语言海报的色彩空间差异比较。",
        },
      },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getProjectsByCategory(category: ProjectCategory): ProjectItem[] {
  return PROJECTS.filter((p) => p.category === category);
}
